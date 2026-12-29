import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { VoiceAiService, type VoiceActionPayload } from './voice-ai.service.js';

@Controller('api/v1/voice-ai')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VoiceAiController {
  constructor(private readonly service: VoiceAiService) {}

  @Get('status')
  async status(@CurrentUser() user: JwtPayload) {
    return this.service.getStatus(user);
  }

  @Post('command')
  @HttpCode(HttpStatus.OK)
  async command(@CurrentUser() user: JwtPayload, @Body() body: { text?: string }) {
    return this.service.processCommand(user, String(body?.text || ''));
  }

  @Post('confirm')
  @HttpCode(HttpStatus.OK)
  async confirm(@CurrentUser() user: JwtPayload, @Body() body: { payload: VoiceActionPayload }) {
    return this.service.executeConfirmedAction(user, body?.payload);
  }
}
