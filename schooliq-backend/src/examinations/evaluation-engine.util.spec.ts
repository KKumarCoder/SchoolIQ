import { describe, expect, it } from 'vitest';
import {
  applyOptionalRulesAndAggregate,
  computeExamAnalytics,
  evaluateSingleQuestion,
  fromUnits,
  invertOptionPermutation,
} from './evaluation-engine.util.js';

describe('Phase 5 Deterministic Evaluation Engine Unit Tests', () => {
  it('computes +4/-1/0 decimal-safe marking scheme accurately (20 correct, 5 incorrect, 5 unanswered = 75 marks)', () => {
    const evals = [];
    for (let i = 1; i <= 30; i += 1) {
      const response = i <= 20 ? 'A' : i <= 25 ? 'B' : null;
      evals.push(
        evaluateSingleQuestion({
          examQuestionId: `eq-${i}`,
          questionId: `q-${i}`,
          sectionId: 'sec-a',
          sectionCode: 'A',
          sectionTitle: 'Objective',
          sectionRequiredQuestionCount: null,
          baseQuestionNumber: i,
          printedQuestionNumber: i,
          paperSetCode: 'A',
          questionType: 'MCQ',
          isOptional: false,
          marks: 4,
          negativeMarks: 1,
          examNegativeMarkingEnabled: true,
          examDefaultNegativeMarks: 1,
          defaultMultiSelectPolicy: 'EXACT_MATCH',
          answerKeyEntry: {
            correctOptionLabels: ['A'],
            correctTextAnswer: null,
            acceptedTextAnswers: [],
            numericAnswer: null,
            numericTolerance: 0,
            multiSelectPolicy: null,
            correctMarks: 4,
            negativeMarks: 1,
            isBonus: false,
            markingRubric: null,
          },
          inverseOptionPermutation: null,
          scanResponseId: `sr-${i}`,
          studentResponseRaw: response,
        })
      );
    }

    const agg = applyOptionalRulesAndAggregate(
      evals,
      [{ id: 'sec-a', code: 'A', title: 'Objective', requiredQuestionCount: null }],
      120,
      40
    );

    expect(agg.correctCount).toBe(20);
    expect(agg.incorrectCount).toBe(5);
    expect(agg.unansweredCount).toBe(5);
    expect(agg.obtainedMarks).toBe(75);
    expect(agg.maxMarks).toBe(120);
    expect(agg.percentage).toBe(62.5);
    expect(agg.isPassed).toBe(true);
  });

  it('evaluates Set C option permutations, TRUE_FALSE, NUMERICAL tolerance, FILL_BLANK normalization, MULTI_SELECT partial, optional caps & subjective pending', () => {
    // Base A -> printed C on Set C
    const perm = { A: 'C', B: 'D', C: 'A', D: 'B' };
    const inv = invertOptionPermutation(perm);

    const qMcq = evaluateSingleQuestion({
      examQuestionId: 'eq-1',
      questionId: 'q-1',
      sectionId: 'sec-1',
      sectionCode: 'A',
      sectionTitle: 'Mixed',
      sectionRequiredQuestionCount: 5,
      baseQuestionNumber: 1,
      printedQuestionNumber: 3,
      paperSetCode: 'C',
      questionType: 'MCQ',
      isOptional: false,
      marks: 4,
      negativeMarks: 1,
      examNegativeMarkingEnabled: true,
      examDefaultNegativeMarks: 1,
      defaultMultiSelectPolicy: 'EXACT_MATCH',
      answerKeyEntry: {
        correctOptionLabels: ['A'],
        correctTextAnswer: null,
        acceptedTextAnswers: [],
        numericAnswer: null,
        numericTolerance: 0,
        multiSelectPolicy: null,
        correctMarks: 4,
        negativeMarks: 1,
        isBonus: false,
        markingRubric: null,
      },
      inverseOptionPermutation: inv,
      scanResponseId: null,
      studentResponseRaw: 'C', // Printed C -> Canonical A!
    });
    expect(qMcq.outcome).toBe('CORRECT');
    expect(fromUnits(qMcq.marksAwardedUnits)).toBe(4);

    // Numerical with +/- 0.05 tolerance
    const qNumIn = evaluateSingleQuestion({
      examQuestionId: 'eq-2',
      questionId: 'q-2',
      sectionId: 'sec-1',
      sectionCode: 'A',
      sectionTitle: 'Mixed',
      sectionRequiredQuestionCount: 5,
      baseQuestionNumber: 2,
      printedQuestionNumber: 1,
      paperSetCode: 'C',
      questionType: 'NUMERICAL',
      isOptional: false,
      marks: 4,
      negativeMarks: 0,
      examNegativeMarkingEnabled: false,
      examDefaultNegativeMarks: 0,
      defaultMultiSelectPolicy: 'EXACT_MATCH',
      answerKeyEntry: {
        correctOptionLabels: [],
        correctTextAnswer: null,
        acceptedTextAnswers: [],
        numericAnswer: 9.81,
        numericTolerance: 0.05,
        multiSelectPolicy: null,
        correctMarks: 4,
        negativeMarks: 0,
        isBonus: false,
        markingRubric: null,
      },
      inverseOptionPermutation: null,
      scanResponseId: null,
      studentResponseRaw: '9.85',
    });
    expect(qNumIn.outcome).toBe('CORRECT');

    // Fill-blank normalized & multiple accepted answers
    const qBlank = evaluateSingleQuestion({
      examQuestionId: 'eq-3',
      questionId: 'q-3',
      sectionId: 'sec-1',
      sectionCode: 'A',
      sectionTitle: 'Mixed',
      sectionRequiredQuestionCount: 5,
      baseQuestionNumber: 3,
      printedQuestionNumber: 2,
      paperSetCode: 'C',
      questionType: 'FILL_BLANK',
      isOptional: false,
      marks: 2,
      negativeMarks: 0,
      examNegativeMarkingEnabled: false,
      examDefaultNegativeMarks: 0,
      defaultMultiSelectPolicy: 'EXACT_MATCH',
      answerKeyEntry: {
        correctOptionLabels: [],
        correctTextAnswer: 'Photosynthesis',
        acceptedTextAnswers: ['Carbon Assimilation', 'Photo Synthesis'],
        numericAnswer: null,
        numericTolerance: 0,
        multiSelectPolicy: null,
        correctMarks: 2,
        negativeMarks: 0,
        isBonus: false,
        markingRubric: null,
      },
      inverseOptionPermutation: null,
      scanResponseId: null,
      studentResponseRaw: '  photo   synthesis ',
    });
    expect(qBlank.outcome).toBe('CORRECT');

    // Multi-select partial credit (correct A,B -> printed C,D; student marks printed C only -> 1/2 marks = 2)
    const qMulti = evaluateSingleQuestion({
      examQuestionId: 'eq-4',
      questionId: 'q-4',
      sectionId: 'sec-1',
      sectionCode: 'A',
      sectionTitle: 'Mixed',
      sectionRequiredQuestionCount: 5,
      baseQuestionNumber: 4,
      printedQuestionNumber: 4,
      paperSetCode: 'C',
      questionType: 'MULTI_SELECT',
      isOptional: true,
      marks: 4,
      negativeMarks: 1,
      examNegativeMarkingEnabled: true,
      examDefaultNegativeMarks: 1,
      defaultMultiSelectPolicy: 'PARTIAL_CREDIT',
      answerKeyEntry: {
        correctOptionLabels: ['A', 'B'],
        correctTextAnswer: null,
        acceptedTextAnswers: [],
        numericAnswer: null,
        numericTolerance: 0,
        multiSelectPolicy: 'PARTIAL_CREDIT',
        correctMarks: 4,
        negativeMarks: 1,
        isBonus: false,
        markingRubric: null,
      },
      inverseOptionPermutation: inv,
      scanResponseId: null,
      studentResponseRaw: 'C',
    });
    expect(qMulti.outcome).toBe('PARTIAL');
    expect(fromUnits(qMulti.marksAwardedUnits)).toBe(2);

    // Extra optional question (lower score, dropped when requiredQuestionCount=5 and pool exceeds 5)
    const qOptDropped = evaluateSingleQuestion({
      examQuestionId: 'eq-5',
      questionId: 'q-5',
      sectionId: 'sec-1',
      sectionCode: 'A',
      sectionTitle: 'Mixed',
      sectionRequiredQuestionCount: 5,
      baseQuestionNumber: 5,
      printedQuestionNumber: 5,
      paperSetCode: 'C',
      questionType: 'TRUE_FALSE',
      isOptional: true,
      marks: 2,
      negativeMarks: 1,
      examNegativeMarkingEnabled: true,
      examDefaultNegativeMarks: 1,
      defaultMultiSelectPolicy: 'EXACT_MATCH',
      answerKeyEntry: {
        correctOptionLabels: ['A'],
        correctTextAnswer: null,
        acceptedTextAnswers: [],
        numericAnswer: null,
        numericTolerance: 0,
        multiSelectPolicy: null,
        correctMarks: 2,
        negativeMarks: 1,
        isBonus: false,
        markingRubric: null,
      },
      inverseOptionPermutation: null,
      scanResponseId: null,
      studentResponseRaw: 'B',
    });

    // Subjective stays pending
    const qSubj = evaluateSingleQuestion({
      examQuestionId: 'eq-6',
      questionId: 'q-6',
      sectionId: 'sec-1',
      sectionCode: 'A',
      sectionTitle: 'Mixed',
      sectionRequiredQuestionCount: 5,
      baseQuestionNumber: 6,
      printedQuestionNumber: 6,
      paperSetCode: 'C',
      questionType: 'LONG_ANSWER',
      isOptional: false,
      marks: 5,
      negativeMarks: 0,
      examNegativeMarkingEnabled: false,
      examDefaultNegativeMarks: 0,
      defaultMultiSelectPolicy: 'EXACT_MATCH',
      answerKeyEntry: {
        correctOptionLabels: [],
        correctTextAnswer: null,
        acceptedTextAnswers: [],
        numericAnswer: null,
        numericTolerance: 0,
        multiSelectPolicy: null,
        correctMarks: 5,
        negativeMarks: 0,
        isBonus: false,
        markingRubric: '2 marks formula, 3 marks derivation',
      },
      inverseOptionPermutation: null,
      scanResponseId: null,
      studentResponseRaw: 'F = m * a derivation...',
    });
    expect(qSubj.outcome).toBe('PENDING_SUBJECTIVE');
    expect(qSubj.needsManualGrading).toBe(true);

    const agg = applyOptionalRulesAndAggregate(
      [qMcq, qNumIn, qBlank, qMulti, qOptDropped, qSubj],
      [{ id: 'sec-1', code: 'A', title: 'Mixed', requiredQuestionCount: 5 }],
      19,
      8
    );

    expect(agg.excludedOptionalCount).toBe(1);
    expect(agg.pendingSubjectiveCount).toBe(1);
    expect(agg.obtainedMarks).toBe(12); // 4 + 4 + 2 + 2 + 0 (excluded) + 0 (pending)
    expect(agg.isPassed).toBe(false); // pending subjective blocks PASS flag until graded

    const analytics = computeExamAnalytics(
      [
        {
          obtainedMarks: 12,
          maxMarks: 19,
          percentage: 63.16,
          isPassed: true,
          pendingSubjectiveCount: 0,
          sectionScores: agg.sectionScores,
        },
        {
          obtainedMarks: 4,
          maxMarks: 19,
          percentage: 21.05,
          isPassed: false,
          pendingSubjectiveCount: 0,
          sectionScores: agg.sectionScores,
        },
      ],
      [
        { examQuestionId: 'eq-1', baseQuestionNumber: 1, questionType: 'MCQ', outcome: 'CORRECT' },
        { examQuestionId: 'eq-1', baseQuestionNumber: 1, questionType: 'MCQ', outcome: 'INCORRECT' },
        { examQuestionId: 'eq-2', baseQuestionNumber: 2, questionType: 'NUMERICAL', outcome: 'INCORRECT' },
        { examQuestionId: 'eq-2', baseQuestionNumber: 2, questionType: 'NUMERICAL', outcome: 'INCORRECT' },
      ]
    );
    expect(analytics.averageMarks).toBe(8);
    expect(analytics.highestMarks).toBe(12);
    expect(analytics.lowestMarks).toBe(4);
    expect(analytics.passPercentage).toBe(50);
    expect(analytics.frequentlyIncorrectQuestions.length).toBe(2);
  });
});

