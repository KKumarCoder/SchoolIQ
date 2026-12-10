import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AdmissionsAnalyticsService } from './admissions-analytics.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  ADMISSIONS_ROLES,
  resolveSchoolTenantId,
} from '../auth/tenant-context.util.js';

@Controller('api/admissions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...ADMISSIONS_ROLES)
export class AdmissionsAnalyticsController {
  constructor(private readonly analyticsService: AdmissionsAnalyticsService) {}

  @Get('overview')
  async getOverview(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.analyticsService.getOverview(tenantId);
  }

  @Get('reports')
  async getReports(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.analyticsService.getReports(tenantId);
  }

  @Get('counsellors')
  async listCounsellors(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.analyticsService.listCounsellors(tenantId);
  }
}

