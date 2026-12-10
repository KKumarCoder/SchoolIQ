import { Module } from '@nestjs/common';
import {
  ExaminationsController,
  OmrWorkerInternalController,
} from './examinations.controller.js';
import { SubjectsService } from './subjects.service.js';
import { QuestionsService } from './questions.service.js';
import { ExamsService } from './exams.service.js';
import { OmrService } from './omr.service.js';
import { OmrScannerService } from './omr-scanner.service.js';
import { EvaluationService } from './evaluation.service.js';

@Module({
  controllers: [ExaminationsController, OmrWorkerInternalController],
  providers: [
    SubjectsService,
    QuestionsService,
    ExamsService,
    OmrService,
    OmrScannerService,
    EvaluationService,
  ],
  exports: [
    SubjectsService,
    QuestionsService,
    ExamsService,
    OmrService,
    OmrScannerService,
    EvaluationService,
  ],
})
export class ExaminationsModule {}

