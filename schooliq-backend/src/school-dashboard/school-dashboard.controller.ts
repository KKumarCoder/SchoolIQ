import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { SchoolDashboardService } from './school-dashboard.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { resolveSchoolTenantId } from '../auth/tenant-context.util.js';

@Controller('api/school/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'TEACHER',
  'FEE_ACCOUNTANT',
  'TRANSPORT_MANAGER',
  'LIBRARIAN',
  'GATE_OPERATOR'
)
export class SchoolDashboardController {
  constructor(private readonly dashboardService: SchoolDashboardService) {}

  @Get('overview')
  async getOverview(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') requestedTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, requestedTenantId);
    return this.dashboardService.getOverview(tenantId);
  }
}

