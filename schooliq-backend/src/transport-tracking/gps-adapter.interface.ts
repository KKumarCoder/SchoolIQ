export interface NormalizedGpsPosition {
  imei: string;
  packetId?: string;
  latitude: number;
  longitude: number;
  speedKmh: number;
  heading?: number;
  altitudeM?: number;
  accuracyM?: number;
  ignitionOn?: boolean;
  batteryPct?: number;
  signalStrengthPct?: number;
  recordedAt: Date;
  rawPayload: unknown;
}

export interface DeviceHealthReport {
  imei: string;
  isOnline: boolean;
  batteryPct?: number;
  signalStrengthPct?: number;
  powerConnected?: boolean;
  gpsFixed?: boolean;
  checkedAt: Date;
  diagnosticJson?: unknown;
}

export interface GpsProviderAdapter {
  readonly code: string;
  validateRequest(
    rawBody: string,
    headers: Record<string, string | string[] | undefined>,
    secret?: string | null
  ): Promise<boolean>;
  normalizePosition(payload: unknown): NormalizedGpsPosition;
  processEvent(payload: unknown): Promise<{
    eventType?: string;
    severity?: 'INFO' | 'WARNING' | 'CRITICAL';
    title?: string;
    message?: string;
  } | null>;
  getDeviceHealth(imei: string): Promise<DeviceHealthReport>;
}

/**
 * Validates standard WGS-84 GPS coordinates.
 */
export function isValidCoordinate(lat: unknown, lng: unknown): boolean {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return false;
  if (latNum < -90 || latNum > 90) return false;
  if (lngNum < -180 || lngNum > 180) return false;
  if (latNum === 0 && lngNum === 0) return false;
  return true;
}
