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
import { FollowUpsService } from './follow-ups.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/admissions/follow-ups')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FollowUpsController {
  constructor(private readonly followUpsService: FollowUpsService) {}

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
  async findAll(@CurrentUser() user: JwtPayload, @Query('status') status?: string, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.resolveTenantId(user, queryTenantId);
    return this.followUpsService.findAll(tenantId, status);
  }

  @Get('enquiry/:enquiryId')
  async findByEnquiry(
    @CurrentUser() user: JwtPayload,
    @Param('enquiryId') enquiryId: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = this.resolveTenantId(user, queryTenantId);
    return this.followUpsService.findByEnquiry(tenantId, enquiryId);
  }

  @Post('enquiry/:enquiryId')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() user: JwtPayload,
    @Param('enquiryId') enquiryId: string,
    @Body() body: any
  ) {
    const tenantId = this.resolveTenantId(user, body.tenantId);
    return this.followUpsService.create(tenantId, enquiryId, body);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: any
  ) {
    const tenantId = this.resolveTenantId(user, body.tenantId);
    return this.followUpsService.update(tenantId, id, body);
  }
}

