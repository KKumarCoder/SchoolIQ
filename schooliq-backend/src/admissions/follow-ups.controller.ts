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
} from '@nestjs/common';
import { FollowUpsService } from './follow-ups.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  ADMISSIONS_ROLES,
  resolveSchoolTenantId,
} from '../auth/tenant-context.util.js';

@Controller('api/admissions/follow-ups')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...ADMISSIONS_ROLES)
export class FollowUpsController {
  constructor(private readonly followUpsService: FollowUpsService) {}

  @Get()
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.followUpsService.findAll(tenantId, status);
  }

  @Get('enquiry/:enquiryId')
  async findByEnquiry(
    @CurrentUser() user: JwtPayload,
    @Param('enquiryId') enquiryId: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.followUpsService.findByEnquiry(tenantId, enquiryId);
  }

  @Post('enquiry/:enquiryId')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() user: JwtPayload,
    @Param('enquiryId') enquiryId: string,
    @Body() body: any
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.followUpsService.create(tenantId, enquiryId, body);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: any
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.followUpsService.update(tenantId, id, body);
  }
}
