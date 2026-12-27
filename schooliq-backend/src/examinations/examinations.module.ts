import { Module } from '@nestjs/common';
import { ExaminationsController } from './examinations.controller.js';
import { SubjectsService } from './subjects.service.js';
import { ExamsService } from './exams.service.js';

@Module({
  controllers: [ExaminationsController],
  providers: [SubjectsService, ExamsService],
  exports: [SubjectsService, ExamsService],
})
export class ExaminationsModule {}
