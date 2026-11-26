import { Controller, Get, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { SchoolsService } from './schools.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/master/schools')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Get()
  async findAll(@CurrentUser() user: JwtPayload) {
    // If Platform Super Admin, return all schools
    if (user.role === 'PLATFORM_SUPER_ADMIN' || user.userType === 'MASTER_ADMIN') {
      return this.schoolsService.findAll();
    }

    // Otherwise enforce strict tenant-level isolation: return only user's own tenant
    return this.schoolsService.findByTenant(user.tenantId, user.schoolCode);
  }

  @Post()
  @Roles('PLATFORM_SUPER_ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    return this.schoolsService.create(body);
  }
}
