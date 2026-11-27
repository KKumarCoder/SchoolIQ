import { Module } from '@nestjs/common';
import { EnquiriesController } from './enquiries.controller.js';
import { EnquiriesService } from './enquiries.service.js';
import { PipelineController } from './pipeline.controller.js';
import { FollowUpsController } from './follow-ups.controller.js';
import { FollowUpsService } from './follow-ups.service.js';
import { ApplicationsController } from './applications.controller.js';
import { ApplicationsService } from './applications.service.js';

@Module({
  controllers: [
    EnquiriesController,
    PipelineController,
    FollowUpsController,
    ApplicationsController,
  ],
  providers: [
    EnquiriesService,
    FollowUpsService,
    ApplicationsService,
  ],
  exports: [
    EnquiriesService,
    FollowUpsService,
    ApplicationsService,
  ],
})
export class AdmissionsModule {}

