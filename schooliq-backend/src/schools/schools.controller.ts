import {
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { SchoolsService } from './schools.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/master/schools')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PLATFORM_SUPER_ADMIN')
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Get()
  async findAll() {
    return this.schoolsService.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    return this.schoolsService.create(body);
  }

  @Patch(':id')
  async updateSchool(
    @CurrentUser() actor: JwtPayload,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.schoolsService.updateSchool(id, body, actor);
  }

  @Patch(':id/modules')
  async updateModules(
    @CurrentUser() actor: JwtPayload,
    @Param('id') id: string,
    @Body() body: { enabledModules?: string[] }
  ) {
    return this.schoolsService.updateModules(id, body?.enabledModules || [], actor);
  }
}
