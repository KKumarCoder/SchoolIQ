import { Injectable } from '@nestjs/common';

export interface CachedVehicleLocation {
  tenantId: string;
  vehicleId: string;
  deviceId: string;
  imei: string;
  tripId: string | null;
  latitude: number;
  longitude: number;
  speedKmh: number;
  heading: number | null;
  ignitionOn: boolean | null;
  batteryPct: number | null;
  recordedAt: string;
  receivedAt: string;
}

/**
 * Fast latest-location cache for live bus tracking.
 * Uses in-memory Map by default (single-node safe); drop-in replaceable with Redis
 * when REDIS_URL is configured for multi-instance production scaling.
 */
@Injectable()
export class GpsLocationCacheService {
  private readonly store = new Map<string, CachedVehicleLocation>();

  private key(tenantId: string, vehicleId: string): string {
    return `${tenantId}:${vehicleId}`;
  }

  getLatest(tenantId: string, vehicleId: string): CachedVehicleLocation | null {
    return this.store.get(this.key(tenantId, vehicleId)) || null;
  }

  getAllForTenant(tenantId: string): CachedVehicleLocation[] {
    const prefix = `${tenantId}:`;
    const out: CachedVehicleLocation[] = [];
    for (const [k, v] of this.store.entries()) {
      if (k.startsWith(prefix)) {
        out.push(v);
      }
    }
    return out;
  }

  /**
   * Only overwrites cached location if incoming recordedAt is newer or equal.
   */
  setIfNewer(loc: CachedVehicleLocation): boolean {
    const k = this.key(loc.tenantId, loc.vehicleId);
    const existing = this.store.get(k);
    if (existing) {
      const existingTs = new Date(existing.recordedAt).getTime();
      const incomingTs = new Date(loc.recordedAt).getTime();
      if (incomingTs < existingTs) {
        return false;
      }
    }
    this.store.set(k, loc);
    return true;
  }
}
