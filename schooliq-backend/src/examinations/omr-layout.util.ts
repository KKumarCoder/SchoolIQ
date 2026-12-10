export interface OmrMarkerSpec {
  id: 'TL' | 'TR' | 'BL' | 'BR';
  xMm: number;
  yMm: number;
  sizeMm: number;
  cxMm: number;
  cyMm: number;
}

export interface OmrBubbleCoordinate {
  label: string;
  cxMm: number;
  cyMm: number;
  radiusMm: number;
}

export interface OmrQuestionCoordinateEntry {
  printedQuestionNumber: number;
  baseQuestionNumber: number | null;
  examQuestionId: string | null;
  questionId: string | null;
  questionType: string;
  page: number;
  column: number;
  row: number;
  rowCenterYmm: number;
  colOriginXmm: number;
  bubbles: OmrBubbleCoordinate[];
}

export interface OmrLayoutSpec {
  templateCode: string;
  templateName: string;
  templateVersion: string;
  pageSize: 'A4';
  orientation: 'PORTRAIT';
  pageWidthMm: number;
  pageHeightMm: number;
  safeMarginMm: number;
  optionsPerQuestion: 4 | 5;
  optionLabels: string[];
  markers: OmrMarkerSpec[];
  page1Grid: {
    startYmm: number;
    rowPitchMm: number;
    rowsPerColumn: number;
    columns: number;
    colXmm: number[];
    columnWidthMm: number;
    capacity: number;
  };
  continuationGrid: {
    startYmm: number;
    rowPitchMm: number;
    rowsPerColumn: number;
    columns: number;
    colXmm: number[];
    columnWidthMm: number;
    capacity: number;
  };
  bubbleGeometry: {
    diameterMm: number;
    radiusMm: number;
    questionLabelOffsetXmm: number;
    firstBubbleOffsetXmm: number;
    bubbleStepMm: number;
  };
  qrZones: {
    page1: { xMm: number; yMm: number; sizeMm: number; quietZoneMm: number };
    continuation: { xMm: number; yMm: number; sizeMm: number; quietZoneMm: number };
  };
}

export const A4_REGISTRATION_MARKERS: OmrMarkerSpec[] = [
  { id: 'TL', xMm: 5.6, yMm: 5.6, sizeMm: 6, cxMm: 8.6, cyMm: 8.6 },
  { id: 'TR', xMm: 198.4, yMm: 5.6, sizeMm: 6, cxMm: 201.4, cyMm: 8.6 },
  { id: 'BL', xMm: 5.6, yMm: 285.4, sizeMm: 6, cxMm: 8.6, cyMm: 288.4 },
  { id: 'BR', xMm: 198.4, yMm: 285.4, sizeMm: 6, cxMm: 201.4, cyMm: 288.4 },
];

export function buildOmrLayoutSpec(optionsPerQuestion: 4 | 5): OmrLayoutSpec {
  const isFive = optionsPerQuestion === 5;
  return {
    templateCode: isFive ? 'OMR-A4-V1-5OPT' : 'OMR-A4-V1-4OPT',
    templateName: isFive
      ? 'Olympiad A4 OMR Sheet (5 Options A-E)'
      : 'Olympiad A4 OMR Sheet (4 Options A-D)',
    templateVersion: isFive ? '2.1.0' : '2.0.0',
    pageSize: 'A4',
    orientation: 'PORTRAIT',
    pageWidthMm: 210,
    pageHeightMm: 297,
    safeMarginMm: 5,
    optionsPerQuestion,
    optionLabels: isFive ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B', 'C', 'D'],
    markers: A4_REGISTRATION_MARKERS,
    page1Grid: {
      startYmm: 179,
      rowPitchMm: 5.1,
      rowsPerColumn: 18,
      columns: 5,
      colXmm: [8, 46.8, 85.6, 124.4, 163.2],
      columnWidthMm: 38.8,
      capacity: 90,
    },
    continuationGrid: {
      startYmm: 72,
      rowPitchMm: 8.0,
      rowsPerColumn: 24,
      columns: 5,
      colXmm: [8, 46.8, 85.6, 124.4, 163.2],
      columnWidthMm: 38.8,
      capacity: 120,
    },
    bubbleGeometry: isFive
      ? {
          diameterMm: 2.84,
          radiusMm: 1.42,
          questionLabelOffsetXmm: 5.5,
          firstBubbleOffsetXmm: 12.2,
          bubbleStepMm: 5.6,
        }
      : {
          diameterMm: 3.1,
          radiusMm: 1.55,
          questionLabelOffsetXmm: 6.5,
          firstBubbleOffsetXmm: 15.0,
          bubbleStepMm: 5.4,
        },
    qrZones: {
      page1: { xMm: 176.5, yMm: 91.5, sizeMm: 20.5, quietZoneMm: 2 },
      continuation: { xMm: 171, yMm: 36, sizeMm: 22, quietZoneMm: 2 },
    },
  };
}

export const BUILTIN_OMR_TEMPLATES: OmrLayoutSpec[] = [
  buildOmrLayoutSpec(4),
  buildOmrLayoutSpec(5),
];

export function resolveTemplateSpec(templateCode?: string | null, optionsPerQuestion?: number): OmrLayoutSpec {
  if (templateCode === 'OMR-A4-V1-5OPT' || optionsPerQuestion === 5) {
    return buildOmrLayoutSpec(5);
  }
  return buildOmrLayoutSpec(4);
}

export interface PaperSetMappingInput {
  setQuestionNumber: number;
  baseQuestionNumber: number;
  examQuestionId: string;
  questionId: string;
}

export interface ExamQuestionInput {
  id: string;
  questionId: string;
  questionNumber: number;
  question: {
    questionType: string;
  };
}

/**
 * Generates deterministic question coordinates & PaperSet question mapping.
 * Ensures Set B / C / D preserve exact per-set question ordering.
 */
export function computeDeterministicOmrCoordinates(params: {
  spec: OmrLayoutSpec;
  questionCount: number;
  examQuestions: ExamQuestionInput[];
  paperSetMapping?: PaperSetMappingInput[] | null;
}): {
  pageCount: number;
  questions: OmrQuestionCoordinateEntry[];
} {
  const { spec, examQuestions, paperSetMapping } = params;
  const totalQuestions = Math.max(1, Math.min(204, Math.floor(params.questionCount)));

  const eqById = new Map(examQuestions.map((eq) => [eq.id, eq]));

  // Resolve PaperSet ordered items first, falling back to base exam question order
  const orderedMapped: Array<{
    examQuestionId: string | null;
    questionId: string | null;
    baseQuestionNumber: number | null;
    questionType: string;
  }> = [];

  if (Array.isArray(paperSetMapping) && paperSetMapping.length > 0) {
    const sorted = [...paperSetMapping].sort(
      (a, b) => Number(a.setQuestionNumber) - Number(b.setQuestionNumber)
    );
    for (const item of sorted) {
      const matched = eqById.get(item.examQuestionId);
      orderedMapped.push({
        examQuestionId: item.examQuestionId,
        questionId: item.questionId,
        baseQuestionNumber: Number(item.baseQuestionNumber),
        questionType: matched?.question?.questionType || 'MCQ',
      });
    }
  } else {
    const sortedEq = [...examQuestions].sort(
      (a, b) => Number(a.questionNumber) - Number(b.questionNumber)
    );
    for (const eq of sortedEq) {
      orderedMapped.push({
        examQuestionId: eq.id,
        questionId: eq.questionId,
        baseQuestionNumber: Number(eq.questionNumber),
        questionType: eq.question?.questionType || 'MCQ',
      });
    }
  }

  const questions: OmrQuestionCoordinateEntry[] = [];
  let maxPage = 1;

  for (let i = 0; i < totalQuestions; i += 1) {
    const printedQuestionNumber = i + 1;
    const mapped = orderedMapped[i];

    let page = 1;
    let indexInPage = i;
    let grid = spec.page1Grid;

    if (i >= spec.page1Grid.capacity) {
      const remaining = i - spec.page1Grid.capacity;
      page = 2 + Math.floor(remaining / spec.continuationGrid.capacity);
      indexInPage = remaining % spec.continuationGrid.capacity;
      grid = spec.continuationGrid;
    }

    if (page > maxPage) maxPage = page;

    const column = Math.floor(indexInPage / grid.rowsPerColumn);
    const row = indexInPage % grid.rowsPerColumn;
    const colOriginXmm = grid.colXmm[column] ?? grid.colXmm[0];
    const rowCenterYmm = Number(
      (grid.startYmm + row * grid.rowPitchMm).toFixed(2)
    );

    const bubbles: OmrBubbleCoordinate[] = spec.optionLabels.map((label, optIdx) => ({
      label,
      cxMm: Number(
        (
          colOriginXmm +
          spec.bubbleGeometry.firstBubbleOffsetXmm +
          optIdx * spec.bubbleGeometry.bubbleStepMm
        ).toFixed(2)
      ),
      cyMm: rowCenterYmm,
      radiusMm: spec.bubbleGeometry.radiusMm,
    }));

    questions.push({
      printedQuestionNumber,
      baseQuestionNumber: mapped ? mapped.baseQuestionNumber : null,
      examQuestionId: mapped ? mapped.examQuestionId : null,
      questionId: mapped ? mapped.questionId : null,
      questionType: mapped ? mapped.questionType : 'MCQ',
      page,
      column: column + 1,
      row: row + 1,
      rowCenterYmm,
      colOriginXmm,
      bubbles,
    });
  }

  return { pageCount: maxPage, questions };
}

