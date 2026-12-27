import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { EmailNotificationService } from '../notifications/email-notification.service.js';
import {
  assertExaminationsModuleEnabled,
  sanitizePagination,
} from './examination-access.util.js';
import {
  BUILTIN_OMR_TEMPLATES,
  computeDeterministicOmrCoordinates,
  resolveTemplateSpec,
  type OmrLayoutSpec,
  type OmrQuestionCoordinateEntry,
  type PaperSetMappingInput,
} from './omr-layout.util.js';
import {
  decryptOmrToken,
  extractRawOmrToken,
  formatOmrQrVerificationUrl,
  generateOpaqueOmrToken,
  hashOmrToken,
} from './omr-crypto.util.js';
import {
  compileHtmlToA4PdfBuffer,
  renderOmrDocumentHtml,
  type OmrRenderSheetInput,
} from './omr-html-pdf.util.js';

@Injectable()
export class OmrService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: EmailNotificationService
  ) {}

  private async ensureDefaultTemplates() {
    for (const tpl of BUILTIN_OMR_TEMPLATES) {
      await this.prisma.omrTemplate.upsert({
        where: { code: tpl.templateCode },
        update: {
          name: tpl.templateName,
          version: tpl.templateVersion,
          optionsPerQuestion: tpl.optionsPerQuestion,
          maxQuestionsPerPage: tpl.page1Grid.capacity,
          layoutSpec: tpl as any,
          isActive: true,
        },
        create: {
          tenantId: null,
          code: tpl.templateCode,
          name: tpl.templateName,
          version: tpl.templateVersion,
          pageSize: tpl.pageSize,
          orientation: tpl.orientation,
          optionsPerQuestion: tpl.optionsPerQuestion,
          maxQuestionsPerPage: tpl.page1Grid.capacity,
          layoutSpec: tpl as any,
          isActive: true,
        },
      });
    }
  }

  async listTemplates(tenantId: string) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    await this.ensureDefaultTemplates();

    const templates = await db.omrTemplate.findMany({
      where: {
        isActive: true,
        OR: [{ tenantId: null }, { tenantId }],
      },
      orderBy: { optionsPerQuestion: 'asc' },
    });

    return {
      success: true,
      templates,
    };
  }

  async getConfig(tenantId: string, examId?: string) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    await this.ensureDefaultTemplates();

    const [school, templates, exams] = await Promise.all([
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: {
          id: true,
          name: true,
          schoolCode: true,
          affiliationBoard: true,
          city: true,
          state: true,
          logoUrl: true,
        },
      }),
      db.omrTemplate.findMany({
        where: { isActive: true, OR: [{ tenantId: null }, { tenantId }] },
        orderBy: { optionsPerQuestion: 'asc' },
      }),
      db.exam.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          paperCode: true,
          status: true,
          examDate: true,
          classId: true,
          sectionId: true,
          academicSession: { select: { id: true, name: true } },
          class: { select: { id: true, name: true } },
          section: { select: { id: true, name: true } },
          subject: { select: { id: true, name: true, code: true } },
          paperSets: {
            orderBy: { setCode: 'asc' },
            select: { id: true, setCode: true, title: true },
          },
          _count: {
            select: {
              examQuestions: true,
              studentExams: true,
              omrSheets: { where: { status: 'ACTIVE' } },
            },
          },
        },
      }),
    ]);

    let selectedExamSummary: any = null;
    if (examId?.trim()) {
      const exam = await db.exam.findFirst({
        where: { id: examId.trim(), tenantId },
        include: {
          academicSession: { select: { id: true, name: true } },
          class: {
            select: {
              id: true,
              name: true,
              sections: { orderBy: { name: 'asc' }, select: { id: true, name: true } },
            },
          },
          section: { select: { id: true, name: true } },
          subject: { select: { id: true, name: true, code: true } },
          paperSets: {
            orderBy: { setCode: 'asc' },
            select: { id: true, setCode: true, title: true, questionMapping: true },
          },
          examQuestions: {
            orderBy: { questionNumber: 'asc' },
            select: {
              id: true,
              questionNumber: true,
              question: { select: { questionType: true } },
            },
          },
        },
      });

      if (!exam) {
        throw new NotFoundException(`Exam "${examId}" not found for this school.`);
      }

      const sectionIds = exam.sectionId
        ? [exam.sectionId]
        : (exam.class?.sections || []).map((s) => s.id);

      const [assignedCount, activeSheetCount, eligibleClassStudentsCount, jobs] =
        await Promise.all([
          db.studentExam.count({ where: { tenantId, examId: exam.id } }),
          db.omrSheet.count({
            where: { tenantId, examId: exam.id, status: 'ACTIVE' },
          }),
          sectionIds.length > 0
            ? db.student.count({
                where: {
                  tenantId,
                  sectionId: { in: sectionIds },
                  status: 'ACTIVE',
                  recordType: 'REGULAR',
                },
              })
            : 0,
          db.omrGenerationJob.findMany({
            where: { tenantId, examId: exam.id },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
        ]);

      selectedExamSummary = {
        ...exam,
        questionCount: exam.examQuestions.length,
        assignedCount,
        activeSheetCount,
        eligibleClassStudentsCount,
        jobs,
      };
    }

    return {
      success: true,
      school: school
        ? {
            id: school.id,
            name: school.name,
            schoolCode: school.schoolCode,
            board: school.affiliationBoard,
            city: school.city,
            state: school.state,
            logoUrl: school.logoUrl,
          }
        : null,
      templates,
      exams,
      selectedExam: selectedExamSummary,
    };
  }

  async createBatchGenerationJob(
    tenantId: string,
    actor: JwtPayload,
    body: {
      examId?: string;
      templateCode?: string;
      optionsPerQuestion?: number;
      questionCount?: number;
      sectionId?: string;
      studentExamIds?: string[];
      regenerateExisting?: boolean;
      synchronous?: boolean;
    }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const examId = (body?.examId || '').trim();
    if (!examId) {
      throw new BadRequestException('examId is required to generate OMR sheets.');
    }

    const exam = await db.exam.findFirst({
      where: { id: examId, tenantId },
      include: {
        examQuestions: {
          orderBy: { questionNumber: 'asc' },
          select: {
            id: true,
            questionId: true,
            questionNumber: true,
            question: { select: { questionType: true } },
          },
        },
        paperSets: {
          select: {
            id: true,
            setCode: true,
            title: true,
            questionMapping: true,
          },
        },
      },
    });

    if (!exam) {
      throw new NotFoundException(`Exam "${examId}" not found for this school.`);
    }
    if (exam.status !== 'PUBLISHED') {
      throw new ConflictException(
        `Exam "${exam.title}" must be PUBLISHED before generating official OMR sheets (current status: ${exam.status}).`
      );
    }

    const optionsPerQuestion: 4 | 5 =
      Number(body?.optionsPerQuestion) === 5 ||
      body?.templateCode === 'OMR-A4-V1-5OPT'
        ? 5
        : 4;
    const spec = resolveTemplateSpec(body?.templateCode, optionsPerQuestion);

    const requestedQCount = body?.questionCount
      ? Math.floor(Number(body.questionCount))
      : exam.examQuestions.length;
    if (!Number.isFinite(requestedQCount) || requestedQCount < 1 || requestedQCount > 204) {
      throw new BadRequestException(
        'questionCount must be between 1 and 204 (or exam must have at least 1 question).'
      );
    }

    // Resolve target StudentExam assignments strictly scoped by tenantId + examId
    const assignmentWhere: any = { tenantId, examId };
    if (Array.isArray(body?.studentExamIds) && body.studentExamIds.length > 0) {
      const cleanIds = Array.from(
        new Set(body.studentExamIds.map((id) => id.trim()).filter(Boolean))
      );
      const countMatched = await db.studentExam.count({
        where: { tenantId, examId, id: { in: cleanIds } },
      });
      if (countMatched !== cleanIds.length) {
        throw new NotFoundException(
          'One or more selected student exam assignments do not belong to this exam or school.'
        );
      }
      assignmentWhere.id = { in: cleanIds };
    } else if (body?.sectionId?.trim()) {
      assignmentWhere.student = { sectionId: body.sectionId.trim() };
    }

    const assignments = await db.studentExam.findMany({
      where: assignmentWhere,
      orderBy: [{ student: { rollNo: 'asc' } }, { student: { admissionNo: 'asc' } }],
      select: {
        id: true,
        studentId: true,
        paperSetId: true,
      },
    });

    if (assignments.length === 0) {
      throw new BadRequestException(
        'No assigned students found for this examination. Assign students before generating OMR sheets.'
      );
    }

    const job = await db.omrGenerationJob.create({
      data: {
        tenantId,
        examId,
        templateCode: spec.templateCode,
        templateVersion: spec.templateVersion,
        status: 'QUEUED',
        totalRequested: assignments.length,
        processedCount: 0,
        failedCount: 0,
        optionsSnapshot: {
          optionsPerQuestion: spec.optionsPerQuestion,
          questionCount: requestedQCount,
          regenerateExisting: Boolean(body?.regenerateExisting),
          studentExamIds: assignments.map((a) => a.id),
        },
        createdByUserId: actor.sub || null,
      },
    });

    await db.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'OMR_BATCH_JOB_QUEUED',
        resource: 'OmrGenerationJob',
        details: {
          jobId: job.id,
          examId,
          totalRequested: assignments.length,
          templateCode: spec.templateCode,
          questionCount: requestedQCount,
        },
      },
    });

    if (body?.synchronous) {
      await this.executeGenerationJob(
        job.id,
        tenantId,
        exam,
        assignments,
        spec,
        requestedQCount,
        Boolean(body?.regenerateExisting),
        actor
      );
      const completedJob = await db.omrGenerationJob.findUnique({
        where: { id: job.id },
      });
      return { success: true, job: completedJob };
    }

    setImmediate(() => {
      void this.executeGenerationJob(
        job.id,
        tenantId,
        exam,
        assignments,
        spec,
        requestedQCount,
        Boolean(body?.regenerateExisting),
        actor
      );
    });

    return { success: true, job };
  }

  private async executeGenerationJob(
    jobId: string,
    tenantId: string,
    exam: {
      id: string;
      examQuestions: Array<{
        id: string;
        questionId: string;
        questionNumber: number;
        question: { questionType: string };
      }>;
      paperSets: Array<{
        id: string;
        setCode: string;
        title: string;
        questionMapping: any;
      }>;
    },
    assignments: Array<{ id: string; studentId: string; paperSetId: string | null }>,
    spec: OmrLayoutSpec,
    questionCount: number,
    regenerateExisting: boolean,
    actor: JwtPayload
  ) {
    const db = await this.prisma.forTenant(tenantId);
    try {
      await db.omrGenerationJob.update({
        where: { id: jobId },
        data: { status: 'PROCESSING', startedAt: new Date() },
      });

      const paperSetMap = new Map(exam.paperSets.map((ps) => [ps.id, ps]));
      let processed = 0;
      let failed = 0;
      const errors: string[] = [];

      for (const assignment of assignments) {
        try {
          await this.generateSheetForAssignment({
            tenantId,
            exam,
            assignment,
            paperSet: assignment.paperSetId
              ? paperSetMap.get(assignment.paperSetId) || null
              : null,
            spec,
            questionCount,
            jobId,
            regenerateExisting,
            actor,
            revokedReason: 'BATCH_REGENERATED',
          });
          processed += 1;
        } catch (err: unknown) {
          failed += 1;
          errors.push(
            err instanceof Error ? err.message : 'Unknown sheet generation error'
          );
        }

        await db.omrGenerationJob.update({
          where: { id: jobId },
          data: {
            processedCount: processed,
            failedCount: failed,
          },
        });
      }

      const finalStatus =
        failed === 0
          ? 'COMPLETED'
          : processed > 0
          ? 'PARTIAL_FAILED'
          : 'FAILED';

      await db.omrGenerationJob.update({
        where: { id: jobId },
        data: {
          status: finalStatus,
          processedCount: processed,
          failedCount: failed,
          errorSummary: errors.length > 0 ? errors.slice(0, 5).join(' | ') : null,
          completedAt: new Date(),
        },
      });

      void this.notifications?.emit({
        eventKey: 'OMR_BATCH_GENERATED',
        tenantId,
        idempotencyKey: `OMR_BATCH_GEN:${jobId}:${finalStatus}`,
        title: `Bulk OMR Sheet Generation ${finalStatus} (${processed} Sheets)`,
        summary: `Consolidated OMR batch generation finished for exam ${exam.id}: ${processed} sheet(s) generated, ${failed} failed.`,
        actorUserId: actor.sub,
        actorEmail: actor.email,
        actorName: actor.name,
        audiences: ['SCHOOL_ADMIN'],
        details: [
          { label: 'Job ID', value: jobId },
          { label: 'Exam ID', value: exam.id },
          { label: 'Sheets Generated', value: String(processed) },
          { label: 'Failed Count', value: String(failed) },
          { label: 'Status', value: finalStatus },
        ],
        ctaLabel: 'Download OMR Sheets',
        ctaPath: '/examination/omr-sheets',
      });
    } catch (err: unknown) {
      await db.omrGenerationJob
        .update({
          where: { id: jobId },
          data: {
            status: 'FAILED',
            errorSummary: err instanceof Error ? err.message : 'Job worker crashed',
            completedAt: new Date(),
          },
        })
        .catch(() => undefined);
    }
  }

  private async generateSheetForAssignment(params: {
    tenantId: string;
    exam: {
      id: string;
      examQuestions: Array<{
        id: string;
        questionId: string;
        questionNumber: number;
        question: { questionType: string };
      }>;
    };
    assignment: { id: string; studentId: string; paperSetId: string | null };
    paperSet: {
      id: string;
      setCode: string;
      title: string;
      questionMapping: any;
    } | null;
    spec: OmrLayoutSpec;
    questionCount: number;
    jobId?: string | null;
    regenerateExisting: boolean;
    actor: JwtPayload;
    revokedReason: string;
  }) {
    const {
      tenantId,
      exam,
      assignment,
      paperSet,
      spec,
      questionCount,
      jobId,
      regenerateExisting,
      actor,
      revokedReason,
    } = params;

    const paperSetMapping = Array.isArray(paperSet?.questionMapping)
      ? (paperSet!.questionMapping as PaperSetMappingInput[])
      : null;

    const layout = computeDeterministicOmrCoordinates({
      spec,
      questionCount,
      examQuestions: exam.examQuestions,
      paperSetMapping,
    });

    const paperSetCode = paperSet?.setCode || 'MASTER';

    return this.prisma.$transaction(async (tx) => {
      const existingActive = await tx.omrSheet.findFirst({
        where: { studentExamId: assignment.id, status: 'ACTIVE' },
      });

      if (existingActive && !regenerateExisting) {
        return { sheet: existingActive, skippedDuplicate: true };
      }

      const maxAgg = await tx.omrSheet.aggregate({
        where: { studentExamId: assignment.id },
        _max: { generationNumber: true },
      });
      const nextGen = (maxAgg._max?.generationNumber ?? 0) + 1;

      if (existingActive) {
        await tx.omrSheet.update({
          where: { id: existingActive.id },
          data: {
            status: 'SUPERSEDED',
            isRevoked: true,
            revokedAt: new Date(),
            revokedByUserId: actor.sub || null,
            revokedReason,
          },
        });
      }

      const { tokenHash, tokenEncrypted, tokenHint } = generateOpaqueOmrToken();

      const created = await tx.omrSheet.create({
        data: {
          tenantId,
          examId: exam.id,
          studentExamId: assignment.id,
          studentId: assignment.studentId,
          paperSetId: paperSet?.id || null,
          jobId: jobId || null,
          paperSetCode,
          templateCode: spec.templateCode,
          templateVersion: spec.templateVersion,
          generationNumber: nextGen,
          questionCount,
          pageCount: layout.pageCount,
          optionsPerQuestion: spec.optionsPerQuestion,
          qrTokenHash: tokenHash,
          qrTokenEncrypted: tokenEncrypted,
          tokenHint,
          status: 'ACTIVE',
          layoutSnapshot: {
            spec,
            paperSetCode,
            questionCount,
            pageCount: layout.pageCount,
            questions: layout.questions,
          } as any,
          createdByUserId: actor.sub || null,
        },
        select: {
          id: true,
          tenantId: true,
          examId: true,
          studentExamId: true,
          studentId: true,
          paperSetId: true,
          paperSetCode: true,
          templateCode: true,
          templateVersion: true,
          generationNumber: true,
          questionCount: true,
          pageCount: true,
          optionsPerQuestion: true,
          tokenHint: true,
          status: true,
          isRevoked: true,
          createdAt: true,
        },
      });

      await tx.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub || null,
          action: existingActive ? 'OMR_SHEET_REGENERATED' : 'OMR_SHEET_GENERATED',
          resource: 'OmrSheet',
          details: {
            omrSheetId: created.id,
            examId: exam.id,
            studentExamId: assignment.id,
            paperSetCode,
            generationNumber: nextGen,
            previousSheetId: existingActive?.id || null,
          },
        },
      });

      return { sheet: created, skippedDuplicate: false };
    });
  }

  async getJobStatus(tenantId: string, jobId: string) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const job = await db.omrGenerationJob.findFirst({
      where: { id: jobId, tenantId },
    });
    if (!job) {
      throw new NotFoundException(`OMR generation job "${jobId}" not found for this school.`);
    }
    return { success: true, job };
  }

  async listSheets(
    tenantId: string,
    query: {
      examId?: string;
      sectionId?: string;
      paperSetId?: string;
      status?: string;
      search?: string;
      page?: string;
      limit?: string;
    }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const { page, limit, skip } = sanitizePagination(query?.page, query?.limit);

    const where: any = {
      tenantId,
      status: query?.status ? query.status.trim().toUpperCase() : 'ACTIVE',
    };
    if (query?.examId?.trim()) where.examId = query.examId.trim();
    if (query?.paperSetId?.trim()) where.paperSetId = query.paperSetId.trim();

    const studentFilter: any = {};
    if (query?.sectionId?.trim()) studentFilter.sectionId = query.sectionId.trim();
    if (query?.search?.trim()) {
      const term = query.search.trim();
      studentFilter.OR = [
        { firstName: { contains: term, mode: 'insensitive' } },
        { lastName: { contains: term, mode: 'insensitive' } },
        { rollNo: { contains: term, mode: 'insensitive' } },
        { admissionNo: { contains: term, mode: 'insensitive' } },
      ];
    }
    if (Object.keys(studentFilter).length > 0) {
      where.student = studentFilter;
    }

    const [total, sheets] = await Promise.all([
      db.omrSheet.count({ where }),
      db.omrSheet.findMany({
        where,
        orderBy: [
          { student: { rollNo: 'asc' } },
          { student: { admissionNo: 'asc' } },
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
        select: {
          // NEVER expose qrTokenEncrypted or qrTokenHash in listing APIs
          id: true,
          examId: true,
          studentExamId: true,
          studentId: true,
          paperSetId: true,
          jobId: true,
          paperSetCode: true,
          templateCode: true,
          templateVersion: true,
          generationNumber: true,
          questionCount: true,
          pageCount: true,
          optionsPerQuestion: true,
          tokenHint: true,
          status: true,
          isRevoked: true,
          revokedAt: true,
          revokedReason: true,
          createdAt: true,
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              rollNo: true,
              admissionNo: true,
              section: { select: { id: true, name: true } },
            },
          },
          studentExam: {
            select: {
              id: true,
              seatNumber: true,
              status: true,
            },
          },
          exam: {
            select: {
              id: true,
              title: true,
              paperCode: true,
            },
          },
        },
      }),
    ]);

    return {
      success: true,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      sheets,
    };
  }

  async getSheetDetail(tenantId: string, sheetId: string) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const sheet = await db.omrSheet.findFirst({
      where: { id: sheetId, tenantId },
      select: {
        // NEVER expose qrTokenEncrypted or qrTokenHash
        id: true,
        examId: true,
        studentExamId: true,
        studentId: true,
        paperSetId: true,
        jobId: true,
        paperSetCode: true,
        templateCode: true,
        templateVersion: true,
        generationNumber: true,
        questionCount: true,
        pageCount: true,
        optionsPerQuestion: true,
        tokenHint: true,
        status: true,
        isRevoked: true,
        revokedAt: true,
        revokedReason: true,
        layoutSnapshot: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            rollNo: true,
            admissionNo: true,
            section: { select: { id: true, name: true } },
          },
        },
        studentExam: { select: { id: true, seatNumber: true } },
        exam: {
          select: {
            id: true,
            title: true,
            paperCode: true,
            academicSession: { select: { name: true } },
            class: { select: { name: true } },
            subject: { select: { name: true, code: true } },
          },
        },
      },
    });

    if (!sheet) {
      throw new NotFoundException(`OMR sheet "${sheetId}" not found for this school.`);
    }

    return { success: true, sheet };
  }

  async getSheetRenderPayload(
    tenantId: string,
    sheetId: string,
    actor: JwtPayload,
    logDownload = false
  ): Promise<OmrRenderSheetInput> {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);

    const sheet = await db.omrSheet.findFirst({
      where: { id: sheetId, tenantId },
      include: {
        tenant: {
          select: {
            name: true,
            schoolCode: true,
            affiliationBoard: true,
            city: true,
            state: true,
            logoUrl: true,
          },
        },
        exam: {
          select: {
            title: true,
            paperCode: true,
            examDate: true,
            academicSession: { select: { name: true } },
            class: { select: { name: true } },
            subject: { select: { name: true, code: true } },
          },
        },
        student: {
          select: {
            firstName: true,
            lastName: true,
            rollNo: true,
            admissionNo: true,
            dateOfBirth: true,
            section: {
              select: {
                name: true,
                class: { select: { name: true } },
              },
            },
            guardians: {
              where: { isPrimary: true },
              take: 1,
              select: { phone: true },
            },
          },
        },
        studentExam: {
          select: { seatNumber: true },
        },
      },
    });

    if (!sheet) {
      throw new NotFoundException(`OMR sheet "${sheetId}" not found for this school.`);
    }
    if (sheet.isRevoked || sheet.status !== 'ACTIVE') {
      throw new ConflictException(
        `OMR sheet "${sheetId}" is ${sheet.status} and cannot be rendered for distribution.`
      );
    }

    const rawToken = decryptOmrToken(sheet.qrTokenEncrypted);
    const verificationUrl = formatOmrQrVerificationUrl(rawToken);
    const qrSvgMarkup = await QRCode.toString(verificationUrl, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
    });

    if (logDownload) {
      await db.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub || null,
          action: 'OMR_SHEET_PDF_DOWNLOADED',
          resource: 'OmrSheet',
          details: {
            omrSheetId: sheet.id,
            examId: sheet.examId,
            generationNumber: sheet.generationNumber,
          },
        },
      });
    }

    const snap = sheet.layoutSnapshot as any;
    const spec: OmrLayoutSpec =
      snap?.spec ||
      resolveTemplateSpec(sheet.templateCode, sheet.optionsPerQuestion);
    const questions: OmrQuestionCoordinateEntry[] = Array.isArray(snap?.questions)
      ? snap.questions
      : [];

    return {
      school: {
        name: sheet.tenant.name,
        schoolCode: sheet.tenant.schoolCode,
        board: sheet.tenant.affiliationBoard,
        city: sheet.tenant.city,
        state: sheet.tenant.state,
        logoUrl: sheet.tenant.logoUrl,
      },
      exam: {
        title: sheet.exam.title,
        paperCode: sheet.exam.paperCode,
        examDate: sheet.exam.examDate ? sheet.exam.examDate.toISOString() : null,
        academicSessionName: sheet.exam.academicSession?.name || '',
        className: sheet.exam.class?.name || '',
        subjectName: sheet.exam.subject?.name || '',
        subjectCode: sheet.exam.subject?.code || '',
      },
      student: {
        fullName: `${sheet.student.firstName} ${sheet.student.lastName}`.trim(),
        rollNo: sheet.student.rollNo,
        admissionNo: sheet.student.admissionNo,
        sectionName: sheet.student.section?.name || null,
        seatNumber: sheet.studentExam?.seatNumber || null,
        dateOfBirth: sheet.student.dateOfBirth
          ? sheet.student.dateOfBirth.toISOString()
          : null,
        mobileNumber: sheet.student.guardians?.[0]?.phone || null,
        className: sheet.student.section?.class?.name || null,
      },
      sheet: {
        id: sheet.id,
        paperSetCode: sheet.paperSetCode,
        templateCode: sheet.templateCode,
        templateVersion: sheet.templateVersion,
        generationNumber: sheet.generationNumber,
        questionCount: sheet.questionCount,
        pageCount: sheet.pageCount,
        optionsPerQuestion: (sheet.optionsPerQuestion === 5 ? 5 : 4) as 4 | 5,
        tokenHint: sheet.tokenHint,
        spec,
        questions,
      },
      qrSvgMarkup,
    };
  }

  async renderSheetPdfBuffer(
    tenantId: string,
    sheetId: string,
    actor: JwtPayload
  ): Promise<{ filename: string; buffer: Buffer }> {
    const renderInput = await this.getSheetRenderPayload(
      tenantId,
      sheetId,
      actor,
      true
    );
    const html = renderOmrDocumentHtml(
      [renderInput],
      `OMR-${renderInput.student.rollNo || renderInput.student.admissionNo}`
    );
    const buffer = await compileHtmlToA4PdfBuffer(html);
    const safeName = `${renderInput.student.rollNo || renderInput.student.admissionNo}-${
      renderInput.student.fullName
    }-Set-${renderInput.sheet.paperSetCode}`
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .toLowerCase();
    return { filename: `${safeName}.pdf`, buffer };
  }

  async regenerateSheet(
    tenantId: string,
    sheetId: string,
    actor: JwtPayload,
    reason?: string
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const existing = await db.omrSheet.findFirst({
      where: { id: sheetId, tenantId },
      include: {
        studentExam: true,
        exam: {
          include: {
            examQuestions: {
              orderBy: { questionNumber: 'asc' },
              select: {
                id: true,
                questionId: true,
                questionNumber: true,
                question: { select: { questionType: true } },
              },
            },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException(`OMR sheet "${sheetId}" not found for this school.`);
    }
    if (existing.exam.status !== 'PUBLISHED') {
      throw new ConflictException(
        `Cannot regenerate OMR sheet because exam status is ${existing.exam.status}.`
      );
    }

    const paperSet = existing.studentExam.paperSetId
      ? await db.paperSet.findFirst({
          where: { id: existing.studentExam.paperSetId, tenantId },
          select: { id: true, setCode: true, title: true, questionMapping: true },
        })
      : null;

    const spec = resolveTemplateSpec(existing.templateCode, existing.optionsPerQuestion);
    const result = await this.generateSheetForAssignment({
      tenantId,
      exam: existing.exam,
      assignment: {
        id: existing.studentExam.id,
        studentId: existing.studentExam.studentId,
        paperSetId: existing.studentExam.paperSetId,
      },
      paperSet,
      spec,
      questionCount: existing.questionCount,
      jobId: null,
      regenerateExisting: true,
      actor,
      revokedReason: reason?.trim() || 'MANUAL_REGENERATE',
    });

    return {
      success: true,
      sheet: result.sheet,
    };
  }

  async revokeSheet(
    tenantId: string,
    sheetId: string,
    actor: JwtPayload,
    reason?: string
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const existing = await db.omrSheet.findFirst({
      where: { id: sheetId, tenantId },
    });
    if (!existing) {
      throw new NotFoundException(`OMR sheet "${sheetId}" not found for this school.`);
    }

    const revoked = await db.$transaction(async (tx) => {
      const updated = await tx.omrSheet.update({
        where: { id: sheetId },
        data: {
          status: 'REVOKED',
          isRevoked: true,
          revokedAt: new Date(),
          revokedByUserId: actor.sub || null,
          revokedReason: reason?.trim() || 'MANUAL_REVOKE',
        },
        select: {
          id: true,
          status: true,
          isRevoked: true,
          revokedAt: true,
          revokedReason: true,
        },
      });
      await tx.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub || null,
          action: 'OMR_SHEET_REVOKED',
          resource: 'OmrSheet',
          details: { omrSheetId: sheetId, reason: updated.revokedReason },
        },
      });
      return updated;
    });

    return { success: true, sheet: revoked };
  }

  async verifyQrToken(tenantId: string, qrInput: string, actor: JwtPayload) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const rawToken = extractRawOmrToken(qrInput);
    if (!rawToken) {
      throw new BadRequestException('QR token payload is required.');
    }

    const tokenHash = hashOmrToken(rawToken);
    const sheet = await db.omrSheet.findFirst({
      where: { qrTokenHash: tokenHash, tenantId },
      select: {
        id: true,
        examId: true,
        studentExamId: true,
        paperSetId: true,
        paperSetCode: true,
        templateCode: true,
        templateVersion: true,
        generationNumber: true,
        questionCount: true,
        pageCount: true,
        status: true,
        isRevoked: true,
        revokedReason: true,
      },
    });

    if (!sheet) {
      return {
        success: true,
        valid: false,
        reason: 'TOKEN_NOT_FOUND_OR_CROSS_TENANT',
      };
    }

    if (sheet.isRevoked || sheet.status !== 'ACTIVE') {
      return {
        success: true,
        valid: false,
        reason: `SHEET_${sheet.status}`,
        revokedReason: sheet.revokedReason || null,
      };
    }

    await db.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'OMR_TOKEN_VERIFIED',
        resource: 'OmrSheet',
        details: { omrSheetId: sheet.id, studentExamId: sheet.studentExamId },
      },
    });

    return {
      success: true,
      valid: true,
      sheet,
    };
  }
}

