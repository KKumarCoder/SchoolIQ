import type { QuestionEvaluationOutcome, QuestionType } from '@prisma/client';

/**
 * Fixed-point hundredths arithmetic (scale = 100) matching DECIMAL(x, 2) columns
 * so marks and negative penalties never suffer floating-point drift.
 */
export function toUnits(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const num = typeof value === 'object' && value !== null && 'toString' in value
    ? Number(String(value))
    : Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

export function fromUnits(units: number): number {
  return Number((Math.round(units) / 100).toFixed(2));
}

export function normalizeBlankText(raw?: string | null): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function invertOptionPermutation(
  optionPermutation?: Record<string, string> | null
): Record<string, string> {
  const inverse: Record<string, string> = {};
  if (!optionPermutation || typeof optionPermutation !== 'object') {
    return inverse;
  }
  for (const [baseLabel, printedLabel] of Object.entries(optionPermutation)) {
    const cleanBase = String(baseLabel || '').trim().toUpperCase();
    const cleanPrinted = String(printedLabel || '').trim().toUpperCase();
    if (cleanBase && cleanPrinted) {
      inverse[cleanPrinted] = cleanBase;
    }
  }
  return inverse;
}

export function canonicalizeOptionResponse(
  rawResponse: string | null | undefined,
  inversePermutation?: Record<string, string> | null
): string[] {
  const raw = String(rawResponse ?? '').trim().toUpperCase();
  if (!raw || raw === 'BLANK') return [];
  const tokens = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== 'BLANK');

  const mapped = tokens.map((printedLabel) => {
    if (inversePermutation && inversePermutation[printedLabel]) {
      return inversePermutation[printedLabel];
    }
    return printedLabel;
  });
  return Array.from(new Set(mapped)).sort();
}

export interface GradeBand {
  minPercent: number;
  grade: string;
  remark?: string;
}

export function resolveGrade(
  percentage: number,
  gradeScale?: GradeBand[] | null,
  hasPendingSubjective = false
): string | null {
  if (hasPendingSubjective) return 'PENDING';
  if (!Array.isArray(gradeScale) || gradeScale.length === 0) {
    return null;
  }
  const sorted = [...gradeScale]
    .filter((b) => typeof b?.minPercent === 'number' && b?.grade)
    .sort((a, b) => b.minPercent - a.minPercent);
  for (const band of sorted) {
    if (percentage >= band.minPercent - 1e-9) {
      return String(band.grade).trim();
    }
  }
  return sorted.length > 0 ? String(sorted[sorted.length - 1].grade).trim() : null;
}

export interface EvaluationQuestionInput {
  examQuestionId: string;
  questionId: string;
  sectionId: string;
  sectionCode: string;
  sectionTitle: string;
  sectionRequiredQuestionCount: number | null;
  baseQuestionNumber: number;
  printedQuestionNumber: number;
  paperSetCode: string | null;
  questionType: QuestionType;
  isOptional: boolean;
  marks: number;
  negativeMarks: number;
  examNegativeMarkingEnabled: boolean;
  examDefaultNegativeMarks: number;
  defaultMultiSelectPolicy: 'EXACT_MATCH' | 'PARTIAL_CREDIT';
  answerKeyEntry: {
    correctOptionLabels: string[];
    correctTextAnswer: string | null;
    acceptedTextAnswers: string[];
    numericAnswer: number | null;
    numericTolerance: number;
    multiSelectPolicy: string | null;
    correctMarks: number;
    negativeMarks: number;
    isBonus: boolean;
    markingRubric: string | null;
  };
  inverseOptionPermutation: Record<string, string> | null;
  scanResponseId: string | null;
  studentResponseRaw: string | null;
}

export interface EvaluatedQuestionOutput {
  examQuestionId: string;
  questionId: string;
  sectionId: string;
  sectionCode: string;
  sectionTitle: string;
  questionType: QuestionType;
  printedQuestionNumber: number;
  baseQuestionNumber: number;
  paperSetCode: string | null;
  scanResponseId: string | null;
  studentResponseRaw: string | null;
  normalizedResponse: string | null;
  correctAnswerSnapshot: Record<string, unknown>;
  outcome: QuestionEvaluationOutcome;
  maxMarksUnits: number;
  marksAwardedUnits: number;
  negativeAppliedUnits: number;
  isBonus: boolean;
  isOptional: boolean;
  needsManualGrading: boolean;
  rubricUsed: string | null;
}

export function evaluateSingleQuestion(
  input: EvaluationQuestionInput
): EvaluatedQuestionOutput {
  const { answerKeyEntry: key, questionType } = input;
  const maxMarksUnits = toUnits(key.correctMarks ?? input.marks);
  const rawNeg =
    toUnits(key.negativeMarks) > 0
      ? toUnits(key.negativeMarks)
      : toUnits(input.negativeMarks) > 0
      ? toUnits(input.negativeMarks)
      : input.examNegativeMarkingEnabled
      ? toUnits(input.examDefaultNegativeMarks)
      : 0;
  const negativeUnits = Math.max(0, rawNeg);

  const rawText = input.studentResponseRaw !== null && input.studentResponseRaw !== undefined
    ? String(input.studentResponseRaw).trim()
    : '';
  const isUnanswered = rawText === '' || rawText.toUpperCase() === 'BLANK';

  const correctLabels = Array.from(
    new Set((key.correctOptionLabels || []).map((l) => l.trim().toUpperCase()).filter(Boolean))
  ).sort();

  const correctAnswerSnapshot: Record<string, unknown> = {
    questionType,
    correctOptionLabels: correctLabels,
    correctTextAnswer: key.correctTextAnswer ?? null,
    acceptedTextAnswers: key.acceptedTextAnswers ?? [],
    numericAnswer: key.numericAnswer ?? null,
    numericTolerance: key.numericTolerance ?? 0,
    isBonus: key.isBonus,
  };

  // Bonus question awards full marks regardless of answer
  if (key.isBonus) {
    return {
      examQuestionId: input.examQuestionId,
      questionId: input.questionId,
      sectionId: input.sectionId,
      sectionCode: input.sectionCode,
      sectionTitle: input.sectionTitle,
      questionType,
      printedQuestionNumber: input.printedQuestionNumber,
      baseQuestionNumber: input.baseQuestionNumber,
      paperSetCode: input.paperSetCode,
      scanResponseId: input.scanResponseId,
      studentResponseRaw: rawText || null,
      normalizedResponse: isUnanswered ? null : rawText,
      correctAnswerSnapshot,
      outcome: 'BONUS',
      maxMarksUnits,
      marksAwardedUnits: maxMarksUnits,
      negativeAppliedUnits: 0,
      isBonus: true,
      isOptional: input.isOptional,
      needsManualGrading: false,
      rubricUsed: key.markingRubric ?? null,
    };
  }

  // Subjective questions ALWAYS wait for authorized teacher grading
  if (questionType === 'SHORT_ANSWER' || questionType === 'LONG_ANSWER') {
    return {
      examQuestionId: input.examQuestionId,
      questionId: input.questionId,
      sectionId: input.sectionId,
      sectionCode: input.sectionCode,
      sectionTitle: input.sectionTitle,
      questionType,
      printedQuestionNumber: input.printedQuestionNumber,
      baseQuestionNumber: input.baseQuestionNumber,
      paperSetCode: input.paperSetCode,
      scanResponseId: input.scanResponseId,
      studentResponseRaw: rawText || null,
      normalizedResponse: rawText || null,
      correctAnswerSnapshot,
      outcome: 'PENDING_SUBJECTIVE',
      maxMarksUnits,
      marksAwardedUnits: 0,
      negativeAppliedUnits: 0,
      isBonus: false,
      isOptional: input.isOptional,
      needsManualGrading: true,
      rubricUsed: key.markingRubric ?? null,
    };
  }

  // Unanswered objective questions yield 0 marks and 0 penalty
  if (isUnanswered) {
    return {
      examQuestionId: input.examQuestionId,
      questionId: input.questionId,
      sectionId: input.sectionId,
      sectionCode: input.sectionCode,
      sectionTitle: input.sectionTitle,
      questionType,
      printedQuestionNumber: input.printedQuestionNumber,
      baseQuestionNumber: input.baseQuestionNumber,
      paperSetCode: input.paperSetCode,
      scanResponseId: input.scanResponseId,
      studentResponseRaw: null,
      normalizedResponse: null,
      correctAnswerSnapshot,
      outcome: 'UNANSWERED',
      maxMarksUnits,
      marksAwardedUnits: 0,
      negativeAppliedUnits: 0,
      isBonus: false,
      isOptional: input.isOptional,
      needsManualGrading: false,
      rubricUsed: null,
    };
  }

  // MCQ / TRUE_FALSE
  if (questionType === 'MCQ' || questionType === 'TRUE_FALSE') {
    const chosen = canonicalizeOptionResponse(rawText, input.inverseOptionPermutation);
    const normalizedStr = chosen.join(',');
    const isExactSingleCorrect =
      chosen.length === 1 && correctLabels.length > 0 && correctLabels.includes(chosen[0]);

    if (isExactSingleCorrect) {
      return {
        examQuestionId: input.examQuestionId,
        questionId: input.questionId,
        sectionId: input.sectionId,
        sectionCode: input.sectionCode,
        sectionTitle: input.sectionTitle,
        questionType,
        printedQuestionNumber: input.printedQuestionNumber,
        baseQuestionNumber: input.baseQuestionNumber,
        paperSetCode: input.paperSetCode,
        scanResponseId: input.scanResponseId,
        studentResponseRaw: rawText,
        normalizedResponse: normalizedStr,
        correctAnswerSnapshot,
        outcome: 'CORRECT',
        maxMarksUnits,
        marksAwardedUnits: maxMarksUnits,
        negativeAppliedUnits: 0,
        isBonus: false,
        isOptional: input.isOptional,
        needsManualGrading: false,
        rubricUsed: null,
      };
    }

    return {
      examQuestionId: input.examQuestionId,
      questionId: input.questionId,
      sectionId: input.sectionId,
      sectionCode: input.sectionCode,
      sectionTitle: input.sectionTitle,
      questionType,
      printedQuestionNumber: input.printedQuestionNumber,
      baseQuestionNumber: input.baseQuestionNumber,
      paperSetCode: input.paperSetCode,
      scanResponseId: input.scanResponseId,
      studentResponseRaw: rawText,
      normalizedResponse: normalizedStr,
      correctAnswerSnapshot,
      outcome: 'INCORRECT',
      maxMarksUnits,
      marksAwardedUnits: -negativeUnits,
      negativeAppliedUnits: negativeUnits,
      isBonus: false,
      isOptional: input.isOptional,
      needsManualGrading: false,
      rubricUsed: null,
    };
  }

  // MULTI_SELECT
  if (questionType === 'MULTI_SELECT') {
    const chosen = canonicalizeOptionResponse(rawText, input.inverseOptionPermutation);
    const normalizedStr = chosen.join(',');
    const policy =
      (key.multiSelectPolicy || input.defaultMultiSelectPolicy || 'EXACT_MATCH').toUpperCase();
    const correctSet = new Set(correctLabels);
    const hasWrongOption = chosen.some((l) => !correctSet.has(l));
    const isExact =
      !hasWrongOption &&
      chosen.length === correctSet.size &&
      correctSet.size > 0;

    if (isExact) {
      return {
        examQuestionId: input.examQuestionId,
        questionId: input.questionId,
        sectionId: input.sectionId,
        sectionCode: input.sectionCode,
        sectionTitle: input.sectionTitle,
        questionType,
        printedQuestionNumber: input.printedQuestionNumber,
        baseQuestionNumber: input.baseQuestionNumber,
        paperSetCode: input.paperSetCode,
        scanResponseId: input.scanResponseId,
        studentResponseRaw: rawText,
        normalizedResponse: normalizedStr,
        correctAnswerSnapshot,
        outcome: 'CORRECT',
        maxMarksUnits,
        marksAwardedUnits: maxMarksUnits,
        negativeAppliedUnits: 0,
        isBonus: false,
        isOptional: input.isOptional,
        needsManualGrading: false,
        rubricUsed: null,
      };
    }

    if (
      policy === 'PARTIAL_CREDIT' &&
      !hasWrongOption &&
      chosen.length > 0 &&
      chosen.length < correctSet.size
    ) {
      const partialUnits = Math.round((maxMarksUnits * chosen.length) / correctSet.size);
      return {
        examQuestionId: input.examQuestionId,
        questionId: input.questionId,
        sectionId: input.sectionId,
        sectionCode: input.sectionCode,
        sectionTitle: input.sectionTitle,
        questionType,
        printedQuestionNumber: input.printedQuestionNumber,
        baseQuestionNumber: input.baseQuestionNumber,
        paperSetCode: input.paperSetCode,
        scanResponseId: input.scanResponseId,
        studentResponseRaw: rawText,
        normalizedResponse: normalizedStr,
        correctAnswerSnapshot,
        outcome: 'PARTIAL',
        maxMarksUnits,
        marksAwardedUnits: partialUnits,
        negativeAppliedUnits: 0,
        isBonus: false,
        isOptional: input.isOptional,
        needsManualGrading: false,
        rubricUsed: null,
      };
    }

    return {
      examQuestionId: input.examQuestionId,
      questionId: input.questionId,
      sectionId: input.sectionId,
      sectionCode: input.sectionCode,
      sectionTitle: input.sectionTitle,
      questionType,
      printedQuestionNumber: input.printedQuestionNumber,
      baseQuestionNumber: input.baseQuestionNumber,
      paperSetCode: input.paperSetCode,
      scanResponseId: input.scanResponseId,
      studentResponseRaw: rawText,
      normalizedResponse: normalizedStr,
      correctAnswerSnapshot,
      outcome: 'INCORRECT',
      maxMarksUnits,
      marksAwardedUnits: -negativeUnits,
      negativeAppliedUnits: negativeUnits,
      isBonus: false,
      isOptional: input.isOptional,
      needsManualGrading: false,
      rubricUsed: null,
    };
  }

  // NUMERICAL with configurable tolerance
  if (questionType === 'NUMERICAL') {
    const cleanedNumStr = rawText.replace(/,/g, '');
    const studentNum = Number(cleanedNumStr);
    const expectedNum =
      key.numericAnswer !== null && key.numericAnswer !== undefined
        ? Number(key.numericAnswer)
        : Number(String(key.correctTextAnswer ?? '').replace(/,/g, ''));
    const tol = Math.max(0, Number(key.numericTolerance ?? 0) || 0);

    const isMatch =
      Number.isFinite(studentNum) &&
      Number.isFinite(expectedNum) &&
      Math.abs(studentNum - expectedNum) <= tol + 1e-9;

    return {
      examQuestionId: input.examQuestionId,
      questionId: input.questionId,
      sectionId: input.sectionId,
      sectionCode: input.sectionCode,
      sectionTitle: input.sectionTitle,
      questionType,
      printedQuestionNumber: input.printedQuestionNumber,
      baseQuestionNumber: input.baseQuestionNumber,
      paperSetCode: input.paperSetCode,
      scanResponseId: input.scanResponseId,
      studentResponseRaw: rawText,
      normalizedResponse: Number.isFinite(studentNum) ? String(studentNum) : rawText,
      correctAnswerSnapshot,
      outcome: isMatch ? 'CORRECT' : 'INCORRECT',
      maxMarksUnits,
      marksAwardedUnits: isMatch ? maxMarksUnits : -negativeUnits,
      negativeAppliedUnits: isMatch ? 0 : negativeUnits,
      isBonus: false,
      isOptional: input.isOptional,
      needsManualGrading: false,
      rubricUsed: null,
    };
  }

  // FILL_BLANK with normalized text + multiple accepted answers
  const normalizedStudentBlank = normalizeBlankText(rawText);
  const acceptedList = [
    key.correctTextAnswer,
    ...(Array.isArray(key.acceptedTextAnswers) ? key.acceptedTextAnswers : []),
  ]
    .map((s) => normalizeBlankText(s))
    .filter(Boolean);
  const isBlankCorrect =
    normalizedStudentBlank.length > 0 && acceptedList.includes(normalizedStudentBlank);

  return {
    examQuestionId: input.examQuestionId,
    questionId: input.questionId,
    sectionId: input.sectionId,
    sectionCode: input.sectionCode,
    sectionTitle: input.sectionTitle,
    questionType,
    printedQuestionNumber: input.printedQuestionNumber,
    baseQuestionNumber: input.baseQuestionNumber,
    paperSetCode: input.paperSetCode,
    scanResponseId: input.scanResponseId,
    studentResponseRaw: rawText,
    normalizedResponse: normalizedStudentBlank,
    correctAnswerSnapshot,
    outcome: isBlankCorrect ? 'CORRECT' : 'INCORRECT',
    maxMarksUnits,
    marksAwardedUnits: isBlankCorrect ? maxMarksUnits : -negativeUnits,
    negativeAppliedUnits: isBlankCorrect ? 0 : negativeUnits,
    isBonus: false,
    isOptional: input.isOptional,
    needsManualGrading: false,
    rubricUsed: null,
  };
}

export interface SectionScoreSummary {
  sectionId: string;
  code: string;
  title: string;
  maxMarks: number;
  obtainedMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  partialCount: number;
  bonusCount: number;
  excludedOptionalCount: number;
  pendingSubjectiveCount: number;
}

export function applyOptionalRulesAndAggregate(
  evaluated: EvaluatedQuestionOutput[],
  sectionConfigs: Array<{ id: string; code: string; title: string; requiredQuestionCount?: number | null }>,
  examMaxMarks: number,
  examPassingMarks: number,
  gradeScale?: GradeBand[] | null
) {
  const bySection = new Map<string, EvaluatedQuestionOutput[]>();
  for (const q of evaluated) {
    const arr = bySection.get(q.sectionId) || [];
    arr.push(q);
    bySection.set(q.sectionId, arr);
  }

  // Track which questions get marked EXCLUDED_OPTIONAL
  const excludedIds = new Set<string>();
  for (const sec of sectionConfigs) {
    const qs = bySection.get(sec.id) || [];
    if (qs.length === 0) continue;

    if (sec.requiredQuestionCount && sec.requiredQuestionCount > 0) {
      const mandatory = qs.filter((q) => !q.isOptional);
      const optionalPool = qs.filter((q) => q.isOptional);
      const remainingSlots = Math.max(0, sec.requiredQuestionCount - mandatory.length);

      // Prefer attempted questions sorted by marks descending, then unanswered
      const sortedOpt = [...optionalPool].sort((a, b) => {
        const aAttempted = a.outcome !== 'UNANSWERED' ? 1 : 0;
        const bAttempted = b.outcome !== 'UNANSWERED' ? 1 : 0;
        if (aAttempted !== bAttempted) return bAttempted - aAttempted;
        if (a.marksAwardedUnits !== b.marksAwardedUnits) {
          return b.marksAwardedUnits - a.marksAwardedUnits;
        }
        return a.baseQuestionNumber - b.baseQuestionNumber;
      });

      sortedOpt.slice(remainingSlots).forEach((q) => excludedIds.add(q.examQuestionId));
    } else {
      // Optional questions left unanswered are cleanly excluded without affecting scores
      qs.forEach((q) => {
        if (q.isOptional && q.outcome === 'UNANSWERED') {
          excludedIds.add(q.examQuestionId);
        }
      });
    }
  }

  const finalQuestions: EvaluatedQuestionOutput[] = evaluated.map((q) => {
    if (!excludedIds.has(q.examQuestionId)) return q;
    return {
      ...q,
      outcome: 'EXCLUDED_OPTIONAL',
      marksAwardedUnits: 0,
      negativeAppliedUnits: 0,
      needsManualGrading: false,
    };
  });

  const sectionScores: SectionScoreSummary[] = [];
  let effectiveTotalUnits = 0;
  let obtainedUnits = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let partialCount = 0;
  let bonusCount = 0;
  let excludedOptionalCount = 0;
  let pendingSubjectiveCount = 0;

  for (const sec of sectionConfigs) {
    const qs = finalQuestions.filter((q) => q.sectionId === sec.id);
    if (qs.length === 0) continue;

    let secMaxUnits = 0;
    let secObtUnits = 0;
    let secCorrect = 0;
    let secIncorrect = 0;
    let secUnanswered = 0;
    let secPartial = 0;
    let secBonus = 0;
    let secExcluded = 0;
    let secPending = 0;

    for (const q of qs) {
      if (q.outcome === 'EXCLUDED_OPTIONAL') {
        secExcluded += 1;
        excludedOptionalCount += 1;
        continue;
      }
      secMaxUnits += q.maxMarksUnits;
      secObtUnits += q.marksAwardedUnits;
      effectiveTotalUnits += q.maxMarksUnits;
      obtainedUnits += q.marksAwardedUnits;

      switch (q.outcome) {
        case 'CORRECT':
          secCorrect += 1;
          correctCount += 1;
          break;
        case 'INCORRECT':
          secIncorrect += 1;
          incorrectCount += 1;
          break;
        case 'UNANSWERED':
          secUnanswered += 1;
          unansweredCount += 1;
          break;
        case 'PARTIAL':
          secPartial += 1;
          partialCount += 1;
          break;
        case 'BONUS':
          secBonus += 1;
          bonusCount += 1;
          break;
        case 'PENDING_SUBJECTIVE':
          secPending += 1;
          pendingSubjectiveCount += 1;
          break;
      }
    }

    sectionScores.push({
      sectionId: sec.id,
      code: sec.code,
      title: sec.title,
      maxMarks: fromUnits(secMaxUnits),
      obtainedMarks: fromUnits(secObtUnits),
      correctCount: secCorrect,
      incorrectCount: secIncorrect,
      unansweredCount: secUnanswered,
      partialCount: secPartial,
      bonusCount: secBonus,
      excludedOptionalCount: secExcluded,
      pendingSubjectiveCount: secPending,
    });
  }

  const examMaxUnits = toUnits(examMaxMarks);
  const denominatorUnits = examMaxUnits > 0 ? examMaxUnits : Math.max(100, effectiveTotalUnits);
  const percentage =
    denominatorUnits > 0
      ? Number(((obtainedUnits * 100) / denominatorUnits).toFixed(2))
      : 0;
  const passingUnits = toUnits(examPassingMarks);
  const isPassed = pendingSubjectiveCount === 0 && obtainedUnits >= passingUnits;
  const grade = resolveGrade(percentage, gradeScale, pendingSubjectiveCount > 0);

  return {
    questions: finalQuestions,
    sectionScores,
    totalMarks: fromUnits(effectiveTotalUnits),
    maxMarks: fromUnits(examMaxUnits > 0 ? examMaxUnits : effectiveTotalUnits),
    obtainedMarks: fromUnits(obtainedUnits),
    percentage,
    grade,
    isPassed,
    passingMarks: fromUnits(passingUnits),
    correctCount,
    incorrectCount,
    unansweredCount,
    partialCount,
    bonusCount,
    excludedOptionalCount,
    pendingSubjectiveCount,
  };
}

export function computeExamAnalytics(
  results: Array<{
    obtainedMarks: number;
    maxMarks: number;
    percentage: number;
    isPassed: boolean;
    pendingSubjectiveCount: number;
    sectionScores: SectionScoreSummary[];
  }>,
  questionEvals: Array<{
    examQuestionId: string;
    baseQuestionNumber: number;
    questionType: string;
    outcome: QuestionEvaluationOutcome;
  }>
) {
  const evaluatedRows = results.filter((r) => r.pendingSubjectiveCount === 0);
  const marksList = results.map((r) => Number(r.obtainedMarks));
  const totalStudents = results.length;

  const avgMarks =
    totalStudents > 0
      ? Number((marksList.reduce((acc, m) => acc + m, 0) / totalStudents).toFixed(2))
      : 0;
  const highestMarks = totalStudents > 0 ? Math.max(...marksList) : 0;
  const lowestMarks = totalStudents > 0 ? Math.min(...marksList) : 0;
  const passedCount = evaluatedRows.filter((r) => r.isPassed).length;
  const failedCount = evaluatedRows.length - passedCount;
  const passPercentage =
    evaluatedRows.length > 0
      ? Number(((passedCount * 100) / evaluatedRows.length).toFixed(2))
      : 0;
  const failPercentage =
    evaluatedRows.length > 0
      ? Number(((failedCount * 100) / evaluatedRows.length).toFixed(2))
      : 0;

  const distribution = [
    { bucket: '< 40%', count: 0 },
    { bucket: '40% - 59%', count: 0 },
    { bucket: '60% - 74%', count: 0 },
    { bucket: '75% - 89%', count: 0 },
    { bucket: '90% - 100%', count: 0 },
  ];
  for (const r of results) {
    const p = Number(r.percentage);
    if (p < 40) distribution[0].count += 1;
    else if (p < 60) distribution[1].count += 1;
    else if (p < 75) distribution[2].count += 1;
    else if (p < 90) distribution[3].count += 1;
    else distribution[4].count += 1;
  }

  // Question-wise difficulty & frequently incorrect breakdown
  const qMap = new Map<
    string,
    {
      examQuestionId: string;
      questionNumber: number;
      questionType: string;
      attempts: number;
      correct: number;
      incorrect: number;
      unanswered: number;
      partial: number;
    }
  >();

  for (const qe of questionEvals) {
    if (qe.outcome === 'EXCLUDED_OPTIONAL') continue;
    const entry = qMap.get(qe.examQuestionId) || {
      examQuestionId: qe.examQuestionId,
      questionNumber: qe.baseQuestionNumber,
      questionType: qe.questionType,
      attempts: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      partial: 0,
    };
    entry.attempts += 1;
    if (qe.outcome === 'CORRECT' || qe.outcome === 'BONUS') entry.correct += 1;
    else if (qe.outcome === 'INCORRECT') entry.incorrect += 1;
    else if (qe.outcome === 'UNANSWERED') entry.unanswered += 1;
    else if (qe.outcome === 'PARTIAL') entry.partial += 1;
    qMap.set(qe.examQuestionId, entry);
  }

  const questionAnalysis = Array.from(qMap.values())
    .sort((a, b) => a.questionNumber - b.questionNumber)
    .map((q) => {
      const denom = Math.max(1, q.attempts);
      const accuracyPercent = Number(((q.correct * 100) / denom).toFixed(2));
      const incorrectRatePercent = Number(((q.incorrect * 100) / denom).toFixed(2));
      return {
        ...q,
        accuracyPercent,
        incorrectRatePercent,
        difficultyTag:
          accuracyPercent >= 75
            ? 'EASY'
            : accuracyPercent >= 45
            ? 'MODERATE'
            : 'HARD',
        frequentlyIncorrect: incorrectRatePercent >= 50,
      };
    });

  // Section-wise summary across cohort
  const secAgg = new Map<
    string,
    { sectionId: string; code: string; title: string; totalMax: number; totalObtained: number; students: number }
  >();
  for (const r of results) {
    for (const s of r.sectionScores || []) {
      const cur = secAgg.get(s.sectionId) || {
        sectionId: s.sectionId,
        code: s.code,
        title: s.title,
        totalMax: 0,
        totalObtained: 0,
        students: 0,
      };
      cur.totalMax += Number(s.maxMarks || 0);
      cur.totalObtained += Number(s.obtainedMarks || 0);
      cur.students += 1;
      secAgg.set(s.sectionId, cur);
    }
  }

  const sectionSummary = Array.from(secAgg.values()).map((s) => ({
    sectionId: s.sectionId,
    code: s.code,
    title: s.title,
    averageObtained: s.students > 0 ? Number((s.totalObtained / s.students).toFixed(2)) : 0,
    averageMax: s.students > 0 ? Number((s.totalMax / s.students).toFixed(2)) : 0,
    averagePercentage:
      s.totalMax > 0 ? Number(((s.totalObtained * 100) / s.totalMax).toFixed(2)) : 0,
  }));

  return {
    totalStudents,
    evaluatedStudents: evaluatedRows.length,
    averageMarks: avgMarks,
    highestMarks,
    lowestMarks,
    passedCount,
    failedCount,
    passPercentage,
    failPercentage,
    distribution,
    sectionSummary,
    questionAnalysis,
    frequentlyIncorrectQuestions: questionAnalysis.filter((q) => q.frequentlyIncorrect),
  };
}

