import { Module } from '@nestjs/common';
import { GpsLocationCacheService } from './gps-location-cache.service.js';
import { TransportTrackingService } from './transport-tracking.service.js';
import {
  GpsWebhookInternalController,
  TransportTrackingController,
} from './transport-tracking.controller.js';

@Module({
  controllers: [TransportTrackingController, GpsWebhookInternalController],
  providers: [GpsLocationCacheService, TransportTrackingService],
  exports: [GpsLocationCacheService, TransportTrackingService],
})
export class TransportTrackingModule {}
