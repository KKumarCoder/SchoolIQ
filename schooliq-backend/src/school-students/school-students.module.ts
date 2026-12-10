import { Module } from '@nestjs/common';
import { SchoolStudentsController } from './school-students.controller.js';
import { SchoolStudentsService } from './school-students.service.js';

@Module({
  controllers: [SchoolStudentsController],
  providers: [SchoolStudentsService],
  exports: [SchoolStudentsService],
})
export class SchoolStudentsModule {}

