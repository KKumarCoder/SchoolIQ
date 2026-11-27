import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { EnquiriesService } from './enquiries.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/admissions/enquiries')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnquiriesController {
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
  async findAll(@CurrentUser() user: JwtPayload, @Query() query: any) {
    const tenantId = this.resolveTenantId(user, query.tenantId);
    return this.enquiriesService.findAll(tenantId, query);
  }

  @Get(':id')
  async findById(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.resolveTenantId(user, queryTenantId);
    return this.enquiriesService.findById(tenantId, id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = this.resolveTenantId(user, body.tenantId);
    return this.enquiriesService.create(tenantId, body);
  }

  @Patch(':id')
  async update(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() body: any) {
    const tenantId = this.resolveTenantId(user, body.tenantId);
    return this.enquiriesService.update(tenantId, id, body);
  }

  @Delete(':id')
  async delete(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Query('tenantId') queryTenantId?: string) {
    const tenantId = this.resolveTenantId(user, queryTenantId);
    return this.enquiriesService.delete(tenantId, id);
  }
}

