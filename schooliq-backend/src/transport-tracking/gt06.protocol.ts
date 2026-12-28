/**
 * GT06 / Concox binary GPS protocol parser & ACK builder.
 * Handles framing (0x78 0x78 ... 0x0D 0x0A), CRC-ITU-16, Login (0x01),
 * Heartbeat (0x13), and Location packets (0x12 / 0x22).
 */

export type Gt06ParsedPacket =
  | {
      type: 'LOGIN';
      protocol: number;
      serial: number;
      imei: string;
    }
  | {
      type: 'HEARTBEAT';
      protocol: number;
      serial: number;
      batteryPct?: number;
      signalStrengthPct?: number;
    }
  | {
      type: 'LOCATION';
      protocol: number;
      serial: number;
      latitude: number;
      longitude: number;
      speedKmh: number;
      heading?: number;
      recordedAt: Date;
      rawHex: string;
    }
  | {
      type: 'UNKNOWN';
      protocol: number;
      serial: number;
      rawHex: string;
    };

/**
 * Standard CRC-ITU-16 (X.25 / CCITT) used by GT06/Concox devices.
 */
export function crcItu16(data: Buffer): number {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0x8408;
      } else {
        crc = crc >>> 1;
      }
    }
  }
  return (~crc) & 0xffff;
}

/**
 * Builds a valid GT06 ACK packet: 78 78 05 <protocol> <serialHi> <serialLo> <crcHi> <crcLo> 0D 0A
 */
export function buildGt06Ack(protocol: number, serial: number): Buffer {
  const body = Buffer.from([
    0x05,
    protocol & 0xff,
    (serial >> 8) & 0xff,
    serial & 0xff,
  ]);
  const crc = crcItu16(body);
  return Buffer.concat([
    Buffer.from([0x78, 0x78]),
    body,
    Buffer.from([(crc >> 8) & 0xff, crc & 0xff, 0x0d, 0x0a]),
  ]);
}

/**
 * Extracts complete 0x78 0x78 ... 0x0D 0x0A frames from a TCP stream buffer.
 */
export function extractGt06Frames(buffer: Buffer): {
  frames: Buffer[];
  remainder: Buffer;
} {
  const frames: Buffer[] = [];
  let offset = 0;

  while (offset + 5 <= buffer.length) {
    // Seek start bytes 0x78 0x78
    if (buffer[offset] !== 0x78 || buffer[offset + 1] !== 0x78) {
      offset++;
      continue;
    }

    const lengthByte = buffer[offset + 2];
    const totalLen = lengthByte + 5; // 2 start + 1 len + len body + 2 stop

    if (offset + totalLen > buffer.length) {
      // Wait for more bytes from TCP stream
      break;
    }

    const frame = buffer.subarray(offset, offset + totalLen);
    if (frame[totalLen - 2] === 0x0d && frame[totalLen - 1] === 0x0a) {
      frames.push(Buffer.from(frame));
      offset += totalLen;
    } else {
      // Malformed frame, skip start byte and resync
      offset++;
    }
  }

  return { frames, remainder: buffer.subarray(offset) };
}

function decodeBcdImei(bytes: Buffer): string {
  const hex = bytes.toString('hex');
  // Standard GT06 IMEI is 15 digits packed in 8 bytes with leading '0'
  return hex.length === 16 && hex.startsWith('0') ? hex.slice(1) : hex;
}

export function parseGt06Frame(frame: Buffer): Gt06ParsedPacket | null {
  if (frame.length < 10) return null;
  if (frame[0] !== 0x78 || frame[1] !== 0x78) return null;

  const protocol = frame[3];
  const serial = frame.readUInt16BE(frame.length - 6);

  // 0x01 Login Packet
  if (protocol === 0x01 && frame.length >= 18) {
    const imei = decodeBcdImei(frame.subarray(4, 12));
    return { type: 'LOGIN', protocol, serial, imei };
  }

  // 0x13 Heartbeat / Status Packet
  if (protocol === 0x13) {
    const voltageLevel = frame.length >= 7 ? frame[5] : undefined;
    const gsmLevel = frame.length >= 8 ? frame[6] : undefined;
    const batteryPct =
      voltageLevel !== undefined ? Math.min(100, Math.round((voltageLevel / 6) * 100)) : undefined;
    const signalStrengthPct =
      gsmLevel !== undefined ? Math.min(100, Math.round((gsmLevel / 4) * 100)) : undefined;
    return {
      type: 'HEARTBEAT',
      protocol,
      serial,
      batteryPct,
      signalStrengthPct,
    };
  }

  // 0x12 or 0x22 Location Packet
  if ((protocol === 0x12 || protocol === 0x22) && frame.length >= 28) {
    const year = 2000 + frame[4];
    const month = frame[5];
    const day = frame[6];
    const hour = frame[7];
    const minute = frame[8];
    const second = frame[9];

    const rawDate = new Date(Date.UTC(year, Math.max(0, month - 1), day, hour, minute, second));
    const recordedAt = Number.isNaN(rawDate.getTime()) ? new Date() : rawDate;

    const rawLat = frame.readUInt32BE(11);
    const rawLng = frame.readUInt32BE(15);
    const speedKmh = frame[19];
    const courseStatus = frame.readUInt16BE(20);

    // Bit 10 (0x0400): 1 = North, 0 = South
    const isNorth = (courseStatus & 0x0400) !== 0;
    // Bit 11 (0x0800): 0 = East, 1 = West
    const isWest = (courseStatus & 0x0800) !== 0;
    const heading = courseStatus & 0x03ff;

    let latitude = rawLat / 1_800_000;
    let longitude = rawLng / 1_800_000;
    if (!isNorth) latitude = -latitude;
    if (isWest) longitude = -longitude;

    return {
      type: 'LOCATION',
      protocol,
      serial,
      latitude,
      longitude,
      speedKmh,
      heading,
      recordedAt,
      rawHex: frame.toString('hex'),
    };
  }

  return {
    type: 'UNKNOWN',
    protocol,
    serial,
    rawHex: frame.toString('hex'),
  };
}
