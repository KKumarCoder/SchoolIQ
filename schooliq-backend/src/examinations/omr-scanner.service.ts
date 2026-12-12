import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { spawn } from 'node:child_process';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { EmailNotificationService } from '../notifications/email-notification.service.js';
import {
  assertExaminationsModuleEnabled,
  sanitizePagination,
} from './examination-access.util.js';
import { extractRawOmrToken, hashOmrToken } from './omr-crypto.util.js';
import { compileResultCardPdfBuffer } from './result-card-pdf.util.js';

export interface UploadedScanFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface OmrCalibrationPayload {
  filledThreshold: number;
  emptyThreshold: number;
  ambiguousMinThreshold: number;
  minMarkerConfidence: number;
  minQrConfidence: number;
  renderDpi: number;
}

const DEFAULT_CALIBRATION: OmrCalibrationPayload = {
  filledThreshold: 0.42,
  emptyThreshold: 0.20,
  ambiguousMinThreshold: 0.22,
  minMarkerConfidence: 0.55,
  minQrConfidence: 0.5,
  renderDpi: 220,
};

const MAX_SCAN_SIZE_BYTES = 25 * 1024 * 1024;
const ALLOWED_VALID_OPTIONS = new Set(['A', 'B', 'C', 'D', 'E', 'BLANK', '']);

@Injectable()
export class OmrScannerService {
  private readonly storageRoot = path.resolve(process.cwd(), 'storage', 'omr-scans');

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: EmailNotificationService
  ) {}

  private getWorkerSecret(): string {
    return (
      process.env.OMR_WORKER_SECRET ||
      process.env.JWT_SECRET ||
      'schooliq-omr-worker-dev-secret-change-in-prod'
    );
  }

  private getBackendLoopbackUrl(): string {
    const port = process.env.PORT || '4000';
    return (process.env.OMR_BACKEND_CALLBACK_URL || `http://127.0.0.1:${port}`).replace(
      /\/+$/,
      ''
    );
  }

  private resolvePythonExecutable(): string {
    if (process.env.OMR_PYTHON_PATH && fs.existsSync(process.env.OMR_PYTHON_PATH)) {
      return process.env.OMR_PYTHON_PATH;
    }
    const workspaceWorkerVenvWin = path.resolve(
      process.cwd(),
      '..',
      'schooliq-omr-worker',
      '.venv',
      'Scripts',
      'python.exe'
    );
    if (fs.existsSync(workspaceWorkerVenvWin)) return workspaceWorkerVenvWin;

    const workspaceWorkerVenvLinux = path.resolve(
      process.cwd(),
      '..',
      'schooliq-omr-worker',
      '.venv',
      'bin',
      'python'
    );
    if (fs.existsSync(workspaceWorkerVenvLinux)) return workspaceWorkerVenvLinux;

    return process.platform === 'win32' ? 'python' : 'python3';
  }

  private resolveWorkerScriptPath(): string {
    if (process.env.OMR_WORKER_SCRIPT && fs.existsSync(process.env.OMR_WORKER_SCRIPT)) {
      return process.env.OMR_WORKER_SCRIPT;
    }
    return path.resolve(process.cwd(), '..', 'schooliq-omr-worker', 'worker_main.py');
  }

  private runPythonWorkerWithStdioRpc(
    pythonBin: string,
    workerScript: string,
    manifestPath: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const child = spawn(
        pythonBin,
        [workerScript, '--manifest', manifestPath, '--stdio-rpc'],
        {
          cwd: path.dirname(workerScript),
          stdio: ['pipe', 'pipe', 'pipe'],
        }
      );

      let stdoutBuf = '';
      let stderrBuf = '';
      let settled = false;

      const timeoutHandle = setTimeout(() => {
        if (!settled) {
          settled = true;
          child.kill();
          reject(new Error('Python OMR worker timed out after 180s.'));
        }
      }, 180000);

      child.stdout.on('data', (chunk: Buffer) => {
        stdoutBuf += chunk.toString('utf8');
        let nlIdx = stdoutBuf.indexOf('\n');
        while (nlIdx !== -1) {
          const line = stdoutBuf.slice(0, nlIdx).trim();
          stdoutBuf = stdoutBuf.slice(nlIdx + 1);
          nlIdx = stdoutBuf.indexOf('\n');
          if (!line) continue;

          let parsed: any = null;
          try {
            parsed = JSON.parse(line);
          } catch {
            continue;
          }

          if (parsed?.type === 'RESOLVE_QR') {
            void this.resolveQrForWorker(parsed.signature, parsed)
              .then((resPayload) => {
                if (!child.killed && child.stdin.writable) {
                  child.stdin.write(JSON.stringify(resPayload) + '\n');
                }
              })
              .catch((err: unknown) => {
                if (!child.killed && child.stdin.writable) {
                  child.stdin.write(
                    JSON.stringify({
                      valid: false,
                      reason: err instanceof Error ? err.message : 'RESOLVE_ERROR',
                    }) + '\n'
                  );
                }
              });
          }
        }
      });

      child.stderr.on('data', (chunk: Buffer) => {
        stderrBuf += chunk.toString('utf8');
      });

      child.on('error', (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeoutHandle);
          reject(err);
        }
      });

      child.on('close', (code) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeoutHandle);
          if (code === 0) {
            resolve();
          } else {
            reject(
              new Error(
                `Python OMR worker exited with code ${code}: ${stderrBuf.slice(0, 400)}`
              )
            );
          }
        }
      });
    });
  }

  private sanitizeCalibration(raw?: any): OmrCalibrationPayload {
    const clamp = (val: unknown, fallback: number, min: number, max: number) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    };
    return {
      filledThreshold: clamp(raw?.filledThreshold, DEFAULT_CALIBRATION.filledThreshold, 0.25, 0.85),
      emptyThreshold: clamp(raw?.emptyThreshold, DEFAULT_CALIBRATION.emptyThreshold, 0.05, 0.4),
      ambiguousMinThreshold: clamp(
        raw?.ambiguousMinThreshold,
        DEFAULT_CALIBRATION.ambiguousMinThreshold,
        0.08,
        0.45
      ),
      minMarkerConfidence: clamp(
        raw?.minMarkerConfidence,
        DEFAULT_CALIBRATION.minMarkerConfidence,
        0.3,
        0.95
      ),
      minQrConfidence: clamp(raw?.minQrConfidence, DEFAULT_CALIBRATION.minQrConfidence, 0.3, 0.95),
      renderDpi: Math.round(clamp(raw?.renderDpi, DEFAULT_CALIBRATION.renderDpi, 150, 350)),
    };
  }

  private validateUploadedBuffer(file?: UploadedScanFile): {
    canonicalMime: 'application/pdf' | 'image/jpeg' | 'image/png';
    ext: string;
    sha256: string;
  } {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('A non-empty PDF, JPG, or PNG scan file is required.');
    }
    if (file.buffer.length > MAX_SCAN_SIZE_BYTES) {
      throw new BadRequestException('Uploaded scan exceeds 25 MB maximum size.');
    }

    const buf = file.buffer;
    const isPdf = buf.subarray(0, 5).toString('utf8') === '%PDF-';
    const isJpg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isPng =
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47;

    if (!isPdf && !isJpg && !isPng) {
      throw new BadRequestException(
        `Unsupported or malformed file "${file.originalname}". Only valid PDF, JPG, and PNG scans are accepted.`
      );
    }

    const canonicalMime = isPdf ? 'application/pdf' : isJpg ? 'image/jpeg' : 'image/png';
    const ext = isPdf ? '.pdf' : isJpg ? '.jpg' : '.png';
    const sha256 = createHash('sha256').update(buf).digest('hex');
    return { canonicalMime, ext, sha256 };
  }

  async ingestScanUpload(
    tenantId: string,
    actor: JwtPayload,
    file: UploadedScanFile | undefined,
    body: {
      examId?: string;
      allowDuplicate?: string | boolean;
      synchronous?: string | boolean;
      calibrationConfig?: string | Record<string, unknown>;
    }
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const examId = (body?.examId || '').trim();
    if (!examId) {
      throw new BadRequestException('examId is required when uploading OMR scans.');
    }

    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, tenantId },
      select: { id: true, title: true, status: true },
    });
    if (!exam) {
      throw new NotFoundException(`Exam "${examId}" not found for this school.`);
    }

    const { canonicalMime, ext, sha256 } = this.validateUploadedBuffer(file);
    const allowDuplicate =
      body?.allowDuplicate === true || body?.allowDuplicate === 'true';

    if (!allowDuplicate) {
      const existingDup = await this.prisma.omrScanJob.findFirst({
        where: {
          tenantId,
          examId,
          fileSha256: sha256,
          status: { notIn: ['FAILED'] },
        },
        select: { id: true, createdAt: true, originalFileName: true },
      });
      if (existingDup) {
        throw new ConflictException(
          `Duplicate scan detected: "${existingDup.originalFileName}" was already uploaded (Job ID: ${existingDup.id}).`
        );
      }
    }

    let parsedCalib: any = body?.calibrationConfig;
    if (typeof parsedCalib === 'string' && parsedCalib.trim()) {
      try {
        parsedCalib = JSON.parse(parsedCalib);
      } catch {
        throw new BadRequestException('Invalid JSON in calibrationConfig.');
      }
    }
    const calibration = this.sanitizeCalibration(parsedCalib);

    const scanJob = await this.prisma.omrScanJob.create({
      data: {
        tenantId,
        examId,
        uploadedByUserId: actor.sub || null,
        originalFileName: path.basename(file!.originalname || `scan${ext}`).slice(0, 180),
        mimeType: canonicalMime,
        fileSizeBytes: file!.buffer.length,
        fileSha256: sha256,
        originalStoragePath: 'pending',
        status: 'QUEUED',
        calibrationConfig: calibration as any,
      },
    });

    const jobDir = path.join(this.storageRoot, tenantId, examId, scanJob.id);
    await fsp.mkdir(jobDir, { recursive: true });
    const scanFilePath = path.join(jobDir, `original${ext}`);
    await fsp.writeFile(scanFilePath, file!.buffer);

    const updatedJob = await this.prisma.omrScanJob.update({
      where: { id: scanJob.id },
      data: { originalStoragePath: scanFilePath },
    });

    await this.prisma.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'OMR_SCAN_UPLOADED',
        resource: 'OmrScanJob',
        details: {
          scanJobId: scanJob.id,
          examId,
          fileName: updatedJob.originalFileName,
          mimeType: canonicalMime,
          fileSizeBytes: updatedJob.fileSizeBytes,
          fileSha256: sha256,
        },
      },
    });

    const runSync = body?.synchronous === true || body?.synchronous === 'true';
    if (runSync) {
      await this.executeWorkerForScanJob(scanJob.id);
      const finished = await this.prisma.omrScanJob.findUnique({
        where: { id: scanJob.id },
      });
      return { success: true, scanJob: finished };
    }

    setImmediate(() => {
      void this.executeWorkerForScanJob(scanJob.id);
    });

    return { success: true, scanJob: updatedJob };
  }

  /**
   * Executes the isolated Python OpenCV worker and persists immutable detections + page previews.
   */
  async executeWorkerForScanJob(scanJobId: string) {
    const job = await this.prisma.omrScanJob.findUnique({ where: { id: scanJobId } });
    if (!job) return;

    const jobDir = path.dirname(job.originalStoragePath);
    const pagesOutDir = path.join(jobDir, 'pages');
    const manifestPath = path.join(jobDir, 'worker_manifest.json');
    const resultJsonPath = path.join(jobDir, 'worker_result.json');

    await fsp.mkdir(pagesOutDir, { recursive: true });

    await this.prisma.omrScanJob.update({
      where: { id: job.id },
      data: {
        status: 'PROCESSING',
        startedAt: new Date(),
        errorSummary: null,
      },
    });

    try {
      const manifest = {
        jobId: job.id,
        tenantId: job.tenantId,
        examId: job.examId,
        scanFilePath: job.originalStoragePath,
        mimeType: job.mimeType,
        outputDir: pagesOutDir,
        resultJsonPath,
        backendUrl: this.getBackendLoopbackUrl(),
        workerSecret: this.getWorkerSecret(),
        calibrationConfig: job.calibrationConfig,
      };
      await fsp.writeFile(manifestPath, JSON.stringify(manifest), 'utf8');

      const pythonBin = this.resolvePythonExecutable();
      const workerScript = this.resolveWorkerScriptPath();

      await this.runPythonWorkerWithStdioRpc(pythonBin, workerScript, manifestPath);

      const workerOutput = JSON.parse(await fsp.readFile(resultJsonPath, 'utf8'));
      const pages: any[] = Array.isArray(workerOutput?.pages) ? workerOutput.pages : [];

      let processedCount = 0;
      let flaggedCount = 0;
      let failedCount = 0;

      await this.prisma.$transaction(async (tx) => {
        // Clear existing pages if reprocessing
        await tx.omrScanPage.deleteMany({ where: { scanJobId: job.id } });

        for (const p of pages) {
          const isFailed =
            p.status === 'QR_INVALID' ||
            p.status === 'MARKER_FAILED' ||
            p.status === 'REJECTED';
          const uncertainCount = Number(p.diagnostics?.uncertainCount || 0);

          if (isFailed) {
            failedCount += 1;
          } else {
            processedCount += 1;
            if (uncertainCount > 0) flaggedCount += 1;
          }

          const createdPage = await tx.omrScanPage.create({
            data: {
              tenantId: job.tenantId,
              scanJobId: job.id,
              examId: job.examId,
              omrSheetId: p.omrSheetId || null,
              studentExamId: p.studentExamId || null,
              studentId: p.studentId || null,
              pageIndex: Number(p.pageIndex),
              detectedOmrPage: p.detectedOmrPage ? Number(p.detectedOmrPage) : null,
              paperSetCode: p.paperSetCode || null,
              status: p.status,
              rawPageImagePath: p.rawPageImagePath || null,
              alignedPageImagePath: p.alignedPageImagePath || null,
              qrDetected: Boolean(p.qrDetected),
              qrConfidence:
                p.qrConfidence !== undefined ? Number(p.qrConfidence) : null,
              qrStatus: p.qrStatus || null,
              alignmentConfidence:
                p.alignmentConfidence !== undefined
                  ? Number(p.alignmentConfidence)
                  : null,
              markerDetails: p.markerDetails || null,
              diagnostics: p.diagnostics || null,
            },
          });

          const responses: any[] = Array.isArray(p.responses) ? p.responses : [];
          if (responses.length > 0) {
            await tx.omrScanResponse.createMany({
              data: responses.map((r) => ({
                tenantId: job.tenantId,
                scanJobId: job.id,
                scanPageId: createdPage.id,
                examId: job.examId,
                omrSheetId: p.omrSheetId || null,
                studentExamId: p.studentExamId || null,
                printedQuestionNumber: Number(r.printed_question_number),
                baseQuestionNumber:
                  r.base_question_number !== null && r.base_question_number !== undefined
                    ? Number(r.base_question_number)
                    : null,
                examQuestionId: r.exam_question_id || null,
                detectedOption: r.detected_option ?? null,
                detectionStatus: r.detection_status,
                confidenceScore: Number(r.confidence_score),
                fillRatios: r.fill_ratios || {},
                omrPageNumber: Number(r.omr_page_number || 1),
                coordinateRef: r.coordinate_ref || null,
                needsReview: Boolean(r.needs_review),
                finalOption: r.detected_option ?? null,
                isManuallyCorrected: false,
              })),
            });
          }
        }

        const totalPages = pages.length;
        let finalStatus:
          | 'COMPLETED'
          | 'NEEDS_REVIEW'
          | 'PARTIAL_FAILED'
          | 'FAILED' = 'COMPLETED';

        if (totalPages === 0 || (processedCount === 0 && failedCount > 0)) {
          finalStatus = 'FAILED';
        } else if (failedCount > 0) {
          finalStatus = 'PARTIAL_FAILED';
        } else if (flaggedCount > 0) {
          finalStatus = 'NEEDS_REVIEW';
        }

        await tx.omrScanJob.update({
          where: { id: job.id },
          data: {
            status: finalStatus,
            workerVersion: workerOutput?.workerVersion || job.workerVersion,
            totalPages,
            processedPages: processedCount,
            flaggedPages: flaggedCount,
            failedPages: failedCount,
            completedAt: new Date(),
          },
        });
      });

      const completedJobSummary = await this.prisma.omrScanJob.findUnique({
        where: { id: job.id },
        select: { status: true, processedPages: true, flaggedPages: true, failedPages: true, totalPages: true },
      });

      if (completedJobSummary) {
        void this.notifications?.emit({
          eventKey: 'OMR_SCAN_COMPLETED',
          tenantId: job.tenantId,
          idempotencyKey: `OMR_SCAN:${job.id}:${completedJobSummary.status}`,
          title: `OMR Scan Batch ${completedJobSummary.status} (${completedJobSummary.processedPages}/${completedJobSummary.totalPages} Pages)`,
          summary: `Optical scan batch processed ${completedJobSummary.processedPages} page(s); ${completedJobSummary.flaggedPages} flagged for review, ${completedJobSummary.failedPages} failed.`,
          audiences: ['SCHOOL_ADMIN'],
          details: [
            { label: 'Scan Job ID', value: job.id },
            { label: 'Total Pages', value: String(completedJobSummary.totalPages) },
            { label: 'Processed', value: String(completedJobSummary.processedPages) },
            { label: 'Flagged for Review', value: String(completedJobSummary.flaggedPages) },
            { label: 'Status', value: completedJobSummary.status },
          ],
          ctaLabel: 'Inspect OMR Scanner Queue',
          ctaPath: '/examination/omr-scanner',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Python OMR worker execution failed.';
      await this.prisma.omrScanJob.update({
        where: { id: job.id },
        data: {
          status: 'FAILED',
          errorSummary: msg.slice(0, 600),
          completedAt: new Date(),
        },
      });
    }
  }

  /**
   * Protected worker-only callback verified via HMAC-SHA256.
   * Resolves opaque QR token to OmrSheet & immutable layoutSnapshot (NO answer keys or PII).
   */
  async resolveQrForWorker(
    signatureHeader: string | undefined,
    body: {
      jobId?: string;
      tenantId?: string;
      examId?: string;
      qrPayload?: string;
    }
  ) {
    const sig = (signatureHeader || '').trim();
    const jobId = (body?.jobId || '').trim();
    const tenantId = (body?.tenantId || '').trim();
    const examId = (body?.examId || '').trim();
    const qrPayload = (body?.qrPayload || '').trim();

    if (!sig || !jobId || !tenantId || !examId || !qrPayload) {
      throw new UnauthorizedException('Invalid OMR worker QR verification payload.');
    }

    const canonical = `${jobId}:${tenantId}:${examId}:${qrPayload}`;
    const expectedHex = createHmac('sha256', this.getWorkerSecret())
      .update(canonical, 'utf8')
      .digest('hex');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedHex, 'utf8');
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Invalid OMR worker HMAC signature.');
    }

    const scanJob = await this.prisma.omrScanJob.findFirst({
      where: { id: jobId, tenantId, examId },
      select: { id: true },
    });
    if (!scanJob) {
      return { valid: false, reason: 'INVALID_SCAN_JOB_CONTEXT' };
    }

    const rawToken = extractRawOmrToken(qrPayload);
    if (!rawToken) {
      return { valid: false, reason: 'INVALID_QR_FORMAT' };
    }

    const tokenHash = hashOmrToken(rawToken);
    const sheet = await this.prisma.omrSheet.findFirst({
      where: { qrTokenHash: tokenHash, tenantId },
      select: {
        id: true,
        examId: true,
        studentExamId: true,
        studentId: true,
        paperSetCode: true,
        status: true,
        isRevoked: true,
        layoutSnapshot: true,
      },
    });

    if (!sheet) {
      return { valid: false, reason: 'NOT_FOUND_OR_CROSS_TENANT' };
    }
    if (sheet.isRevoked || sheet.status !== 'ACTIVE') {
      return { valid: false, reason: `SHEET_${sheet.status}` };
    }

    return {
      valid: true,
      omrSheetId: sheet.id,
      examId: sheet.examId,
      studentExamId: sheet.studentExamId,
      studentId: sheet.studentId,
      paperSetCode: sheet.paperSetCode,
      layoutSnapshot: sheet.layoutSnapshot,
    };
  }

  async deleteScanJob(tenantId: string, scanJobId: string) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const existing = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(`OMR scan job "${scanJobId}" not found.`);
    }
    await this.prisma.omrScanJob.delete({
      where: { id: scanJobId },
    });
    return { success: true, deletedId: scanJobId };
  }

  async listScanJobs(
    tenantId: string,
    query: { examId?: string; status?: string; page?: string; limit?: string }
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const { page, limit, skip } = sanitizePagination(query?.page, query?.limit);
    const where: any = { tenantId };
    if (query?.examId?.trim()) where.examId = query.examId.trim();
    if (query?.status?.trim()) where.status = query.status.trim().toUpperCase();

    const [total, scans] = await Promise.all([
      this.prisma.omrScanJob.count({ where }),
      this.prisma.omrScanJob.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          exam: {
            select: {
              id: true,
              title: true,
              paperCode: true,
              class: { select: { name: true } },
              subject: { select: { name: true, code: true } },
            },
          },
        },
      }),
    ]);

    const userIds = Array.from(
      new Set(scans.map((s: any) => s.createdByUserId).filter(Boolean))
    ) as string[];

    const [users, duties] = userIds.length
      ? await Promise.all([
          this.prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true },
          }),
          (this.prisma as any).omrTeacherDuty.findMany({
            where: { tenantId, teacherId: { in: userIds } },
            select: { teacherId: true, assignedClass: true, teacherName: true },
          }),
        ])
      : [[], []];

    const userMap = new Map<string, any>(users.map((u: any) => [u.id, u]));
    const dutyMap = new Map<string, any>(duties.map((d: any) => [d.teacherId, d]));

    const enrichedScans = scans.map((s: any) => {
      const u = s.createdByUserId ? userMap.get(s.createdByUserId) : undefined;
      const d = s.createdByUserId ? dutyMap.get(s.createdByUserId) : undefined;
      return {
        ...s,
        uploadedByName: d?.teacherName || u?.name || 'Admin / Staff',
        uploadedByEmail: u?.email || null,
        assignedClass: d?.assignedClass || s.exam?.class?.name || null,
      };
    });

    return {
      success: true,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      scans: enrichedScans,
    };
  }

  async getScanDetail(tenantId: string, scanJobId: string) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const scanJob = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            paperCode: true,
            class: { select: { name: true } },
            subject: { select: { name: true, code: true } },
          },
        },
        pages: {
          orderBy: { pageIndex: 'asc' },
          include: {
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                rollNo: true,
                admissionNo: true,
                section: { select: { name: true } },
              },
            },
            omrSheet: {
              select: {
                id: true,
                paperSetCode: true,
                generationNumber: true,
                templateCode: true,
                templateVersion: true,
                tokenHint: true,
              },
            },
            _count: {
              select: {
                responses: true,
              },
            },
          },
        },
      },
    });

    if (!scanJob) {
      throw new NotFoundException(`OMR scan job "${scanJobId}" not found for this school.`);
    }

    return { success: true, scanJob };
  }

  async getScanPages(tenantId: string, scanJobId: string) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const exists = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`OMR scan job "${scanJobId}" not found for this school.`);
    }

    const pages = await this.prisma.omrScanPage.findMany({
      where: { scanJobId, tenantId },
      orderBy: { pageIndex: 'asc' },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            rollNo: true,
            admissionNo: true,
            section: { select: { name: true } },
          },
        },
        omrSheet: {
          select: {
            id: true,
            paperSetCode: true,
            generationNumber: true,
            templateCode: true,
            templateVersion: true,
          },
        },
      },
    });

    return { success: true, pages };
  }

  async getScanPageImagePath(
    tenantId: string,
    scanJobId: string,
    pageId: string,
    kind: 'aligned' | 'raw' = 'aligned'
  ): Promise<string> {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const page = await this.prisma.omrScanPage.findFirst({
      where: { id: pageId, scanJobId, tenantId },
      select: { alignedPageImagePath: true, rawPageImagePath: true },
    });
    if (!page) {
      throw new NotFoundException(`Scan page "${pageId}" not found for this school.`);
    }

    const chosen =
      kind === 'raw'
        ? page.rawPageImagePath || page.alignedPageImagePath
        : page.alignedPageImagePath || page.rawPageImagePath;
    if (!chosen) {
      throw new NotFoundException('No preview image available for this scan page.');
    }

    const resolved = path.resolve(chosen);
    const tenantRoot = path.resolve(this.storageRoot, tenantId);
    if (!resolved.startsWith(tenantRoot) || !fs.existsSync(resolved)) {
      throw new NotFoundException('Preview image file not found on storage.');
    }

    return resolved;
  }

  async getScanResponses(
    tenantId: string,
    scanJobId: string,
    query: { scanPageId?: string; needsReview?: string }
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const exists = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`OMR scan job "${scanJobId}" not found for this school.`);
    }

    const where: any = { tenantId, scanJobId };
    if (query?.scanPageId?.trim()) where.scanPageId = query.scanPageId.trim();
    if (query?.needsReview === 'true') where.needsReview = true;

    const responses = await this.prisma.omrScanResponse.findMany({
      where,
      orderBy: [{ omrPageNumber: 'asc' }, { printedQuestionNumber: 'asc' }],
      include: {
        corrections: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return { success: true, responses };
  }

  async reprocessScanJob(
    tenantId: string,
    scanJobId: string,
    actor: JwtPayload,
    body?: { calibrationConfig?: any; synchronous?: boolean }
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const job = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
    });
    if (!job) {
      throw new NotFoundException(`OMR scan job "${scanJobId}" not found for this school.`);
    }
    if (!fs.existsSync(job.originalStoragePath)) {
      throw new NotFoundException('Original scan file is missing; cannot reprocess.');
    }

    const nextCalibration = body?.calibrationConfig
      ? this.sanitizeCalibration(body.calibrationConfig)
      : (job.calibrationConfig as any);

    const resetJob = await this.prisma.omrScanJob.update({
      where: { id: job.id },
      data: {
        status: 'QUEUED',
        calibrationConfig: nextCalibration,
        errorSummary: null,
        processedPages: 0,
        flaggedPages: 0,
        failedPages: 0,
      },
    });

    await this.prisma.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'OMR_SCAN_REPROCESSED',
        resource: 'OmrScanJob',
        details: { scanJobId: job.id, examId: job.examId, calibration: nextCalibration },
      },
    });

    if (body?.synchronous) {
      await this.executeWorkerForScanJob(job.id);
      const finished = await this.prisma.omrScanJob.findUnique({ where: { id: job.id } });
      return { success: true, scanJob: finished };
    }

    setImmediate(() => {
      void this.executeWorkerForScanJob(job.id);
    });

    return { success: true, scanJob: resetJob };
  }

  async submitManualReview(
    tenantId: string,
    scanJobId: string,
    actor: JwtPayload,
    body: {
      corrections?: Array<{
        responseId?: string;
        correctedOption?: string | null;
        reason?: string;
      }>;
    }
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const job = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
      select: { id: true, examId: true },
    });
    if (!job) {
      throw new NotFoundException(`OMR scan job "${scanJobId}" not found for this school.`);
    }

    const items = Array.isArray(body?.corrections) ? body.corrections : [];
    if (items.length === 0) {
      throw new BadRequestException('At least one correction entry is required.');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedResponses = [];

      for (const item of items) {
        const responseId = (item?.responseId || '').trim();
        const reason = (item?.reason || '').trim();
        if (!responseId) {
          throw new BadRequestException('Each correction requires a valid responseId.');
        }
        if (reason.length < 3) {
          throw new BadRequestException(
            'A review reason (minimum 3 characters) is required for audit compliance.'
          );
        }

        const existing = await tx.omrScanResponse.findFirst({
          where: { id: responseId, scanJobId, tenantId },
        });
        if (!existing) {
          throw new NotFoundException(
            `OMR response "${responseId}" not found in scan job "${scanJobId}".`
          );
        }

        const rawOpt =
          item.correctedOption === null || item.correctedOption === undefined
            ? ''
            : String(item.correctedOption).trim().toUpperCase();
        if (!ALLOWED_VALID_OPTIONS.has(rawOpt)) {
          throw new BadRequestException(
            `Invalid correctedOption "${rawOpt}". Allowed: A, B, C, D, E, BLANK.`
          );
        }

        const normalizedFinal = rawOpt === '' || rawOpt === 'BLANK' ? null : rawOpt;

        await tx.omrScanCorrection.create({
          data: {
            tenantId,
            responseId: existing.id,
            previousOption: existing.finalOption,
            correctedOption: normalizedFinal,
            previousStatus: existing.detectionStatus,
            correctedByUserId: actor.sub || 'unknown',
            correctedByName: actor.name || actor.email || 'Staff Reviewer',
            reason,
          },
        });

        // Update review decision while preserving machine-detected fields immutably
        const updated = await tx.omrScanResponse.update({
          where: { id: existing.id },
          data: {
            finalOption: normalizedFinal,
            isManuallyCorrected: true,
            needsReview: false,
            correctedByUserId: actor.sub || null,
            correctedAt: new Date(),
            correctionReason: reason,
          },
          include: {
            corrections: { orderBy: { createdAt: 'desc' } },
          },
        });
        updatedResponses.push(updated);
      }

      // Refresh job review status cleanly
      const remainingReview = await tx.omrScanResponse.count({
        where: { scanJobId, tenantId, needsReview: true },
      });

      const jobRow = await tx.omrScanJob.findUnique({ where: { id: scanJobId } });
      if (jobRow && jobRow.status !== 'FAILED' && jobRow.status !== 'PARTIAL_FAILED') {
        await tx.omrScanJob.update({
          where: { id: scanJobId },
          data: {
            status: remainingReview > 0 ? 'NEEDS_REVIEW' : 'COMPLETED',
            flaggedPages:
              remainingReview === 0
                ? 0
                : await tx.omrScanPage.count({
                    where: {
                      scanJobId,
                      responses: { some: { needsReview: true } },
                    },
                  }),
          },
        });
      }

      await tx.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub || null,
          action: 'OMR_SCAN_MANUAL_CORRECTION',
          resource: 'OmrScanJob',
          details: {
            scanJobId,
            examId: job.examId,
            correctedCount: updatedResponses.length,
            remainingNeedsReview: remainingReview,
          },
        },
      });

      return { updatedResponses, remainingNeedsReview: remainingReview };
    });

    return { success: true, ...result };
  }

  /**
   * 1-click Instant OMR Result: auto-approves detected bubbles on the scanned page
   * and immediately grades them against the Exam's Answer Key (or QuestionOption.isCorrect)
   * without requiring multi-step manual review or approval.
   */
  async instantGradeScanPage(
    tenantId: string,
    scanJobId: string,
    pageId: string,
    actor: JwtPayload
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const page = await this.prisma.omrScanPage.findFirst({
      where: { id: pageId, scanJobId, tenantId },
      include: {
        student: { select: { firstName: true, lastName: true, admissionNo: true, rollNo: true } },
        responses: { orderBy: { printedQuestionNumber: 'asc' } },
        scanJob: { select: { id: true, examId: true } },
      },
    });
    if (!page) {
      throw new NotFoundException('Scanned OMR page not found for this school.');
    }

    const exam = await this.prisma.exam.findFirst({
      where: { id: page.scanJob.examId, tenantId },
      include: {
        examQuestions: {
          orderBy: { questionNumber: 'asc' },
          include: {
            question: {
              include: { options: { select: { label: true, isCorrect: true } } },
            },
          },
        },
        answerKeys: {
          where: { isActive: true },
          orderBy: { version: 'desc' },
          take: 1,
          include: { entries: true },
        },
      },
    });
    if (!exam) {
      throw new NotFoundException('Examination not found for this scan.');
    }

    // Auto-clear any pending review flags using detected options so workflow isn't blocked
    const pendingIds = page.responses.filter((r) => r.needsReview).map((r) => r.id);
    if (pendingIds.length > 0) {
      await this.prisma.omrScanResponse.updateMany({
        where: { id: { in: pendingIds }, tenantId },
        data: { needsReview: false },
      });
    }

    const activeKeyEntries = new Map(
      (exam.answerKeys?.[0]?.entries || []).map((e) => [e.examQuestionId, e])
    );
    const eqById = new Map(exam.examQuestions.map((eq) => [eq.id, eq]));
    const eqByNo = new Map(exam.examQuestions.map((eq) => [eq.questionNumber, eq]));

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let obtainedMarks = 0;
    let maxMarks = 0;

    const gradedQuestions = page.responses.map((resp) => {
      const eq =
        (resp.examQuestionId ? eqById.get(resp.examQuestionId) : undefined) ||
        (resp.baseQuestionNumber ? eqByNo.get(resp.baseQuestionNumber) : undefined) ||
        eqByNo.get(resp.printedQuestionNumber);

      const keyEntry = eq ? activeKeyEntries.get(eq.id) : undefined;
      const correctOptions: string[] = keyEntry?.correctOptionLabels?.length
        ? keyEntry.correctOptionLabels.map((l) => l.trim().toUpperCase())
        : (eq?.question?.options || [])
            .filter((o) => o.isCorrect)
            .map((o) => o.label.trim().toUpperCase());

      const posMarks = Number(keyEntry?.correctMarks ?? eq?.marks ?? 1);
      const negMarks = Number(keyEntry?.negativeMarks ?? eq?.negativeMarks ?? 0);
      maxMarks += posMarks;

      const marked = (resp.finalOption || resp.detectedOption || '').trim().toUpperCase();
      const isBlank = !marked || marked === 'BLANK';

      let isCorrect = false;
      let marksAwarded = 0;

      if (isBlank) {
        unansweredCount += 1;
      } else if (correctOptions.includes(marked)) {
        isCorrect = true;
        correctCount += 1;
        marksAwarded = posMarks;
      } else {
        incorrectCount += 1;
        marksAwarded = -negMarks;
      }
      obtainedMarks += marksAwarded;

      return {
        printedQuestionNumber: resp.printedQuestionNumber,
        markedOption: isBlank ? null : marked,
        correctOptions,
        isCorrect,
        isBlank,
        marksAwarded: Number(marksAwarded.toFixed(2)),
      };
    });

    const percentage =
      maxMarks > 0 ? Number(((obtainedMarks / maxMarks) * 100).toFixed(2)) : 0;

    await this.prisma.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'OMR_INSTANT_RESULT_GENERATED',
        resource: 'OmrScanPage',
        details: {
          scanJobId,
          pageId,
          examId: exam.id,
          obtainedMarks,
          maxMarks,
          percentage,
        },
      },
    });

    return {
      success: true,
      result: {
        examTitle: exam.title,
        studentName: page.student
          ? `${page.student.firstName} ${page.student.lastName}`.trim()
          : `Page #${page.pageIndex}`,
        admissionNo: page.student?.admissionNo || '-',
        paperSetCode: page.paperSetCode || 'MASTER',
        correctCount,
        incorrectCount,
        unansweredCount,
        obtainedMarks: Number(obtainedMarks.toFixed(2)),
        maxMarks: Number(maxMarks.toFixed(2)),
        percentage,
        questions: gradedQuestions,
      },
    };
  }

  /**
   * Grades ALL processed pages in an OMR Scan Job (single or multi-page PDF) against
   * the Exam's Answer Key, ranks students, and optionally publishes straight to Published Results.
   */
  async gradeScanJobBatch(
    tenantId: string,
    scanJobId: string,
    actor: JwtPayload,
    options: { publish?: boolean } = {}
  ) {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const job = await this.prisma.omrScanJob.findFirst({
      where: { id: scanJobId, tenantId },
      include: {
        pages: {
          where: { status: 'PROCESSED' },
          orderBy: { pageIndex: 'asc' },
          include: {
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                admissionNo: true,
                rollNo: true,
                section: { select: { name: true, class: { select: { name: true } } } },
              },
            },
            responses: { orderBy: { printedQuestionNumber: 'asc' } },
          },
        },
      },
    });
    if (!job) {
      throw new NotFoundException(`OMR Scan Job "${scanJobId}" not found for this school.`);
    }

    const exam = await this.prisma.exam.findFirst({
      where: { id: job.examId, tenantId },
      include: {
        tenant: { select: { name: true, schoolCode: true, city: true, state: true, logoUrl: true } },
        subject: { select: { name: true } },
        class: { select: { name: true } },
        examQuestions: {
          orderBy: { questionNumber: 'asc' },
          include: {
            question: { include: { options: { select: { label: true, isCorrect: true } } } },
          },
        },
        answerKeys: {
          where: { isActive: true },
          orderBy: { version: 'desc' },
          take: 1,
          include: { entries: true },
        },
      },
    });
    if (!exam) {
      throw new NotFoundException('Examination not found for this scan job.');
    }

    // Auto-clear all pending review flags across processed pages
    const allPendingIds = job.pages
      .flatMap((p) => p.responses)
      .filter((r) => r.needsReview)
      .map((r) => r.id);
    if (allPendingIds.length > 0) {
      await this.prisma.omrScanResponse.updateMany({
        where: { id: { in: allPendingIds }, tenantId },
        data: { needsReview: false },
      });
    }

    const activeKeyEntries = new Map(
      (exam.answerKeys?.[0]?.entries || []).map((e) => [e.examQuestionId, e])
    );
    const eqById = new Map(exam.examQuestions.map((eq) => [eq.id, eq]));
    const eqByNo = new Map(exam.examQuestions.map((eq) => [eq.questionNumber, eq]));

    const gradedPages = job.pages.map((page) => {
      let correctCount = 0;
      let incorrectCount = 0;
      let unansweredCount = 0;
      let obtainedMarks = 0;
      let maxMarks = 0;

      const questions = page.responses.map((resp) => {
        const eq =
          (resp.examQuestionId ? eqById.get(resp.examQuestionId) : undefined) ||
          (resp.baseQuestionNumber ? eqByNo.get(resp.baseQuestionNumber) : undefined) ||
          eqByNo.get(resp.printedQuestionNumber);

        const keyEntry = eq ? activeKeyEntries.get(eq.id) : undefined;
        const correctOptions: string[] = keyEntry?.correctOptionLabels?.length
          ? keyEntry.correctOptionLabels.map((l) => l.trim().toUpperCase())
          : (eq?.question?.options || [])
              .filter((o) => o.isCorrect)
              .map((o) => o.label.trim().toUpperCase());

        const posMarks = Number(keyEntry?.correctMarks ?? eq?.marks ?? 1);
        const negMarks = Number(keyEntry?.negativeMarks ?? eq?.negativeMarks ?? 0);
        maxMarks += posMarks;

        const marked = (resp.finalOption || resp.detectedOption || '').trim().toUpperCase();
        const isBlank = !marked || marked === 'BLANK';

        let isCorrect = false;
        let marksAwarded = 0;

        if (isBlank) {
          unansweredCount += 1;
        } else if (correctOptions.includes(marked)) {
          isCorrect = true;
          correctCount += 1;
          marksAwarded = posMarks;
        } else {
          incorrectCount += 1;
          marksAwarded = -negMarks;
        }
        obtainedMarks += marksAwarded;

        return {
          printedQuestionNumber: resp.printedQuestionNumber,
          markedOption: isBlank ? null : marked,
          correctOptions,
          isCorrect,
          isBlank,
          marksAwarded: Number(marksAwarded.toFixed(2)),
        };
      });

      const percentage =
        maxMarks > 0 ? Number(((obtainedMarks / maxMarks) * 100).toFixed(2)) : 0;

      return {
        pageId: page.id,
        pageIndex: page.pageIndex,
        studentId: page.studentId,
        studentExamId: page.studentExamId,
        studentName: page.student
          ? `${page.student.firstName} ${page.student.lastName}`.trim()
          : `Page #${page.pageIndex}`,
        admissionNo: page.student?.admissionNo || '-',
        rollNo: page.student?.rollNo || '-',
        className: page.student?.section?.class?.name || exam.class?.name || '-',
        sectionName: page.student?.section?.name || '-',
        paperSetCode: page.paperSetCode || 'MASTER',
        correctCount,
        incorrectCount,
        unansweredCount,
        obtainedMarks: Number(obtainedMarks.toFixed(2)),
        maxMarks: Number(maxMarks.toFixed(2)),
        percentage,
        questions,
      };
    });

    // Sort descending by percentage -> obtainedMarks -> fewer wrong -> admissionNo
    const sorted = [...gradedPages].sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      if (b.obtainedMarks !== a.obtainedMarks) return b.obtainedMarks - a.obtainedMarks;
      if (a.incorrectCount !== b.incorrectCount) return a.incorrectCount - b.incorrectCount;
      return String(a.admissionNo || '').localeCompare(String(b.admissionNo || ''));
    });

    // Standard competition ranking (1, 1, 3)
    const rankByPageId = new Map<string, number>();
    let currentRank = 1;
    sorted.forEach((s, idx) => {
      if (idx > 0) {
        const prev = sorted[idx - 1];
        if (s.percentage !== prev.percentage || s.obtainedMarks !== prev.obtainedMarks) {
          currentRank = idx + 1;
        }
      }
      rankByPageId.set(s.pageId, currentRank);
    });

    const students = sorted.map((s) => ({
      ...s,
      rank: rankByPageId.get(s.pageId) || 1,
      isBlankSheet: s.questions.length > 0 && s.unansweredCount === s.questions.length,
    }));

    let publishedCount = 0;
    if (options.publish && students.length > 0) {
      const validStudents = students.filter((s) => s.studentId && s.studentExamId);
      if (validStudents.length > 0) {
        await this.prisma.$transaction(async (tx) => {
          const latestEval = await tx.examEvaluation.findFirst({
            where: { tenantId, examId: exam.id },
            orderBy: { version: 'desc' },
            select: { version: true },
          });
          const nextVersion = (latestEval?.version || 0) + 1;

          const evaluation = await tx.examEvaluation.create({
            data: {
              tenantId,
              examId: exam.id,
              version: nextVersion,
              answerKeyVersion: exam.answerKeys?.[0]?.version || 1,
              answerKeySnapshot: {},
              status: 'PUBLISHED',
              evaluatedCount: validStudents.length,
              approvedByUserId: actor.sub || null,
              approvedAt: new Date(),
              publishedAt: new Date(),
            },
          });

          for (const st of validStudents) {
            await tx.studentExamResult.create({
              data: {
                tenantId,
                examId: exam.id,
                examEvaluationId: evaluation.id,
                studentExamId: st.studentExamId!,
                studentId: st.studentId!,
                paperSetCode: st.paperSetCode,
                evaluationVersion: nextVersion,
                answerKeyVersion: exam.answerKeys?.[0]?.version || 1,
                sectionScores: [],
                totalMarks: st.maxMarks,
                maxMarks: st.maxMarks,
                obtainedMarks: st.obtainedMarks,
                percentage: st.percentage,
                grade:
                  st.percentage >= 90
                    ? 'A+'
                    : st.percentage >= 80
                    ? 'A'
                    : st.percentage >= 70
                    ? 'B'
                    : st.percentage >= 60
                    ? 'C'
                    : st.percentage >= 40
                    ? 'D'
                    : 'F',
                isPassed: st.percentage >= 33,
                passingMarks: Number((st.maxMarks * 0.33).toFixed(2)),
                correctCount: st.correctCount,
                incorrectCount: st.incorrectCount,
                unansweredCount: st.unansweredCount,
                isPublished: true,
                publishedAt: new Date(),
              },
            });
          }

          await tx.resultPublication.updateMany({
            where: { tenantId, examId: exam.id, isActive: true },
            data: { isActive: false },
          });
          await tx.resultPublication.create({
            data: {
              tenantId,
              examId: exam.id,
              examEvaluationId: evaluation.id,
              version: nextVersion,
              isActive: true,
              publishedByUserId: actor.sub || 'system',
              summarySnapshot: {
                publishedCount: validStudents.length,
                source: 'OMR_SCANNER',
              },
              notes: 'Published directly from OMR Scanner',
            },
          });

          publishedCount = validStudents.length;
        });
      }
    }

    return {
      success: true,
      published: Boolean(options.publish),
      publishedCount,
      school: {
        name: exam.tenant?.name || 'School',
        schoolCode: exam.tenant?.schoolCode || '',
        city: exam.tenant?.city || '',
        state: exam.tenant?.state || '',
        logoUrl: exam.tenant?.logoUrl || null,
      },
      examTitle: exam.title,
      subjectName: exam.subject?.name || '',
      className: exam.class?.name || '',
      gradedCount: students.length,
      students,
    };
  }

  async renderScanPageResultCardPdf(
    tenantId: string,
    scanId: string,
    pageId: string,
    actor: JwtPayload
  ): Promise<{ buffer: Buffer; filename: string }> {
    const graded = await this.instantGradeScanPage(tenantId, scanId, pageId, actor);
    const r = graded.result;

    const [tenant, pageMeta] = await Promise.all([
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: {
          name: true,
          schoolCode: true,
          campusAddress: true,
          city: true,
          state: true,
          logoUrl: true,
          olympiadLogoUrl: true,
          coordinatorSignatureUrl: true,
          coordinatorName: true,
          coordinatorDesignation: true,
        },
      }),
      this.prisma.omrScanPage.findUnique({
        where: { id: pageId },
        select: {
          student: {
            select: {
              section: {
                select: {
                  name: true,
                  class: { select: { name: true } },
                },
              },
            },
          },
          scanJob: {
            select: {
              exam: {
                select: {
                  class: { select: { name: true } },
                },
              },
            },
          },
        },
      }),
    ]);

    const addressParts = [tenant?.campusAddress, tenant?.city, tenant?.state]
      .filter((p): p is string => Boolean(p && p.trim()));

    const formatDate = (d: Date) =>
      d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    const studentName = r.studentName || 'Student';
    const admissionNo = r.admissionNo || 'N/A';

    const buffer = await compileResultCardPdfBuffer({
      school: {
        name: tenant?.name || 'School',
        schoolCode: tenant?.schoolCode || '',
        address: addressParts.join(', '),
        logoUrl: tenant?.logoUrl || null,
      },
      branding: {
        olympiadLogoUrl: tenant?.olympiadLogoUrl || null,
        coordinatorSignatureUrl: tenant?.coordinatorSignatureUrl || null,
        coordinatorName: tenant?.coordinatorName || 'Exam Co-ordinator',
        coordinatorDesignation:
          tenant?.coordinatorDesignation || tenant?.name || 'School Administration',
      },
      exam: {
        title: r.examTitle || 'Examination',
        year: String(new Date().getFullYear()),
        examDate: formatDate(new Date()),
        resultDate: formatDate(new Date()),
      },
      student: {
        name: studentName,
        admissionNo,
        className:
          pageMeta?.student?.section?.class?.name ||
          pageMeta?.scanJob?.exam?.class?.name ||
          '—',
        sectionName: pageMeta?.student?.section?.name || '—',
        paperSetCode: r.paperSetCode || 'MASTER',
        rank: 1,
      },
      summary: {
        obtainedMarks: r.obtainedMarks,
        maxMarks: r.maxMarks,
        percentage: r.percentage,
        correctCount: r.correctCount,
        incorrectCount: r.incorrectCount,
        unansweredCount: r.unansweredCount,
      },
      questions: r.questions.map((q: any) => ({
        printedQuestionNumber: q.printedQuestionNumber,
        markedOption: q.markedOption || null,
        correctOptions: Array.isArray(q.correctOptions) ? q.correctOptions : [],
        marksAwarded: Number(q.marksAwarded || 0),
        isCorrect: Boolean(q.isCorrect),
        isBlank: Boolean(q.isBlank),
      })),
    });

    const safeName = studentName.replace(/[^a-zA-Z0-9_-]+/g, '_');
    return {
      buffer,
      filename: `ResultCard_${safeName}_${admissionNo}.pdf`,
    };
  }

  async renderTestResultCardPdf(
    tenantId: string
  ): Promise<{ buffer: Buffer; filename: string }> {
    await assertExaminationsModuleEnabled(this.prisma, tenantId);

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        name: true,
        schoolCode: true,
        campusAddress: true,
        city: true,
        state: true,
        logoUrl: true,
        olympiadLogoUrl: true,
        coordinatorSignatureUrl: true,
        coordinatorName: true,
        coordinatorDesignation: true,
      },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant "${tenantId}" not found.`);
    }

    const addressParts = [tenant.campusAddress, tenant.city, tenant.state]
      .filter((p): p is string => Boolean(p && p.trim()));

    const formatDate = (d: Date) =>
      d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    const sampleQuestions = Array.from({ length: 20 }, (_, idx) => {
      const qNo = idx + 1;
      const keys = ['A', 'B', 'C', 'D'];
      const correct = keys[(qNo * 3) % 4];
      const isBlank = qNo === 12 || qNo === 18;
      const isCorrect = !isBlank && qNo % 3 !== 0;
      const marked = isBlank ? null : isCorrect ? correct : keys[(qNo + 1) % 4];
      return {
        printedQuestionNumber: qNo,
        markedOption: marked,
        correctOptions: [correct],
        marksAwarded: isCorrect ? 4 : 0,
        isCorrect,
        isBlank,
      };
    });

    const correctCount = sampleQuestions.filter((q) => q.isCorrect).length;
    const incorrectCount = sampleQuestions.filter((q) => !q.isCorrect && !q.isBlank).length;
    const unansweredCount = sampleQuestions.filter((q) => q.isBlank).length;
    const obtainedMarks = sampleQuestions.reduce((acc, q) => acc + q.marksAwarded, 0);
    const maxMarks = sampleQuestions.length * 4;

    const buffer = await compileResultCardPdfBuffer({
      school: {
        name: tenant.name,
        schoolCode: tenant.schoolCode,
        address: addressParts.join(', '),
        logoUrl: tenant.logoUrl || null,
      },
      branding: {
        olympiadLogoUrl: tenant.olympiadLogoUrl || null,
        coordinatorSignatureUrl: tenant.coordinatorSignatureUrl || null,
        coordinatorName: tenant.coordinatorName || 'Exam Co-ordinator',
        coordinatorDesignation: tenant.coordinatorDesignation || tenant.name,
      },
      exam: {
        title: 'SAMPLE OLYMPIAD EXAMINATION',
        year: String(new Date().getFullYear()),
        examDate: formatDate(new Date()),
        resultDate: formatDate(new Date()),
      },
      student: {
        name: 'Aarav Sharma (Sample)',
        admissionNo: 'SAMPLE-2026-0001',
        className: '8',
        sectionName: 'A',
        paperSetCode: 'MASTER',
        rank: 1,
      },
      summary: {
        obtainedMarks,
        maxMarks,
        percentage: Number(((obtainedMarks / maxMarks) * 100).toFixed(2)),
        correctCount,
        incorrectCount,
        unansweredCount,
      },
      questions: sampleQuestions,
    });

    return {
      buffer,
      filename: `Sample_Result_Card_${tenant.schoolCode}.pdf`,
    };
  }
}
