import {
  compileHtmlToA4PdfBuffer,
  escapeXml,
  findHeadlessPdfBrowser,
} from './omr-html-pdf.util.js';

function sanitizePdfText(text: string): string {
  return String(text ?? '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Pure Node deterministic A4 multi-page PDF fallback when headless Chromium/Edge
 * is unavailable (e.g., lightweight Railway containers or headless CI).
 */
export function buildPlainTextA4PdfBuffer(title: string, lines: string[]): Buffer {
  const PAGE_WIDTH = 595;
  const PAGE_HEIGHT = 842;
  const LINES_PER_PAGE = 46;
  const allLines = [title, '='.repeat(Math.min(72, Math.max(24, title.length))), '', ...lines];
  const chunks: string[][] = [];
  for (let i = 0; i < allLines.length; i += LINES_PER_PAGE) {
    chunks.push(allLines.slice(i, i + LINES_PER_PAGE));
  }
  if (chunks.length === 0) chunks.push([title]);

  const objects: string[] = [];
  // 1 = Catalog, 2 = Pages, 3 = Font Helvetica
  const pageObjIds: number[] = [];
  let nextId = 4;
  const pageEntries: Array<{ pageId: number; contentId: number; content: string }> = [];

  for (const chunk of chunks) {
    const pageId = nextId++;
    const contentId = nextId++;
    pageObjIds.push(pageId);

    const streamOps: string[] = ['BT', '/F1 10 Tf', '42 795 Td', '15 TL'];
    chunk.forEach((line, idx) => {
      const escaped = sanitizePdfText(line);
      if (idx === 0) streamOps.push(`(${escaped}) Tj`);
      else streamOps.push(`T* (${escaped}) Tj`);
    });
    streamOps.push('ET');
    const streamBody = streamOps.join('\n');
    pageEntries.push({
      pageId,
      contentId,
      content: `<< /Length ${Buffer.byteLength(streamBody, 'utf8')} >>\nstream\n${streamBody}\nendstream`,
    });
  }

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  for (const entry of pageEntries) {
    objects[entry.pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${entry.contentId} 0 R >>`;
    objects[entry.contentId] = entry.content;
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 1; i < objects.length; i += 1) {
    offsets[i] = Buffer.byteLength(pdf, 'utf8');
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

export async function compileReportPdf(
  html: string,
  fallbackTitle: string,
  fallbackLines: string[]
): Promise<Buffer> {
  if (findHeadlessPdfBrowser()) {
    try {
      return await compileHtmlToA4PdfBuffer(html);
    } catch {
      // Fall back cleanly if browser invocation fails
    }
  }
  return buildPlainTextA4PdfBuffer(fallbackTitle, fallbackLines);
}

const REPORT_BASE_CSS = `
@page { size: A4 portrait; margin: 14mm; }
body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 11px; margin: 0; }
.header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; }
.school { font-size: 16px; font-weight: 700; color: #051336; }
.subtitle { font-size: 11px; color: #475569; margin-top: 2px; }
.badge { padding: 3px 8px; border-radius: 4px; font-size: 10px; font-weight: 700; background: #e2e8f0; }
.badge.pass { background: #dcfce7; color: #166534; }
.badge.fail { background: #fee2e2; color: #991b1b; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
.card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; background: #f8fafc; }
.card-label { font-size: 9px; color: #64748b; text-transform: uppercase; }
.card-value { font-size: 14px; font-weight: 700; margin-top: 2px; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; }
th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 10px; }
th { background: #f1f5f9; font-weight: 700; }
.footer { margin-top: 18px; font-size: 9px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 6px; display: flex; justify-content: space-between; }
`;

export function buildStudentMarksheetPdfInput(data: {
  schoolName: string;
  examTitle: string;
  subjectName: string;
  className: string;
  sessionName: string;
  studentName: string;
  admissionNo: string;
  rollNo: string;
  paperSetCode: string;
  obtainedMarks: number;
  maxMarks: number;
  passingMarks: number;
  percentage: number;
  grade: string | null;
  isPassed: boolean;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  partialCount: number;
  evaluationVersion: number;
  publishedAt: string | null;
  sectionScores: Array<{
    code: string;
    title: string;
    obtainedMarks: number;
    maxMarks: number;
    correctCount: number;
    incorrectCount: number;
    unansweredCount: number;
  }>;
}) {
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8" /><title>Student Marksheet</title><style>${REPORT_BASE_CSS}</style></head>
<body>
  <div class="header">
    <div>
      <div class="school">${escapeXml(data.schoolName)}</div>
      <div class="subtitle">${escapeXml(data.examTitle)} | ${escapeXml(data.subjectName)} | ${escapeXml(data.className)} (${escapeXml(data.sessionName)})</div>
    </div>
    <div class="badge ${data.isPassed ? 'pass' : 'fail'}">${data.isPassed ? 'PASSED' : 'NEEDS IMPROVEMENT'}</div>
  </div>
  <div class="grid">
    <div class="card"><div class="card-label">Student</div><div class="card-value">${escapeXml(data.studentName)}</div></div>
    <div class="card"><div class="card-label">Admission / Roll No</div><div class="card-value">${escapeXml(data.admissionNo)} / ${escapeXml(data.rollNo || '-')}</div></div>
    <div class="card"><div class="card-label">Score</div><div class="card-value">${data.obtainedMarks} / ${data.maxMarks}</div></div>
    <div class="card"><div class="card-label">Percentage / Grade</div><div class="card-value">${data.percentage}% ${data.grade ? `(${escapeXml(data.grade)})` : ''}</div></div>
  </div>
  <p>Paper Set: <strong>${escapeXml(data.paperSetCode)}</strong> | Correct: <strong>${data.correctCount}</strong> | Incorrect: <strong>${data.incorrectCount}</strong> | Partial: <strong>${data.partialCount}</strong> | Unanswered: <strong>${data.unansweredCount}</strong> | Passing Marks: <strong>${data.passingMarks}</strong></p>
  <table>
    <thead><tr><th>Section</th><th>Title</th><th>Obtained</th><th>Max Marks</th><th>Correct</th><th>Incorrect</th><th>Unanswered</th></tr></thead>
    <tbody>
      ${data.sectionScores
        .map(
          (s) =>
            `<tr><td>${escapeXml(s.code)}</td><td>${escapeXml(s.title)}</td><td>${s.obtainedMarks}</td><td>${s.maxMarks}</td><td>${s.correctCount}</td><td>${s.incorrectCount}</td><td>${s.unansweredCount}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  <div class="footer"><span>Result Version v${data.evaluationVersion}</span><span>Published: ${escapeXml(data.publishedAt || 'Pending')}</span></div>
</body></html>`;

  const lines = [
    `School: ${data.schoolName}`,
    `Exam: ${data.examTitle} (${data.subjectName}) - ${data.className} [${data.sessionName}]`,
    `Student: ${data.studentName} | Adm: ${data.admissionNo} | Roll: ${data.rollNo || '-'} | Set: ${data.paperSetCode}`,
    `Score: ${data.obtainedMarks} / ${data.maxMarks} (${data.percentage}%) | Grade: ${data.grade || '-'} | Result: ${data.isPassed ? 'PASS' : 'FAIL'}`,
    `Counts -> Correct: ${data.correctCount}, Incorrect: ${data.incorrectCount}, Partial: ${data.partialCount}, Unanswered: ${data.unansweredCount}`,
    '',
    'Section-wise Breakdown:',
    ...data.sectionScores.map(
      (s) =>
        `  Sec ${s.code} (${s.title}): ${s.obtainedMarks}/${s.maxMarks} | C:${s.correctCount} W:${s.incorrectCount} U:${s.unansweredCount}`
    ),
    '',
    `Version: v${data.evaluationVersion} | Published: ${data.publishedAt || 'Draft'}`,
  ];

  return { html, title: `MARKSHEET - ${data.examTitle}`, lines };
}

export function buildCohortReportPdfInput(data: {
  reportKind: 'CLASS_RESULT_SHEET' | 'SUBJECT_REPORT' | 'EXAM_SUMMARY';
  schoolName: string;
  examTitle: string;
  subjectName: string;
  className: string;
  analytics: {
    totalStudents: number;
    averageMarks: number;
    highestMarks: number;
    lowestMarks: number;
    passPercentage: number;
    failPercentage: number;
  };
  students: Array<{
    rollNo: string;
    admissionNo: string;
    name: string;
    paperSetCode: string;
    obtainedMarks: number;
    maxMarks: number;
    percentage: number;
    grade: string | null;
    isPassed: boolean;
  }>;
  questions?: Array<{
    questionNumber: number;
    questionType: string;
    accuracyPercent: number;
    incorrectRatePercent: number;
    difficultyTag: string;
  }>;
}) {
  const titleMap = {
    CLASS_RESULT_SHEET: 'Class Result Sheet',
    SUBJECT_REPORT: 'Subject-Wise Performance Report',
    EXAM_SUMMARY: 'Examination Summary & Difficulty Report',
  };
  const label = titleMap[data.reportKind];

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8" /><title>${escapeXml(label)}</title><style>${REPORT_BASE_CSS}</style></head>
<body>
  <div class="header">
    <div>
      <div class="school">${escapeXml(data.schoolName)}</div>
      <div class="subtitle">${escapeXml(label)} — ${escapeXml(data.examTitle)} (${escapeXml(data.subjectName)} | ${escapeXml(data.className)})</div>
    </div>
  </div>
  <div class="grid">
    <div class="card"><div class="card-label">Students</div><div class="card-value">${data.analytics.totalStudents}</div></div>
    <div class="card"><div class="card-label">Class Average</div><div class="card-value">${data.analytics.averageMarks}</div></div>
    <div class="card"><div class="card-label">Highest / Lowest</div><div class="card-value">${data.analytics.highestMarks} / ${data.analytics.lowestMarks}</div></div>
    <div class="card"><div class="card-label">Pass Rate</div><div class="card-value">${data.analytics.passPercentage}%</div></div>
  </div>
  <table>
    <thead><tr><th>Roll</th><th>Adm No</th><th>Student Name</th><th>Set</th><th>Obtained</th><th>Max</th><th>%</th><th>Grade</th><th>Status</th></tr></thead>
    <tbody>
      ${data.students
        .map(
          (s) =>
            `<tr><td>${escapeXml(s.rollNo || '-')}</td><td>${escapeXml(s.admissionNo)}</td><td>${escapeXml(s.name)}</td><td>${escapeXml(s.paperSetCode)}</td><td>${s.obtainedMarks}</td><td>${s.maxMarks}</td><td>${s.percentage}%</td><td>${escapeXml(s.grade || '-')}</td><td>${s.isPassed ? 'PASS' : 'FAIL'}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  ${
    data.questions && data.questions.length > 0
      ? `<h4 style="margin-top:14px;">Question Difficulty Analysis</h4>
         <table><thead><tr><th>Q#</th><th>Type</th><th>Accuracy</th><th>Incorrect Rate</th><th>Difficulty</th></tr></thead>
         <tbody>${data.questions
           .map(
             (q) =>
               `<tr><td>Q${q.questionNumber}</td><td>${escapeXml(q.questionType)}</td><td>${q.accuracyPercent}%</td><td>${q.incorrectRatePercent}%</td><td>${escapeXml(q.difficultyTag)}</td></tr>`
           )
           .join('')}</tbody></table>`
      : ''
  }
</body></html>`;

  const lines = [
    `${data.schoolName} - ${label}`,
    `Exam: ${data.examTitle} | Subject: ${data.subjectName} | Class: ${data.className}`,
    `Students: ${data.analytics.totalStudents} | Avg: ${data.analytics.averageMarks} | High: ${data.analytics.highestMarks} | Low: ${data.analytics.lowestMarks} | Pass: ${data.analytics.passPercentage}%`,
    '',
    ...data.students.map(
      (s) =>
        `Roll ${s.rollNo || '-'} | ${s.name} (${s.admissionNo}) | Set ${s.paperSetCode} | ${s.obtainedMarks}/${s.maxMarks} (${s.percentage}%) | ${s.isPassed ? 'PASS' : 'FAIL'}`
    ),
  ];

  return { html, title: `${label} - ${data.examTitle}`, lines };
}

