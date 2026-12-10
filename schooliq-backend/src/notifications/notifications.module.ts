import { Global, Module } from '@nestjs/common';
import { EmailProviderService } from './email-provider.service.js';
import { EmailNotificationService } from './email-notification.service.js';
import {
  MasterNotificationsController,
  SchoolNotificationsController,
} from './notifications.controller.js';

@Global()
@Module({
  controllers: [MasterNotificationsController, SchoolNotificationsController],
  providers: [EmailProviderService, EmailNotificationService],
  exports: [EmailProviderService, EmailNotificationService],
})
export class NotificationsModule {}

