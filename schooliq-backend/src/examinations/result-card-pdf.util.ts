import { compileHtmlToA4PdfBuffer, escapeXml } from './omr-html-pdf.util.js';

export interface ResultCardPdfInput {
  school: {
    name: string;
    schoolCode: string;
    address: string;
    logoUrl?: string | null;
  };
  branding: {
    olympiadLogoUrl?: string | null;
    coordinatorSignatureUrl?: string | null;
    coordinatorName: string;
    coordinatorDesignation: string;
  };
  exam: {
    title: string;
    year: string;
    examDate: string;
    resultDate: string;
  };
  student: {
    name: string;
    admissionNo: string;
    className: string;
    sectionName: string;
    paperSetCode: string;
    rank: number | string;
  };
  summary: {
    obtainedMarks: number;
    maxMarks: number;
    percentage: number;
    correctCount: number;
    incorrectCount: number;
    unansweredCount: number;
  };
  questions: Array<{
    printedQuestionNumber: number;
    markedOption: string | null;
    correctOptions: string[];
    marksAwarded: number;
    isCorrect: boolean;
    isBlank: boolean;
  }>;
}

const DEFAULT_OLYMPIAD_SVG = `
  <svg width="72" height="72" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="35" fill="#fffbeb" stroke="#D6A52B" stroke-width="3" />
    <circle cx="40" cy="40" r="29" fill="none" stroke="#D6A52B" stroke-width="1.2" />
    <text x="40" y="33" text-anchor="middle" font-size="16" fill="#D6A52B">★</text>
    <text x="40" y="47" text-anchor="middle" font-size="8" font-weight="800" fill="#12345A">OLYMPIAD</text>
    <text x="40" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="#12345A">2026</text>
  </svg>
`;

const OFFICIAL_SEAL_SVG = `
  <svg width="76" height="76" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="35" fill="none" stroke="#12345A" stroke-width="2" />
    <circle cx="40" cy="40" r="29" fill="none" stroke="#12345A" stroke-width="0.9" />
    <text x="40" y="30" text-anchor="middle" font-size="7.5" font-weight="800" fill="#12345A">OFFICIAL</text>
    <text x="40" y="42" text-anchor="middle" font-size="7.5" font-weight="800" fill="#12345A">SCHOOL</text>
    <text x="40" y="54" text-anchor="middle" font-size="7.5" font-weight="800" fill="#12345A">SEAL</text>
  </svg>
`;

export function renderResultCardHtml(input: ResultCardPdfInput): string {
  const { school, branding, exam, student, summary, questions } = input;

  const schoolLogoHtml = school.logoUrl
    ? `<img src="${escapeXml(school.logoUrl)}" alt="School Logo" class="logo-img" />`
    : `<div class="logo-fallback">${escapeXml(school.schoolCode.slice(0, 6) || 'SCHOOL')}</div>`;

  const olympiadLogoHtml = branding.olympiadLogoUrl
    ? `<img src="${escapeXml(branding.olympiadLogoUrl)}" alt="Olympiad Logo" class="logo-img" />`
    : DEFAULT_OLYMPIAD_SVG;

  const signatureHtml = branding.coordinatorSignatureUrl
    ? `<img src="${escapeXml(branding.coordinatorSignatureUrl)}" alt="Coordinator Signature" class="sig-img" />`
    : `<div class="sig-spacer"></div>`;

  const rowsHtml = questions
    .map((q) => {
      const statusHtml = q.isBlank
        ? `<span class="status-blank">— Blank</span>`
        : q.isCorrect
        ? `<span class="status-ok">✓ Correct</span>`
        : `<span class="status-bad">✗ Wrong</span>`;
      return `
        <tr>
          <td>Q${q.printedQuestionNumber}</td>
          <td class="mono">${escapeXml(q.markedOption || '--')}</td>
          <td class="mono">${escapeXml(q.correctOptions.join('/') || '--')}</td>
          <td>${q.marksAwarded}</td>
          <td>${statusHtml}</td>
        </tr>
      `;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(student.name)} - Official OMR Result Card</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 14mm 16mm 14mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      font-size: 10pt;
    }
    .page-border {
      position: fixed;
      inset: 7mm;
      border: 1.4pt solid #12345A;
      border-radius: 8pt;
      pointer-events: none;
    }
    .gold-accent {
      position: fixed;
      top: 9.5mm;
      left: 10mm;
      width: 36mm;
      height: 2.2pt;
      background: #D6A52B;
      pointer-events: none;
    }
    .content {
      position: relative;
      padding: 8mm 10mm;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 8px;
      border-bottom: 1.4pt solid #12345A;
      margin-bottom: 12px;
    }
    .header-side {
      width: 22mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .logo-img {
      max-width: 22mm;
      max-height: 22mm;
      object-fit: contain;
    }
    .logo-fallback {
      width: 20mm;
      height: 18mm;
      border: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      color: #12345A;
      font-size: 9pt;
    }
    .header-center {
      flex: 1;
      text-align: center;
    }
    .school-name {
      font-size: 16pt;
      font-weight: 800;
      color: #12345A;
      line-height: 1.2;
    }
    .school-addr {
      font-size: 9pt;
      color: #475569;
      margin-top: 2px;
    }
    .exam-banner {
      margin-top: 7px;
      background: #EAF2FC;
      color: #12345A;
      font-weight: 800;
      font-size: 9.5pt;
      padding: 5px 10px;
      border-radius: 3px;
    }
    .student-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 16px;
      font-size: 9.8pt;
      margin-bottom: 12px;
    }
    .summary-bar {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      background: #EAF2FC;
      padding: 10px 6px;
      border-radius: 4px;
      text-align: center;
      margin-bottom: 14px;
    }
    .sum-val {
      font-size: 14pt;
      font-weight: 800;
      color: #12345A;
    }
    .sum-val.green { color: #168447; }
    .sum-val.red { color: #C62828; }
    .sum-lbl {
      font-size: 7.8pt;
      font-weight: 700;
      color: #334155;
      margin-top: 2px;
    }
    .section-title {
      font-size: 11.5pt;
      font-weight: 800;
      color: #12345A;
      margin-bottom: 6px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.2pt;
    }
    thead {
      display: table-header-group;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    th {
      background: #12345A;
      color: #ffffff;
      font-weight: 700;
      padding: 6px 8px;
      border: 0.6pt solid #12345A;
      text-align: center;
    }
    td {
      padding: 5px 8px;
      border: 0.5pt solid #94a3b8;
      text-align: center;
    }
    .mono { font-weight: 700; }
    .status-ok { color: #168447; font-weight: 700; }
    .status-bad { color: #C62828; font-weight: 700; }
    .status-blank { color: #64748B; font-weight: 700; }
    .footer-block {
      margin-top: 14px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .dates-row {
      display: flex;
      gap: 32px;
      font-size: 9.2pt;
      margin-bottom: 14px;
    }
    .sign-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      padding: 0 12px;
    }
    .seal-box {
      text-align: center;
    }
    .sig-box {
      text-align: center;
      min-width: 55mm;
    }
    .sig-img {
      max-width: 40mm;
      max-height: 14mm;
      object-fit: contain;
      display: block;
      margin: 0 auto 2px;
    }
    .sig-spacer {
      height: 14mm;
    }
    .sig-line {
      border-top: 0.8pt solid #0f172a;
      padding-top: 4px;
      font-weight: 700;
      font-size: 9.5pt;
    }
    .sig-sub {
      font-size: 8.5pt;
      color: #475569;
    }
    .disclaimer {
      margin-top: 14px;
      text-align: center;
      font-size: 8pt;
      color: #64748B;
    }
  </style>
</head>
<body>
  <div class="page-border"></div>
  <div class="gold-accent"></div>
  <div class="content">
    <div class="header">
      <div class="header-side">${schoolLogoHtml}</div>
      <div class="header-center">
        <div class="school-name">${escapeXml(school.name)}</div>
        <div class="school-addr">${escapeXml(school.address)}</div>
        <div class="exam-banner">${escapeXml(exam.title)} &mdash; OFFICIAL OMR RESULT CARD</div>
      </div>
      <div class="header-side">${olympiadLogoHtml}</div>
    </div>

    <div class="student-grid">
      <div><strong>Student Name:</strong> ${escapeXml(student.name)}</div>
      <div><strong>Adm / Reg No.:</strong> ${escapeXml(student.admissionNo)}</div>
      <div><strong>Class &amp; Section:</strong> ${escapeXml(student.className)} &ndash; ${escapeXml(student.sectionName)}</div>
      <div><strong>Paper Set:</strong> Set ${escapeXml(student.paperSetCode)}</div>
    </div>

    <div class="summary-bar">
      <div><div class="sum-val">${summary.obtainedMarks}/${summary.maxMarks}</div><div class="sum-lbl">SCORE</div></div>
      <div><div class="sum-val">${summary.percentage}%</div><div class="sum-lbl">PERCENTAGE</div></div>
      <div><div class="sum-val green">${summary.correctCount}</div><div class="sum-lbl">CORRECT</div></div>
      <div><div class="sum-val red">${summary.incorrectCount}</div><div class="sum-lbl">WRONG</div></div>
      <div><div class="sum-val">${summary.unansweredCount}</div><div class="sum-lbl">BLANK</div></div>
    </div>

    <div class="section-title">Question-wise Performance</div>
    <table>
      <thead>
        <tr>
          <th style="width:14%">Q.No</th>
          <th style="width:17%">Marked</th>
          <th style="width:20%">Answer Key</th>
          <th style="width:14%">Marks</th>
          <th style="width:25%">Status</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="footer-block">
      <div class="dates-row">
        <div><strong>Exam Date:</strong> ${escapeXml(exam.examDate)}</div>
        <div><strong>Result Date:</strong> ${escapeXml(exam.resultDate)}</div>
      </div>
      <div class="sign-row" style="justify-content: flex-end;">
        <div class="sig-box">
          ${signatureHtml}
          <div class="sig-line">${escapeXml(branding.coordinatorName)}</div>
          <div class="sig-sub">${escapeXml(branding.coordinatorDesignation)}</div>
        </div>
      </div>
      <div class="disclaimer">
        This is a computer-generated OMR result card.<br/>
        For official verification, contact the school administration.
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function inlineImageAsDataUri(url?: string | null): Promise<string | null> {
  if (!url) return null;
  let trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:')) return trimmed;
  if (trimmed.startsWith('/')) {
    const base = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
    trimmed = `${base}${trimmed}`;
  }
  try {
    const resp = await fetch(trimmed);
    if (!resp.ok) return null;
    const contentType = resp.headers.get('content-type') || 'image/png';
    const buf = Buffer.from(await resp.arrayBuffer());
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function compileResultCardPdfBuffer(input: ResultCardPdfInput): Promise<Buffer> {
  const [schoolLogoData, olympiadLogoData, signatureData] = await Promise.all([
    inlineImageAsDataUri(input.school.logoUrl),
    inlineImageAsDataUri(input.branding.olympiadLogoUrl),
    inlineImageAsDataUri(input.branding.coordinatorSignatureUrl),
  ]);

  const html = renderResultCardHtml({
    ...input,
    school: { ...input.school, logoUrl: schoolLogoData },
    branding: {
      ...input.branding,
      olympiadLogoUrl: olympiadLogoData,
      coordinatorSignatureUrl: signatureData,
    },
  });
  return compileHtmlToA4PdfBuffer(html);
}

