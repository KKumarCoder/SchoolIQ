import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SupportService } from './support.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

@Controller('api/master/tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PLATFORM_SUPER_ADMIN')
export class MasterTicketsController {
  constructor(private readonly supportService: SupportService) {}

  @Get()
  async listAll(
    @Query('status') status?: string,
    @Query('search') search?: string
  ) {
    return this.supportService.listAllForMaster({ status, search });
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.supportService.getTicketForMaster(id);
  }

  @Post(':id/messages')
  async reply(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.supportService.addMessageForMaster(user, id, body);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: any) {
    return this.supportService.updateStatusForMaster(id, body);
  }
}

