import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { EnquiriesService } from './enquiries.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  ADMISSIONS_ROLES,
  resolveSchoolTenantId,
} from '../auth/tenant-context.util.js';

@Controller('api/admissions/pipeline')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...ADMISSIONS_ROLES)
export class PipelineController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Get()
  async getPipeline(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, queryTenantId);
    return this.enquiriesService.getPipeline(tenantId);
  }

  @Patch(':id/stage')
  async updateStage(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body('stage') stage: string,
    @Body('tenantId') bodyTenantId?: string
  ) {
    if (!stage) {
      throw new BadRequestException('Field "stage" is required.');
    }
    const tenantId = resolveSchoolTenantId(user, bodyTenantId);
    return this.enquiriesService.updatePipelineStage(tenantId, id, stage);
  }
}
