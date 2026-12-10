import { Module } from '@nestjs/common';
import { SchoolDashboardController } from './school-dashboard.controller.js';
import { SchoolDashboardService } from './school-dashboard.service.js';

@Module({
  controllers: [SchoolDashboardController],
  providers: [SchoolDashboardService],
  exports: [SchoolDashboardService],
})
export class SchoolDashboardModule {}

