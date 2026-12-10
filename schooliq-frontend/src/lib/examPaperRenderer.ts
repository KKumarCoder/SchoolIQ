import type {
  AnswerKeyDto,
  ExamDetailDto,
  ExamQuestionDto,
  ExamSchoolContext,
  ExamSectionDto,
  PaperSetDto,
  QuestionOptionDto,
} from "@/types/examinations";

export interface ResolvedPaperQuestion {
  displayNumber: number;
  examQuestionId: string;
  sectionId: string;
  questionId: string;
  questionType: string;
  prompt: string;
  latexSource?: string | null;
  diagramUrl?: string | null;
  marks: number;
  negativeMarks: number;
  isOptional: boolean;
  answerLines?: number;
  options: Array<{
    displayLabel: string;
    originalLabel: string;
    optionText: string;
    latexSource?: string | null;
    imageUrl?: string | null;
  }>;
}

export interface AnswerSpaceConfig {
  enabled?: boolean;
  linesByQuestionId?: Record<string, number>;
  shortAnswerDefaultLines?: number;
  longAnswerDefaultLines?: number;
}

export interface RenderedA4SectionBlock {
  section: ExamSectionDto;
  questions: ResolvedPaperQuestion[];
}

export interface RenderedA4Page {
  pageNumber: number;
  totalPages: number;
  isFirstPage: boolean;
  blocks: Array<{
    section: ExamSectionDto;
    continuesFromPrevious: boolean;
    questions: ResolvedPaperQuestion[];
  }>;
  isLastPage: boolean;
}

export interface RenderPaperInput {
  exam: ExamDetailDto;
  school: ExamSchoolContext["school"];
  paperSet?: PaperSetDto | null;
  includeConfidentialAnswerKey?: boolean;
  answerKey?: AnswerKeyDto | null;
  answerSpace?: AnswerSpaceConfig;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderLatexInlineFragment(expr: string): string {
  let out = escapeHtml(expr);
  const symbols: Array<[RegExp, string]> = [
    [/\\theta/g, "θ"],
    [/\\alpha/g, "α"],
    [/\\beta/g, "β"],
    [/\\gamma/g, "γ"],
    [/\\delta/g, "δ"],
    [/\\Delta/g, "Δ"],
    [/\\pi/g, "π"],
    [/\\sigma/g, "σ"],
    [/\\lambda/g, "λ"],
    [/\\mu/g, "μ"],
    [/\\omega/g, "ω"],
    [/\\Omega/g, "Ω"],
    [/\\times/g, "×"],
    [/\\div/g, "÷"],
    [/\\pm/g, "±"],
    [/\\leq|\\le/g, "≤"],
    [/\\geq|\\ge/g, "≥"],
    [/\\neq|\\ne/g, "≠"],
    [/\\approx/g, "≈"],
    [/\\infty/g, "∞"],
    [/\\rightarrow|\\to/g, "→"],
    [/\\leftrightarrow/g, "↔"],
    [/\\circ/g, "°"],
    [/\\degree/g, "°"],
    [/\\sin/g, "<span class='math-fn'>sin</span>"],
    [/\\cos/g, "<span class='math-fn'>cos</span>"],
    [/\\tan/g, "<span class='math-fn'>tan</span>"],
    [/\\log/g, "<span class='math-fn'>log</span>"],
    [/\\sqrt\{([^{}]+)\}/g, "√<span style='text-decoration:overline'>$1</span>"],
    [/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "<span class='math-frac'><span class='num'>$1</span><span class='den'>$2</span></span>"],
    [/\^\{([^{}]+)\}/g, "<sup>$1</sup>"],
    [/\^([A-Za-z0-9°]+)/g, "<sup>$1</sup>"],
    [/_\{([^{}]+)\}/g, "<sub>$1</sub>"],
    [/_([A-Za-z0-9]+)/g, "<sub>$1</sub>"],
  ];
  for (const [pattern, replacement] of symbols) {
    out = out.replace(pattern, replacement);
  }
  return `<span class="math-expr">${out}</span>`;
}

/**
 * Safely render plain text with inline $...$ or display $$...$$ mathematical notation
 * using the exact same markup in both preview and PDF export.
 */
export function formatRichMathHtml(rawText?: string | null): string {
  if (!rawText) return "";
  const normalized = String(rawText);
  const tokenPattern = /(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g;
  const parts = normalized.split(tokenPattern);

  return parts
    .map((part) => {
      if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
        const inner = part.slice(2, -2).trim();
        return `<div class="math-display">${renderLatexInlineFragment(inner)}</div>`;
      }
      if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
        const inner = part.slice(1, -1).trim();
        return renderLatexInlineFragment(inner);
      }
      return escapeHtml(part).replace(/\n/g, "<br/>");
    })
    .join("");
}

export function resolveQuestionsForPaperSet(
  exam: ExamDetailDto,
  paperSet?: PaperSetDto | null
): ResolvedPaperQuestion[] {
  const byId = new Map<string, ExamQuestionDto>(
    (exam.examQuestions || []).map((eq) => [eq.id, eq])
  );

  if (paperSet && Array.isArray(paperSet.questionMapping) && paperSet.questionMapping.length > 0) {
    const resolved: ResolvedPaperQuestion[] = [];
    for (const entry of paperSet.questionMapping) {
      const eq = byId.get(entry.examQuestionId);
      if (!eq) continue;
      const perm = entry.optionPermutation || {};
      const mappedOptions = (eq.question.options || []).map((opt: QuestionOptionDto) => {
        const displayLabel = perm[opt.label] || opt.label;
        return {
          displayLabel,
          originalLabel: opt.label,
          optionText: opt.optionText,
          latexSource: opt.latexSource,
          imageUrl: opt.imageUrl,
        };
      });
      mappedOptions.sort((a, b) => a.displayLabel.localeCompare(b.displayLabel));
      resolved.push({
        displayNumber: entry.setQuestionNumber,
        examQuestionId: eq.id,
        sectionId: eq.sectionId,
        questionId: eq.questionId,
        questionType: eq.question.questionType,
        prompt: eq.snapshotPrompt || eq.question.prompt,
        latexSource: eq.question.latexSource,
        diagramUrl: eq.question.diagramUrl,
        marks: Number(eq.marks),
        negativeMarks: Number(eq.negativeMarks),
        isOptional: eq.isOptional,
        options: mappedOptions,
      });
    }
    return resolved;
  }

  return [...(exam.examQuestions || [])]
    .sort((a, b) => a.questionNumber - b.questionNumber)
    .map((eq) => ({
      displayNumber: eq.questionNumber,
      examQuestionId: eq.id,
      sectionId: eq.sectionId,
      questionId: eq.questionId,
      questionType: eq.question.questionType,
      prompt: eq.snapshotPrompt || eq.question.prompt,
      latexSource: eq.question.latexSource,
      diagramUrl: eq.question.diagramUrl,
      marks: Number(eq.marks),
      negativeMarks: Number(eq.negativeMarks),
      isOptional: eq.isOptional,
      options: (eq.question.options || []).map((opt) => ({
        displayLabel: opt.label,
        originalLabel: opt.label,
        optionText: opt.optionText,
        latexSource: opt.latexSource,
        imageUrl: opt.imageUrl,
      })),
    }));
}

export function resolveAnswerLinesCount(
  q: ResolvedPaperQuestion,
  config?: AnswerSpaceConfig
): number {
  if (config?.enabled === false) return 0;
  if (q.options.length > 0) return 0;

  const customOverride =
    config?.linesByQuestionId?.[q.examQuestionId] ??
    config?.linesByQuestionId?.[q.questionId] ??
    q.answerLines;
  if (typeof customOverride === "number" && Number.isFinite(customOverride) && customOverride >= 0) {
    return Math.round(customOverride);
  }

  const qType = (q.questionType || "").toUpperCase();
  if (qType !== "SHORT_ANSWER" && qType !== "LONG_ANSWER") {
    return 0;
  }

  const marks = Number(q.marks || 0);
  if (qType === "LONG_ANSWER") {
    if (typeof config?.longAnswerDefaultLines === "number") {
      return Math.max(1, Math.round(config.longAnswerDefaultLines));
    }
    if (marks <= 2) return 3;
    if (marks <= 4) return 5;
    if (marks === 5) return 7;
    return 8;
  }

  if (typeof config?.shortAnswerDefaultLines === "number") {
    return Math.max(1, Math.round(config.shortAnswerDefaultLines));
  }
  if (marks <= 1) return 2;
  if (marks <= 2) return 3;
  if (marks <= 4) return marks === 3 ? 4 : 5;
  return 6;
}

function estimateQuestionHeightMm(
  q: ResolvedPaperQuestion,
  answerSpace?: AnswerSpaceConfig
): number {
  const textLen = q.prompt.length + (q.latexSource?.length || 0);
  const lineCount = Math.max(1, Math.ceil(textLen / 92));
  let h = 3.5 + lineCount * 4.8;
  if (q.latexSource) h += 6;
  if (q.diagramUrl) h += 35;
  if (q.options.length > 0) {
    const maxOptLen = Math.max(...q.options.map((o) => o.optionText.length));
    const twoColumn = maxOptLen <= 28 && q.options.every((o) => !o.imageUrl);
    const rows = twoColumn ? Math.ceil(q.options.length / 2) : q.options.length;
    h += rows * 5.2 + 2;
  } else {
    const lines = resolveAnswerLinesCount(q, answerSpace);
    if (lines > 0) {
      h += lines * 5.8 + 2.5;
    }
  }
  return h;
}

/**
 * Content-aware A4 pagination shared with Live Preview.
 * Keeps section headings bound to their first question, keeps questions atomic,
 * and never emits "(Contd.)" when zero questions of a section appeared on the previous page.
 */
export function paginateExamPaper(input: RenderPaperInput): RenderedA4Page[] {
  const { exam, paperSet, answerSpace } = input;
  const sections = [...(exam.sections || [])].sort((a, b) => a.orderIndex - b.orderIndex);
  const questions = resolveQuestionsForPaperSet(exam, paperSet);

  const instructionLines = (exam.instructions || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const resolvedInstrCount = Math.max(instructionLines.length, 3);
  const firstPageHeaderMm = 54 + Math.min(resolvedInstrCount, 8) * 4.6;
  const runningHeaderFooterMm = 17;
  const printablePageMm = 297 - 26 - runningHeaderFooterMm; // ~254mm inner content area

  const pages: RenderedA4Page[] = [];
  let currentPageIndex = 0;
  let remainingMm = printablePageMm - firstPageHeaderMm;
  let currentBlocks: RenderedA4Page["blocks"] = [];

  const pushCurrentPage = () => {
    pages.push({
      pageNumber: pages.length + 1,
      totalPages: 0,
      isFirstPage: currentPageIndex === 0,
      blocks: currentBlocks,
      isLastPage: false,
    });
    currentPageIndex += 1;
    currentBlocks = [];
    remainingMm = printablePageMm;
  };

  for (const section of sections) {
    const sectionQuestions = questions.filter((q) => q.sectionId === section.id);
    if (sectionQuestions.length === 0) continue;

    const sectionBannerMm = 10.5 + (section.instructions ? 5.2 : 0);
    const firstQuestionMm = estimateQuestionHeightMm(sectionQuestions[0], answerSpace);

    // Keep section heading together with at least its first question
    if (
      remainingMm < sectionBannerMm + firstQuestionMm &&
      currentBlocks.length > 0
    ) {
      pushCurrentPage();
    }

    let currentBlock: RenderedA4Page["blocks"][number] = {
      section,
      continuesFromPrevious: false,
      questions: [],
    };
    remainingMm -= sectionBannerMm;

    for (const q of sectionQuestions) {
      const qHeight = estimateQuestionHeightMm(q, answerSpace);
      if (remainingMm < qHeight && currentBlock.questions.length > 0) {
        currentBlocks.push(currentBlock);
        pushCurrentPage();
        currentBlock = {
          section,
          continuesFromPrevious: true,
          questions: [],
        };
        remainingMm -= 9.5;
      } else if (remainingMm < qHeight && currentBlocks.length > 0 && currentBlock.questions.length === 0) {
        // Zero questions of this section were placed on the previous page: move section header intact without (Contd.)
        pushCurrentPage();
        currentBlock = {
          section,
          continuesFromPrevious: false,
          questions: [],
        };
        remainingMm -= sectionBannerMm;
      }
      currentBlock.questions.push(q);
      remainingMm -= qHeight;
    }

    if (currentBlock.questions.length > 0) {
      currentBlocks.push(currentBlock);
    }
  }

  if (currentBlocks.length > 0 || pages.length === 0) {
    pushCurrentPage();
  }

  const totalPages = pages.length;
  return pages.map((p, idx) => ({
    ...p,
    totalPages,
    isLastPage: idx === totalPages - 1,
  }));
}

export const A4_EXAM_PAPER_STYLES = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
  }
  body {
    margin: 0;
    padding: 0;
    font-family: "Georgia", "Times New Roman", "Liberation Serif", serif;
    color: #0f172a;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .a4-sheet {
    width: 210mm;
    height: 297mm;
    padding: 14mm 16mm;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .a4-sheet:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .paper-watermark {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 9999;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 32pt;
    font-weight: 800;
    letter-spacing: 2pt;
    text-transform: uppercase;
    color: #12345A;
    opacity: 0.09;
    transform: rotate(-32deg);
    text-align: center;
    padding: 0 20mm;
    user-select: none;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  @media print {
    .paper-watermark {
      position: fixed !important;
      inset: 0 !important;
      color: #12345A !important;
      opacity: 0.09 !important;
      z-index: 9999 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
  .running-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 8.5pt;
    color: #475569;
    border-bottom: 0.75pt solid #cbd5e1;
    padding-bottom: 3pt;
    margin-bottom: 6pt;
  }
  .paper-body {
    flex: 1;
    overflow: hidden;
  }
  .school-banner {
    display: flex;
    align-items: center;
    gap: 12pt;
    border-bottom: 1.5pt solid #142b50;
    padding-bottom: 8pt;
    margin-bottom: 8pt;
  }
  .school-logo-box {
    width: 48pt;
    height: 48pt;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0.75pt solid #e2e8f0;
    border-radius: 6pt;
    overflow: hidden;
    background: #ffffff;
  }
  .school-logo-box img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .school-heading {
    flex: 1;
    text-align: center;
  }
  .school-name {
    font-size: 15pt;
    font-weight: 700;
    color: #142b50;
    letter-spacing: 0.4pt;
    text-transform: uppercase;
    margin: 0;
  }
  .school-sub {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 8pt;
    color: #475569;
    margin-top: 2pt;
  }
  .exam-title {
    font-size: 11.5pt;
    font-weight: 700;
    color: #1d4ed8;
    text-transform: uppercase;
    margin-top: 4pt;
  }
  .subject-title {
    text-align: center;
    font-size: 14pt;
    font-weight: 700;
    color: #0f172a;
    margin: 6pt 0 7pt;
    letter-spacing: 0.5pt;
    text-transform: uppercase;
  }
  .meta-box {
    border: 1pt solid #142b50;
    border-radius: 3pt;
    padding: 6pt 10pt;
    margin-bottom: 8pt;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 9pt;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4pt 16pt;
    background: #f8fafc;
  }
  .instructions-box {
    margin-bottom: 9pt;
    font-size: 9pt;
    line-height: 1.4;
  }
  .instructions-title {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 8.5pt;
    font-weight: 700;
    color: #142b50;
    text-transform: uppercase;
    margin-bottom: 3pt;
  }
  .instructions-list {
    margin: 0;
    padding-left: 16pt;
  }
  .section-head-group {
    break-inside: avoid;
    page-break-inside: avoid;
    break-after: avoid;
    page-break-after: avoid;
  }
  .section-banner {
    background: #12345A;
    border: none;
    border-radius: 3pt;
    padding: 5pt 10pt;
    margin: 7pt 0 5pt;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 9.5pt;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: 0.2pt;
    text-transform: uppercase;
  }
  .section-banner span:last-child {
    background: rgba(255, 255, 255, 0.18);
    padding: 2pt 8pt;
    border-radius: 3pt;
    font-size: 8.5pt;
    text-transform: none;
  }
  .section-instructions {
    font-size: 8.5pt;
    font-style: italic;
    color: #475569;
    margin: -2pt 0 5pt 2pt;
  }
  .question-row {
    margin-bottom: 7pt;
    font-size: 10pt;
    line-height: 1.42;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .question-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8pt;
  }
  .question-text {
    flex: 1;
  }
  .q-num {
    font-weight: 700;
    margin-right: 4pt;
  }
  .q-marks {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 8.5pt;
    font-weight: 700;
    color: #1d4ed8;
    white-space: nowrap;
  }
  .q-latex-box {
    margin-top: 3pt;
    padding: 3pt 6pt;
    background: #f8fafc;
    border-left: 2pt solid #94a3b8;
    font-size: 9.5pt;
  }
  .q-diagram {
    margin: 5pt 0 4pt 16pt;
  }
  .q-diagram img {
    max-height: 32mm;
    max-width: 90mm;
    border: 0.5pt solid #e2e8f0;
    border-radius: 3pt;
    object-fit: contain;
  }
  .options-grid {
    margin: 4pt 0 0 18pt;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3pt 14pt;
    font-size: 9.5pt;
  }
  .options-grid.single-col {
    grid-template-columns: 1fr;
  }
  .option-item {
    display: flex;
    align-items: flex-start;
    gap: 4pt;
  }
  .answer-lines-box {
    margin: 4pt 0 2pt 18pt;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .answer-line {
    height: 15.5pt;
    border-bottom: 0.6pt solid #cbd5e1;
    width: 100%;
  }
  .math-expr {
    font-family: "Cambria Math", "Times New Roman", serif;
    font-style: italic;
  }
  .math-fn {
    font-style: normal;
  }
  .math-display {
    text-align: center;
    margin: 4pt 0;
  }
  .math-frac {
    display: inline-flex;
    flex-direction: column;
    vertical-align: middle;
    text-align: center;
    font-size: 0.85em;
    line-height: 1.05;
    margin: 0 2pt;
  }
  .math-frac .num {
    border-bottom: 0.75pt solid currentColor;
    padding: 0 2pt;
  }
  .math-frac .den {
    padding: 0 2pt;
  }
  .end-marker {
    margin-top: 14pt;
    text-align: center;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 8.5pt;
    color: #475569;
  }
  .running-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 8pt;
    color: #64748b;
    border-top: 0.5pt solid #cbd5e1;
    padding-top: 4pt;
    margin-top: 6pt;
  }
  .key-table {
    width: 100%;
    border-collapse: collapse;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 9pt;
    margin-top: 8pt;
  }
  .key-table th, .key-table td {
    border: 0.75pt solid #cbd5e1;
    padding: 5pt 8pt;
    text-align: left;
  }
  .key-table th {
    background: #142b50;
    color: #ffffff;
  }
`;

function escapeCssString(raw: string): string {
  return String(raw || "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, " ");
}

function buildContinuousPrintStyles(params: {
  headerLeft: string;
  headerRight: string;
  footerLeft: string;
  answerKeyRight: string;
}): string {
  const hLeft = escapeCssString(params.headerLeft);
  const hRight = escapeCssString(params.headerRight);
  const fLeft = escapeCssString(params.footerLeft);
  const kRight = escapeCssString(params.answerKeyRight);

  return `
    ${A4_EXAM_PAPER_STYLES}
    @page {
      size: A4 portrait;
      margin: 16mm 14mm 15mm 14mm;
      @top-left {
        content: "${hLeft}";
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #475569;
        border-bottom: 0.75pt solid #cbd5e1;
        padding-bottom: 3pt;
        margin-bottom: 4pt;
        white-space: nowrap;
        vertical-align: bottom;
      }
      @top-center {
        content: "";
        border-bottom: 0.75pt solid #cbd5e1;
        padding-bottom: 3pt;
        margin-bottom: 4pt;
      }
      @top-right {
        content: "${hRight}";
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #475569;
        border-bottom: 0.75pt solid #cbd5e1;
        padding-bottom: 3pt;
        margin-bottom: 4pt;
        white-space: nowrap;
        vertical-align: bottom;
      }
      @bottom-left {
        content: "${fLeft}";
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #64748b;
        border-top: 0.5pt solid #cbd5e1;
        padding-top: 3pt;
        margin-top: 4pt;
        white-space: nowrap;
        vertical-align: top;
      }
      @bottom-center {
        content: "";
        border-top: 0.5pt solid #cbd5e1;
        padding-top: 3pt;
        margin-top: 4pt;
      }
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #64748b;
        border-top: 0.5pt solid #cbd5e1;
        padding-top: 3pt;
        margin-top: 4pt;
        white-space: nowrap;
        vertical-align: top;
      }
    }
    @page answerkey {
      size: A4 portrait;
      margin: 16mm 14mm 15mm 14mm;
      @top-left {
        content: "CONFIDENTIAL — TEACHER ANSWER KEY ONLY";
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        font-weight: 700;
        color: #b91c1c;
        border-bottom: 0.75pt solid #cbd5e1;
        padding-bottom: 3pt;
        margin-bottom: 4pt;
        white-space: nowrap;
        vertical-align: bottom;
      }
      @top-center {
        content: "";
        border-bottom: 0.75pt solid #cbd5e1;
        padding-bottom: 3pt;
        margin-bottom: 4pt;
      }
      @top-right {
        content: "${kRight}";
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #475569;
        border-bottom: 0.75pt solid #cbd5e1;
        padding-bottom: 3pt;
        margin-bottom: 4pt;
        white-space: nowrap;
        vertical-align: bottom;
      }
      @bottom-left {
        content: "CONFIDENTIAL STAFF COPY";
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #64748b;
        border-top: 0.5pt solid #cbd5e1;
        padding-top: 3pt;
        margin-top: 4pt;
        white-space: nowrap;
        vertical-align: top;
      }
      @bottom-center {
        content: "";
        border-top: 0.5pt solid #cbd5e1;
        padding-top: 3pt;
        margin-top: 4pt;
      }
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 8pt;
        color: #64748b;
        border-top: 0.5pt solid #cbd5e1;
        padding-top: 3pt;
        margin-top: 4pt;
        white-space: nowrap;
        vertical-align: top;
      }
    }
    .continuous-paper {
      width: 100%;
    }
    .continuous-answer-key {
      page: answerkey;
      break-before: page;
      page-break-before: always;
    }
    .end-marker {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .key-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
  `;
}

function renderQuestionItemHtml(
  q: ResolvedPaperQuestion,
  answerSpace?: AnswerSpaceConfig
): string {
  const twoColumn =
    q.options.length > 0 &&
    q.options.every((o) => o.optionText.length <= 28 && !o.imageUrl);
  const optionsHtml =
    q.options.length > 0
      ? `<div class="options-grid ${twoColumn ? "" : "single-col"}">
          ${q.options
            .map(
              (opt) => `
                <div class="option-item">
                  <strong>(${escapeHtml(opt.displayLabel)})</strong>
                  <span>${formatRichMathHtml(opt.optionText)}</span>
                </div>
              `
            )
            .join("")}
        </div>`
      : "";
  const trimmedLatex = q.latexSource?.trim() || "";
  const formattedLatex = trimmedLatex
    ? trimmedLatex.includes("$")
      ? formatRichMathHtml(trimmedLatex)
      : renderLatexInlineFragment(trimmedLatex)
    : "";
  const latexBlockHtml = formattedLatex
    ? `<div class="q-latex-box">${formattedLatex}</div>`
    : "";
  const diagramHtml = q.diagramUrl
    ? `<div class="q-diagram"><img src="${escapeHtml(q.diagramUrl)}" alt="Question ${q.displayNumber} diagram" /></div>`
    : "";
  const lineCount = resolveAnswerLinesCount(q, answerSpace);
  const answerLinesHtml =
    lineCount > 0
      ? `<div class="answer-lines-box" aria-label="Answer writing space (${lineCount} lines)">
          ${Array.from({ length: lineCount }, () => `<div class="answer-line"></div>`).join("")}
        </div>`
      : "";

  return `
    <div class="question-row">
      <div class="question-head">
        <div class="question-text">
          <span class="q-num">Q${q.displayNumber}.</span>
          ${q.isOptional ? `<em style="color:#475569">[Optional] </em>` : ""}
          ${formatRichMathHtml(q.prompt)}
        </div>
        <div class="q-marks">[${q.marks} Mark${q.marks === 1 ? "" : "s"}]</div>
      </div>
      ${latexBlockHtml}
      ${diagramHtml}
      ${optionsHtml}
      ${answerLinesHtml}
    </div>
  `;
}

export function renderExamPaperDocumentHtml(
  input: RenderPaperInput,
  options?: { standaloneHtml?: boolean }
): string {
  const {
    exam,
    school,
    paperSet,
    includeConfidentialAnswerKey,
    answerKey,
    answerSpace,
  } = input;

  const sessionName = exam.academicSession?.name || "2026-2027";
  const className = exam.class?.name || "";
  const sectionLabel = exam.section?.name ? ` (${exam.section.name})` : "";
  const subjectName = exam.subject?.name || "";
  const formattedDate = exam.examDate
    ? new Date(exam.examDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Scheduled";
  const hoursStr =
    exam.durationMinutes >= 60
      ? `${Math.floor(exam.durationMinutes / 60)} Hr${
          exam.durationMinutes >= 120 ? "s" : ""
        }${exam.durationMinutes % 60 ? ` ${exam.durationMinutes % 60} Mins` : ""}`
      : `${exam.durationMinutes} Mins`;

  const instructionsList = (exam.instructions || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const resolvedInstructions =
    instructionsList.length > 0
      ? instructionsList
      : [
          "All questions are compulsory unless marked optional.",
          "Read each question carefully before answering.",
          "Marks are indicated against each question on the right.",
        ];

  const logoHtml = school.logoUrl
    ? `<div class="school-logo-box"><img src="${escapeHtml(school.logoUrl)}" alt="${escapeHtml(school.name)} Logo" /></div>`
    : "";

  const firstHeaderHtml = `
    <div class="school-banner">
      ${logoHtml}
      <div class="school-heading">
        <h1 class="school-name">${escapeHtml(school.name)}</h1>
        <div class="school-sub">${escapeHtml(
          [school.address, school.city, school.state].filter(Boolean).join(", ")
        )} | Board: ${escapeHtml(school.board)}</div>
        <div class="exam-title">${escapeHtml(exam.title)} · Session ${escapeHtml(sessionName)}</div>
      </div>
    </div>
    <div class="subject-title">${escapeHtml(subjectName)}${
      paperSet ? ` — ${escapeHtml(paperSet.title)}` : ""
    }</div>
    <div class="meta-box">
      <div><strong>Class:</strong> ${escapeHtml(className)}${escapeHtml(sectionLabel)}</div>
      <div><strong>Paper Code:</strong> ${escapeHtml(
        exam.paperCode || exam.subject?.code || "STD"
      )}${paperSet ? ` (${escapeHtml(paperSet.setCode)})` : ""}</div>
      <div><strong>Time Allowed:</strong> ${escapeHtml(hoursStr)}</div>
      <div><strong>Maximum Marks:</strong> ${Number(exam.maxMarks)} (Pass: ${Number(exam.passingMarks)})</div>
      <div><strong>Exam Date:</strong> ${escapeHtml(formattedDate)}</div>
      <div><strong>Negative Marking:</strong> ${
        exam.negativeMarkingEnabled
          ? `Yes (-${Number(exam.defaultNegativeMarks)} default)`
          : "None"
      }</div>
    </div>
    <div class="instructions-box">
      <div class="instructions-title">General Instructions:</div>
      <ol class="instructions-list">
        ${resolvedInstructions.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
      </ol>
    </div>
  `;

  const answerKeyRowsHtml =
    includeConfidentialAnswerKey && answerKey
      ? (answerKey.entries || [])
          .map(
            (entry) => `
            <tr>
              <td><strong>Q${entry.questionNumber}</strong></td>
              <td>${escapeHtml(
                entry.correctOptionLabels?.length
                  ? entry.correctOptionLabels.join(", ")
                  : entry.correctTextAnswer || "-"
              )}</td>
              <td>+${Number(entry.correctMarks)} / -${Number(entry.negativeMarks)}</td>
              <td>${entry.isBonus ? "Yes" : "No"}</td>
              <td>${escapeHtml(entry.explanation || "-")}</td>
            </tr>
          `
          )
          .join("")
      : "";

  // Live Preview mode (`standaloneHtml === false`): discrete .a4-sheet pages for interactive viewer
  if (options?.standaloneHtml === false) {
    const pages = paginateExamPaper(input);
    const pageHtmlBlocks = pages.map((page) => {
      const blocksHtml = page.blocks
        .map((block) => {
          const questionsHtml = block.questions
            .map((q) => renderQuestionItemHtml(q, answerSpace))
            .join("");

          return `
            <div class="section-block">
              <div class="section-head-group">
                <div class="section-banner">
                  <span>${escapeHtml(block.section.title)}${
                    block.continuesFromPrevious ? " (Contd.)" : ""
                  }</span>
                  <span>${Number(block.section.totalMarks || 0)} Marks</span>
                </div>
                ${
                  block.section.instructions && !block.continuesFromPrevious
                    ? `<div class="section-instructions">${escapeHtml(block.section.instructions)}</div>`
                    : ""
                }
              </div>
              ${questionsHtml}
            </div>
          `;
        })
        .join("");

      return `
        <section class="a4-sheet" data-page="${page.pageNumber}">
          <div class="paper-watermark">${escapeHtml(school.name)}</div>
          <div class="running-header">
            <span>${escapeHtml(school.name)}${paperSet ? ` · ${escapeHtml(paperSet.title)}` : ""}</span>
            <span>${escapeHtml(subjectName)} · ${escapeHtml(className)}</span>
          </div>
          <div class="paper-body">
            ${page.isFirstPage ? firstHeaderHtml : ""}
            ${blocksHtml}
          </div>
          <div class="running-footer">
            <span>${escapeHtml(exam.title)}</span>
            <span>Page ${page.pageNumber} of ${page.totalPages}</span>
          </div>
        </section>
      `;
    });

    const answerKeyPageHtml =
      includeConfidentialAnswerKey && answerKey
        ? `
        <section class="a4-sheet">
          <div class="paper-watermark">${escapeHtml(school.name)}</div>
          <div class="running-header">
            <span style="color:#b91c1c;font-weight:700;">CONFIDENTIAL — TEACHER ANSWER KEY ONLY</span>
            <span>${escapeHtml(subjectName)} · Version v${answerKey.version}</span>
          </div>
          <div class="paper-body">
            <h2 style="color:#142b50;font-size:13pt;margin:6pt 0;">Official Answer Key Snapshot (${escapeHtml(
              paperSet?.title || "Base Paper"
            )})</h2>
            <p style="font-size:8.5pt;color:#475569;margin-bottom:8pt;">
              Status: ${answerKey.isFrozen ? "FROZEN" : "DRAFT"} · Not for student distribution.
            </p>
            <table class="key-table">
              <thead>
                <tr>
                  <th>Q.No</th>
                  <th>Correct Answer</th>
                  <th>Marks (+/-)</th>
                  <th>Bonus</th>
                  <th>Explanation</th>
                </tr>
              </thead>
              <tbody>${answerKeyRowsHtml}</tbody>
            </table>
          </div>
          <div class="running-footer">
            <span>CONFIDENTIAL STAFF COPY</span>
            <span>SchoolIQ Examination Engine</span>
          </div>
        </section>
      `
        : "";

    return `${pageHtmlBlocks.join("\n")}${answerKeyPageHtml}`;
  }

  // Standalone Print & Binary PDF mode (`standaloneHtml !== false`):
  // Continuous native Chromium A4 pagination with dynamic @page margin headers/footers
  // and atomic question / section-heading grouping.
  const sections = [...(exam.sections || [])].sort(
    (a, b) => a.orderIndex - b.orderIndex
  );
  const resolvedQuestions = resolveQuestionsForPaperSet(exam, paperSet);

  const continuousSectionsHtml = sections
    .map((sec) => {
      const secQuestions = resolvedQuestions.filter((q) => q.sectionId === sec.id);
      if (secQuestions.length === 0) return "";
      const [firstQ, ...restQs] = secQuestions;
      const instrHtml = sec.instructions
        ? `<div class="section-instructions">${escapeHtml(sec.instructions)}</div>`
        : "";

      // Bind section banner + section instructions + first question in .section-head-group
      // so a section heading is never orphaned at the bottom of an A4 page.
      return `
        <div class="section-block">
          <div class="section-head-group">
            <div class="section-banner">
              <span>${escapeHtml(sec.title)}</span>
              <span>${Number(sec.totalMarks || 0)} Marks</span>
            </div>
            ${instrHtml}
            ${renderQuestionItemHtml(firstQ, answerSpace)}
          </div>
          ${restQs.map((q) => renderQuestionItemHtml(q, answerSpace)).join("")}
        </div>
      `;
    })
    .filter(Boolean)
    .join("");

  const continuousAnswerKeyHtml =
    includeConfidentialAnswerKey && answerKey
      ? `
      <section class="continuous-answer-key">
        <h2 style="color:#142b50;font-size:13pt;margin:4pt 0;">Official Answer Key Snapshot (${escapeHtml(
          paperSet?.title || "Base Paper"
        )})</h2>
        <p style="font-size:8.5pt;color:#475569;margin-bottom:8pt;">
          Status: ${answerKey.isFrozen ? "FROZEN" : "DRAFT"} · Not for student distribution.
        </p>
        <table class="key-table">
          <thead>
            <tr>
              <th>Q.No</th>
              <th>Correct Answer</th>
              <th>Marks (+/-)</th>
              <th>Bonus</th>
              <th>Explanation</th>
            </tr>
          </thead>
          <tbody>${answerKeyRowsHtml}</tbody>
        </table>
      </section>
    `
      : "";

  const printCss = buildContinuousPrintStyles({
    headerLeft: `${school.name}${paperSet ? ` · ${paperSet.title}` : ""}`,
    headerRight: `${subjectName} · ${className}`,
    footerLeft: exam.title,
    answerKeyRight: `${subjectName} · Version v${answerKey?.version || 1}`,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(exam.title)} - ${escapeHtml(subjectName)}</title>
  <style>${printCss}</style>
</head>
<body>
  <div class="paper-watermark" style="position:fixed;inset:0;z-index:9999;opacity:0.10;">${escapeHtml(school.name)}</div>
  <main class="continuous-paper">
    ${firstHeaderHtml}
    ${continuousSectionsHtml}
  </main>
  ${continuousAnswerKeyHtml}
</body>
</html>`;
}

/**
 * Strictly escape user text for LaTeX output.
 * Neutralizes command execution / injection sequences while preserving safe $...$ math expressions.
 */
export function escapeLatexText(raw?: string | null): string {
  if (!raw) return "";
  const sanitized = String(raw).replace(
    /\\(write18|input|include|openout|immediate|verbatiminput|catcode)/gi,
    "\\\\textbackslash $1"
  );
  const parts = sanitized.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g);

  return parts
    .map((part) => {
      if (
        (part.startsWith("$$") && part.endsWith("$$")) ||
        (part.startsWith("$") && part.endsWith("$"))
      ) {
        return part;
      }
      return part
        .replace(/\\/g, "\\textbackslash{}")
        .replace(/([&%$#_{}])/g, "\\$1")
        .replace(/~/g, "\\textasciitilde{}")
        .replace(/\^/g, "\\textasciicircum{}");
    })
    .join("");
}

/**
 * Generates clean, controlled A4 LaTeX (.tex) source matching the board-style template.
 * Never outputs correct answers or student-restricted answer keys.
 */
export function generateExamPaperLatex(input: {
  exam: ExamDetailDto;
  school: ExamSchoolContext["school"];
  paperSet?: PaperSetDto | null;
}): string {
  const { exam, school, paperSet } = input;
  const sections = [...(exam.sections || [])].sort((a, b) => a.orderIndex - b.orderIndex);
  const resolved = resolveQuestionsForPaperSet(exam, paperSet);

  const sessionName = escapeLatexText(exam.academicSession?.name || "2026--27");
  const schoolName = escapeLatexText(school.name);
  const schoolAddress = escapeLatexText(
    [school.address, school.city, school.state].filter(Boolean).join(", ")
  );
  const examName = escapeLatexText(exam.title);
  const className = escapeLatexText(exam.class?.name || "");
  const subjectName = escapeLatexText(exam.subject?.name || "");
  const paperCode = escapeLatexText(
    `${exam.paperCode || exam.subject?.code || "STD"}${paperSet ? ` (Set ${paperSet.setCode})` : ""}`
  );
  const durationLabel = escapeLatexText(`${exam.durationMinutes} Minutes`);
  const maxMarks = Number(exam.maxMarks);

  const instructionsLines = (exam.instructions || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const instructionsTex = (
    instructionsLines.length > 0
      ? instructionsLines
      : [
        "All questions are compulsory unless stated otherwise.",
        "Read each question carefully before answering.",
        "Marks are indicated against each question.",
      ]
  )
    .map((line) => `\\item ${escapeLatexText(line)}`)
    .join("\n");

  const sectionsTex = sections
    .map((sec) => {
      const qs = resolved.filter((q) => q.sectionId === sec.id);
      if (qs.length === 0) return "";
      const qsTex = qs
        .map((q) => {
          const optTex =
            q.options.length > 0
              ? `\n\\begin{enumerate}[label=(\\Alph*),itemsep=2pt]\n${q.options
                .map((o) => `\\item ${escapeLatexText(o.optionText)}`)
                .join("\n")}\n\\end{enumerate}`
              : "";
          const latexLine = q.latexSource ? `\n${q.latexSource}` : "";
          return `\\item ${escapeLatexText(q.prompt)}${latexLine}${optTex}\n\\marks{${q.marks}}`;
        })
        .join("\n\n");

      return `
\\sectiontitle{${escapeLatexText(sec.title)}}{${Number(sec.totalMarks || 0)} Marks}

\\begin{enumerate}[label=\\textbf{Q\\arabic*.}]
${qsTex}
\\end{enumerate}
`;
    })
    .filter(Boolean)
    .join("\n");

  return `\\documentclass[11pt,a4paper]{article}

\\usepackage[margin=17mm,headheight=15pt]{geometry}
\\usepackage{graphicx}
\\usepackage{amsmath,amssymb}
\\usepackage{enumitem}
\\usepackage{tabularx}
\\usepackage{fancyhdr}
\\usepackage{xcolor}
\\usepackage{tcolorbox}
\\usepackage{lastpage}

\\definecolor{navy}{HTML}{142B50}
\\definecolor{blue}{HTML}{2563EB}
\\definecolor{lightblue}{HTML}{EFF6FF}
\\definecolor{graytext}{HTML}{526078}

\\newcommand{\\SchoolName}{${schoolName}}
\\newcommand{\\ExamName}{${examName}}
\\newcommand{\\AcademicYear}{${sessionName}}
\\newcommand{\\ClassName}{${className}}
\\newcommand{\\SubjectName}{${subjectName}}
\\newcommand{\\PaperCode}{${paperCode}}
\\newcommand{\\ExamDuration}{${durationLabel}}
\\newcommand{\\MaxMarks}{${maxMarks}}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyhead[L]{\\small\\color{graytext}\\SchoolName}
\\fancyhead[R]{\\small\\color{graytext}\\SubjectName}
\\fancyfoot[C]{\\small Page \\thepage\\ of \\pageref{LastPage}}
\\renewcommand{\\headrulewidth}{0.4pt}

\\setlength{\\parindent}{0pt}
\\setlist[enumerate]{itemsep=9pt,topsep=6pt}

\\newcommand{\\sectiontitle}[2]{
\\begin{tcolorbox}[colback=lightblue,colframe=blue,boxrule=0.6pt,arc=2mm,left=8pt,right=8pt,top=5pt,bottom=5pt]
\\textbf{\\color{navy}#1} \\hfill \\textbf{\\color{navy}#2}
\\end{tcolorbox}
}

\\newcommand{\\marks}[1]{\\hfill\\textbf{\\color{blue}[#1 Marks]}}

\\begin{document}

\\begin{center}
{\\Large\\bfseries\\color{navy}\\SchoolName}\\\\[4pt]
{\\small\\color{graytext}${schoolAddress}}\\\\[7pt]
{\\large\\bfseries\\color{blue}\\ExamName}\\\\[3pt]
{\\normalsize Academic Session \\AcademicYear}
\\end{center}

\\hrule height 1.2pt
\\vspace{10pt}

\\begin{center}
{\\LARGE\\bfseries\\color{navy}\\SubjectName}
\\end{center}

\\begin{tcolorbox}[colback=white,colframe=navy,arc=1mm,boxrule=0.8pt]
\\begin{tabularx}{\\textwidth}{X X}
\\textbf{Class:} \\ClassName & \\textbf{Paper Code:} \\PaperCode \\\\[7pt]
\\textbf{Time Allowed:} \\ExamDuration & \\textbf{Maximum Marks:} \\MaxMarks
\\end{tabularx}
\\end{tcolorbox}

\\vspace{6pt}
\\textbf{\\color{navy}GENERAL INSTRUCTIONS}
\\begin{enumerate}[label=\\arabic*.,leftmargin=18pt,itemsep=3pt]
${instructionsTex}
\\end{enumerate}

${sectionsTex}

\\end{document}
`;
}

