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
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/admissions/pipeline')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PipelineController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  private resolveTenantId(user: JwtPayload, explicitTenantId?: string): string {
    if (user.role === 'PLATFORM_SUPER_ADMIN' || user.userType === 'MASTER_ADMIN') {
      return explicitTenantId || user.tenantId || 'DEFAULT-TENANT';
    }
    if (!user.tenantId) {
      throw new BadRequestException('User is not associated with an active school tenant.');
    }
    return user.tenantId;
  }

  @Get()
  async getPipeline(@CurrentUser() user: JwtPayload, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.resolveTenantId(user, queryTenantId);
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
    const tenantId = this.resolveTenantId(user, bodyTenantId);
    return this.enquiriesService.updatePipelineStage(tenantId, id, stage);
  }
}

