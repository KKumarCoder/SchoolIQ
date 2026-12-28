/**
 * DEV-ONLY GPS Webhook Test Script
 * Simulates an AIS-140 vendor webhook packet against your local SchoolIQ backend.
 * Usage:
 *   node scripts/test-gps-webhook.mjs <providerId> <imei> [webhookSecret]
 */
import crypto from 'node:crypto';

const [, , providerId, imei, secret = ''] = process.argv;
if (!providerId || !imei) {
  console.error('Usage: node scripts/test-gps-webhook.mjs <providerId> <imei> [webhookSecret]');
  process.exit(1);
}

const payload = {
  imei,
  packetId: `PKT-${Date.now()}`,
  latitude: 28.5921,
  longitude: 76.2653,
  speedKmh: 34.5,
  heading: 120,
  ignitionOn: true,
  batteryPct: 92,
  signalStrengthPct: 85,
  recordedAt: new Date().toISOString(),
};

const rawBody = JSON.stringify(payload);
const headers = { 'Content-Type': 'application/json' };
if (secret) {
  headers['x-gps-signature'] = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
}

const url = `http://localhost:4000/internal/gps/providers/${providerId}/webhook`;
const res = await fetch(url, { method: 'POST', headers, body: rawBody });
console.log('Status:', res.status);
console.log('Response:', await res.json());
