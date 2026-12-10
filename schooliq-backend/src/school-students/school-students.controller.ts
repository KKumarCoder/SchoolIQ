import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { SchoolStudentsService } from './school-students.service.js';
import type { BulkImportStudentsDto } from './student-bulk-import.helper.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { ADMISSIONS_ROLES, resolveSchoolTenantId } from '../auth/tenant-context.util.js';

@Controller('api/school/students')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'FEE_ACCOUNTANT')
export class SchoolStudentsController {
  constructor(private readonly studentsService: SchoolStudentsService) {}

  @Get('meta')
  async getRegistrationMeta(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.studentsService.getRegistrationMeta(tenantId);
  }

  @Post('direct-admission')
  @Roles(...ADMISSIONS_ROLES)
  @HttpCode(HttpStatus.CREATED)
  async directAdmission(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.studentsService.directAdmission(
      tenantId,
      body,
      user.email || user.role || 'School Admin'
    );
  }

  @Post('bulk-import')
  @Roles(...ADMISSIONS_ROLES)
  @HttpCode(HttpStatus.CREATED)
  async bulkImport(
    @CurrentUser() user: JwtPayload,
    @Body() body: BulkImportStudentsDto & { tenantId?: string }
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.studentsService.bulkImport(
      tenantId,
      body,
      user.email || user.role || 'School Admin'
    );
  }

  @Get()
  async list(
    @CurrentUser() user: JwtPayload,
    @Query() query: { search?: string; className?: string; status?: string; tenantId?: string }
  ) {
    const tenantId = resolveSchoolTenantId(user, query?.tenantId);
    return this.studentsService.listByTenant(tenantId, query);
  }

  @Get(':id')
  async findById(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.studentsService.findById(tenantId, id);
  }
}

