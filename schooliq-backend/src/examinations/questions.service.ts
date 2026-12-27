import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { QuestionDifficulty, QuestionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  assertExaminationsModuleEnabled,
  assertPositiveNumber,
  sanitizePagination,
} from './examination-access.util.js';

const VALID_QUESTION_TYPES: QuestionType[] = [
  'MCQ',
  'MULTI_SELECT',
  'SHORT_ANSWER',
  'LONG_ANSWER',
  'NUMERICAL',
  'TRUE_FALSE',
  'FILL_BLANK',
];

const VALID_DIFFICULTIES: QuestionDifficulty[] = ['EASY', 'MEDIUM', 'HARD'];

export interface OptionInput {
  label?: string;
  optionText?: string;
  latexSource?: string;
  imageUrl?: string;
  isCorrect?: boolean;
}

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeQuestionType(raw?: string): QuestionType {
    const val = (raw || 'MCQ').trim().toUpperCase() as QuestionType;
    if (!VALID_QUESTION_TYPES.includes(val)) {
      throw new BadRequestException(
        `Invalid questionType "${raw}". Allowed: ${VALID_QUESTION_TYPES.join(', ')}`
      );
    }
    return val;
  }

  private normalizeDifficulty(raw?: string): QuestionDifficulty {
    const val = (raw || 'MEDIUM').trim().toUpperCase() as QuestionDifficulty;
    if (!VALID_DIFFICULTIES.includes(val)) {
      throw new BadRequestException(
        `Invalid difficulty "${raw}". Allowed: ${VALID_DIFFICULTIES.join(', ')}`
      );
    }
    return val;
  }

  private validateAndNormalizeOptions(
    questionType: QuestionType,
    rawOptions: OptionInput[] | undefined
  ) {
    const options = Array.isArray(rawOptions) ? rawOptions : [];
    const objectiveWithOptions =
      questionType === 'MCQ' ||
      questionType === 'MULTI_SELECT' ||
      questionType === 'TRUE_FALSE';

    if (objectiveWithOptions && options.length < 2) {
      throw new BadRequestException(
        `Question type ${questionType} requires at least 2 options.`
      );
    }

    const seenLabels = new Set<string>();
    const normalized = options.map((opt, idx) => {
      const fallbackLabel = String.fromCharCode(65 + idx);
      const label = (opt?.label || fallbackLabel).trim().toUpperCase();
      const optionText = (opt?.optionText || '').trim();
      if (!optionText) {
        throw new BadRequestException(`Option ${label} text cannot be empty.`);
      }
      if (seenLabels.has(label)) {
        throw new BadRequestException(`Duplicate option label "${label}" is not allowed.`);
      }
      seenLabels.add(label);
      return {
        label,
        optionText,
        latexSource: opt?.latexSource?.trim() || null,
        imageUrl: opt?.imageUrl?.trim() || null,
        orderIndex: idx + 1,
        isCorrect: Boolean(opt?.isCorrect),
      };
    });

    if (objectiveWithOptions) {
      const correctCount = normalized.filter((o) => o.isCorrect).length;
      if (correctCount === 0) {
        throw new BadRequestException(
          `Objective question (${questionType}) must mark at least one correct option.`
        );
      }
      if ((questionType === 'MCQ' || questionType === 'TRUE_FALSE') && correctCount > 1) {
        throw new BadRequestException(
          `Single-choice ${questionType} can only have one correct option.`
        );
      }
    }

    return normalized;
  }

  async list(
    tenantId: string,
    query: {
      page?: string;
      limit?: string;
      subjectId?: string;
      classId?: string;
      questionType?: string;
      difficulty?: string;
      search?: string;
      includeInactive?: string;
    }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const { page, limit, skip } = sanitizePagination(query?.page, query?.limit);
    const where: any = { tenantId };
    if (query?.includeInactive !== 'true') {
      where.isActive = true;
    }
    if (query?.subjectId?.trim()) where.subjectId = query.subjectId.trim();
    if (query?.classId?.trim()) where.classId = query.classId.trim();
    if (query?.questionType?.trim()) {
      where.questionType = this.normalizeQuestionType(query.questionType);
    }
    if (query?.difficulty?.trim()) {
      where.difficulty = this.normalizeDifficulty(query.difficulty);
    }
    if (query?.search?.trim()) {
      where.prompt = { contains: query.search.trim(), mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      db.question.count({ where }),
      db.question.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: limit,
        include: {
          subject: { select: { id: true, name: true, code: true } },
          class: { select: { id: true, name: true } },
          options: { orderBy: { orderIndex: 'asc' } },
        },
      }),
    ]);

    return {
      success: true,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      questions: items,
    };
  }

  async findById(tenantId: string, id: string) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const question = await db.question.findFirst({
      where: { id, tenantId },
      include: {
        subject: { select: { id: true, name: true, code: true } },
        class: { select: { id: true, name: true } },
        options: { orderBy: { orderIndex: 'asc' } },
        revisions: {
          orderBy: { version: 'desc' },
          select: { id: true, version: true, createdAt: true, isActive: true },
        },
      },
    });
    if (!question) {
      throw new NotFoundException(`Question "${id}" not found for this school.`);
    }
    return { success: true, question };
  }

  async create(tenantId: string, actor: JwtPayload, body: any) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const prompt = (body?.prompt || '').trim();
    const subjectId = (body?.subjectId || '').trim();
    if (!prompt) throw new BadRequestException('Question prompt is required.');
    if (!subjectId) throw new BadRequestException('subjectId is required.');

    const questionType = this.normalizeQuestionType(body?.questionType);
    const difficulty = this.normalizeDifficulty(body?.difficulty);
    const marks = assertPositiveNumber(body?.marks ?? 1, 'marks');
    const negativeMarks = assertPositiveNumber(body?.negativeMarks ?? 0, 'negativeMarks', true);
    const normalizedOptions = this.validateAndNormalizeOptions(questionType, body?.options);

    const subject = await db.subject.findFirst({
      where: { id: subjectId, tenantId },
      select: { id: true },
    });
    if (!subject) {
      throw new NotFoundException(`Subject "${subjectId}" not found for this school.`);
    }

    const classId = (body?.classId || '').trim() || null;
    if (classId) {
      const cls = await db.class.findFirst({
        where: { id: classId, tenantId },
        select: { id: true },
      });
      if (!cls) {
        throw new NotFoundException(`Class "${classId}" not found for this school.`);
      }
    }

    const tags = Array.isArray(body?.tags)
      ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
      : [];

    const created = await db.$transaction(async (tx) => {
      const q = await tx.question.create({
        data: {
          tenantId,
          subjectId,
          classId,
          questionType,
          prompt,
          latexSource: body?.latexSource?.trim() || null,
          diagramUrl: body?.diagramUrl?.trim() || null,
          difficulty,
          marks,
          negativeMarks,
          explanation: body?.explanation?.trim() || null,
          markingRubric: body?.markingRubric?.trim() || null,
          numericTolerance:
            body?.numericTolerance !== undefined && body?.numericTolerance !== null
              ? Number(body.numericTolerance)
              : null,
          acceptedTextAnswers: Array.isArray(body?.acceptedTextAnswers)
            ? body.acceptedTextAnswers.map((t: unknown) => String(t).trim()).filter(Boolean)
            : [],
          tags,
          version: 1,
          createdByUserId: actor.sub || null,
          options: {
            create: normalizedOptions.map((opt) => ({
              tenantId,
              label: opt.label,
              optionText: opt.optionText,
              latexSource: opt.latexSource,
              imageUrl: opt.imageUrl,
              orderIndex: opt.orderIndex,
              isCorrect: opt.isCorrect,
            })),
          },
        },
        include: {
          options: { orderBy: { orderIndex: 'asc' } },
          subject: { select: { id: true, name: true, code: true } },
        },
      });

      await tx.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub || null,
          action: 'QUESTION_CREATED',
          resource: 'Question',
          details: {
            questionId: q.id,
            subjectId,
            questionType,
            version: 1,
          },
        },
      });

      return q;
    });

    return { success: true, question: created };
  }

  /**
   * Immutable question versioning: creates version N+1 linked to root parentQuestionId,
   * preserving existing ExamQuestion references on prior published exams.
   */
  async createNewVersion(
    tenantId: string,
    questionId: string,
    actor: JwtPayload,
    body: any
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const current = await db.question.findFirst({
      where: { id: questionId, tenantId },
      include: { options: { orderBy: { orderIndex: 'asc' } } },
    });
    if (!current) {
      throw new NotFoundException(`Question "${questionId}" not found for this school.`);
    }

    const rootParentId = current.parentQuestionId || current.id;
    const latestSibling = await db.question.findFirst({
      where: {
        tenantId,
        OR: [{ id: rootParentId }, { parentQuestionId: rootParentId }],
      },
      orderBy: { version: 'desc' },
      select: { version: true },
    });
    const nextVersion = (latestSibling?.version ?? current.version) + 1;

    const nextType = body?.questionType
      ? this.normalizeQuestionType(body.questionType)
      : current.questionType;
    const nextDifficulty = body?.difficulty
      ? this.normalizeDifficulty(body.difficulty)
      : current.difficulty;
    const nextPrompt =
      body?.prompt !== undefined ? String(body.prompt).trim() : current.prompt;
    if (!nextPrompt) {
      throw new BadRequestException('Question prompt cannot be empty.');
    }
    const nextMarks =
      body?.marks !== undefined
        ? assertPositiveNumber(body.marks, 'marks')
        : Number(current.marks);
    const nextNegMarks =
      body?.negativeMarks !== undefined
        ? assertPositiveNumber(body.negativeMarks, 'negativeMarks', true)
        : Number(current.negativeMarks);

    const optionsSource: OptionInput[] =
      body?.options !== undefined
        ? body.options
        : current.options.map((o) => ({
            label: o.label,
            optionText: o.optionText,
            latexSource: o.latexSource || undefined,
            imageUrl: o.imageUrl || undefined,
            isCorrect: o.isCorrect,
          }));
    const normalizedOptions = this.validateAndNormalizeOptions(nextType, optionsSource);

    const nextQuestion = await db.$transaction(async (tx) => {
      await tx.question.update({
        where: { id: current.id },
        data: { isActive: false },
      });

      const created = await tx.question.create({
        data: {
          tenantId,
          subjectId: current.subjectId,
          classId: body?.classId !== undefined ? body.classId || null : current.classId,
          questionType: nextType,
          prompt: nextPrompt,
          latexSource:
            body?.latexSource !== undefined
              ? body.latexSource?.trim() || null
              : current.latexSource,
          diagramUrl:
            body?.diagramUrl !== undefined
              ? body.diagramUrl?.trim() || null
              : current.diagramUrl,
          difficulty: nextDifficulty,
          marks: nextMarks,
          negativeMarks: nextNegMarks,
          explanation:
            body?.explanation !== undefined
              ? body.explanation?.trim() || null
              : current.explanation,
          tags: Array.isArray(body?.tags) ? body.tags : current.tags,
          version: nextVersion,
          parentQuestionId: rootParentId,
          isActive: true,
          createdByUserId: actor.sub || null,
          options: {
            create: normalizedOptions.map((opt) => ({
              tenantId,
              label: opt.label,
              optionText: opt.optionText,
              latexSource: opt.latexSource,
              imageUrl: opt.imageUrl,
              orderIndex: opt.orderIndex,
              isCorrect: opt.isCorrect,
            })),
          },
        },
        include: {
          options: { orderBy: { orderIndex: 'asc' } },
        },
      });

      await tx.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub || null,
          action: 'QUESTION_VERSION_CREATED',
          resource: 'Question',
          details: {
            previousQuestionId: current.id,
            newQuestionId: created.id,
            rootParentId,
            version: nextVersion,
          },
        },
      });

      return created;
    });

    return { success: true, question: nextQuestion };
  }
}

