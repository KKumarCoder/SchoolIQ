import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ApplicationsService } from './applications.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  ADMISSIONS_ROLES,
  resolveSchoolTenantId,
} from '../auth/tenant-context.util.js';

@Controller('api/admissions/applications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...ADMISSIONS_ROLES)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  async findAll(@CurrentUser() user: JwtPayload, @Query() query: any) {
    const tenantId = resolveSchoolTenantId(user, query?.tenantId);
    return this.applicationsService.findAll(tenantId, query);
  }

  @Get(':id')
  async findById(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.applicationsService.findById(tenantId, id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    const actorName = user.name || user.email;
    return this.applicationsService.create(tenantId, body, actorName);
  }

  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('reviewNotes') reviewNotes?: string,
    @Body('tenantId') bodyTenantId?: string
  ) {
    if (!status) {
      throw new BadRequestException('Field "status" is required.');
    }
    const tenantId = resolveSchoolTenantId(user, bodyTenantId);
    const reviewedBy = user.name || user.email;
    return this.applicationsService.updateStatus(
      tenantId,
      id,
      status,
      reviewNotes,
      reviewedBy
    );
  }

  @Patch(':id/documents')
  async verifyDocument(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body()
    body: {
      docId: string;
      status: 'verified' | 'rejected';
      rejectionReason?: string;
      tenantId?: string;
    }
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    const reviewerName = user.name || user.email;
    return this.applicationsService.verifyDocument(tenantId, id, body, reviewerName);
  }

  @Post(':id/enroll')
  @HttpCode(HttpStatus.CREATED)
  async enrollStudent(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body()
    body: {
      sectionName?: string;
      rollNo?: string;
      academicSessionId?: string;
      tenantId?: string;
    }
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    const actorName = user.name || user.email;
    return this.applicationsService.enrollStudent(tenantId, id, body, actorName);
  }
}
