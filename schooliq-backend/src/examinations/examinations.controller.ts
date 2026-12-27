import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { resolveSchoolTenantId } from '../auth/tenant-context.util.js';
import { SubjectsService } from './subjects.service.js';
import { ExamsService } from './exams.service.js';
import { EXAM_ADMIN_ROLES, EXAM_STAFF_ROLES } from './examination-access.util.js';

@Controller('api/examinations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExaminationsController {
  constructor(
    private readonly subjectsService: SubjectsService,
    private readonly examsService: ExamsService
  ) {}

  // =========================================================================
  // SCHOOL CONTEXT & CLASS/SECTION HELPERS (Shared by Report Card Management)
  // =========================================================================

  @Get('context')
  @Roles(...EXAM_STAFF_ROLES)
  async getContext(@CurrentUser() user: JwtPayload, @Query('tenantId') queryTenantId?: string) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.examsService.getCreationContext(tenantId);
  }

  @Post('classes')
  @Roles(...EXAM_STAFF_ROLES)
  @HttpCode(HttpStatus.CREATED)
  async ensureClass(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.examsService.ensureClassAndSection(tenantId, user, body);
  }

  // =========================================================================
  // SUBJECTS
  // =========================================================================

  @Get('subjects')
  @Roles(...EXAM_STAFF_ROLES)
  async listSubjects(@CurrentUser() user: JwtPayload, @Query() query: any) {
    const tenantId = resolveSchoolTenantId(user, query?.tenantId);
    return this.subjectsService.list(tenantId, query);
  }

  @Post('subjects')
  @Roles(...EXAM_STAFF_ROLES)
  @HttpCode(HttpStatus.CREATED)
  async createSubject(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.subjectsService.create(tenantId, user, body);
  }

  @Patch('subjects/:id')
  @Roles(...EXAM_STAFF_ROLES)
  async updateSubject(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: any
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.subjectsService.update(tenantId, id, user, body);
  }

  // =========================================================================
  // SCHOOL PROFILE & BRANDING
  // =========================================================================

  @Get('school-profile')
  @Roles(...EXAM_STAFF_ROLES)
  async getSchoolProfile(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.examsService.getSchoolProfile(tenantId, user);
  }

  @Put('school-profile')
  @Roles(...EXAM_ADMIN_ROLES)
  @HttpCode(HttpStatus.OK)
  async updateSchoolProfile(
    @CurrentUser() user: JwtPayload,
    @Body() body: any
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.examsService.updateSchoolProfile(tenantId, user, body);
  }
}
