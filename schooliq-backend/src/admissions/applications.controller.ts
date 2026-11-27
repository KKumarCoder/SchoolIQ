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
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/admissions/applications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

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
  async findAll(@CurrentUser() user: JwtPayload, @Query() query: any) {
    const tenantId = this.resolveTenantId(user, query.tenantId);
    return this.applicationsService.findAll(tenantId, query);
  }

  @Get(':id')
  async findById(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.resolveTenantId(user, queryTenantId);
    return this.applicationsService.findById(tenantId, id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = this.resolveTenantId(user, body.tenantId);
    return this.applicationsService.create(tenantId, body);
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
    const tenantId = this.resolveTenantId(user, bodyTenantId);
    const reviewedBy = user.name || user.email;
    return this.applicationsService.updateStatus(tenantId, id, status, reviewNotes, reviewedBy);
  }
}

