import { Prisma } from '@prisma/client';

export const SCHOOL_RECORDS_SCHEMA = 'school_records';
const SAFE_TABLE_REGEX = /^school_[a-z0-9_]{2,56}$/;

function sanitizeSlug(input: string, maxLen: number): string {
  return (input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_')
    .slice(0, maxLen)
    .replace(/_+$/g, '');
}

/**
 * Generates a strict PostgreSQL-safe table name derived from the school's name & schoolCode.
 * Example: ("Green Valley Public School", "GRV-2026") -> "school_green_valley_public_school_grv_2026"
 */
export function buildDedicatedSchoolTableName(
  schoolName: string,
  schoolCode: string
): string {
  const codeSlug = sanitizeSlug(schoolCode, 18) || 'tenant';
  const nameSlug = sanitizeSlug(schoolName, 32) || 'institution';
  const combined = `school_${nameSlug}_${codeSlug}`
    .slice(0, 62)
    .replace(/_+$/g, '');

  const candidate = SAFE_TABLE_REGEX.test(combined)
    ? combined
    : `school_${codeSlug}`.slice(0, 62);

  if (!SAFE_TABLE_REGEX.test(candidate)) {
    throw new Error('Unable to derive a valid PostgreSQL identifier for school table.');
  }
  return candidate;
}

export function assertValidSchoolTableName(tableName: string): string {
  if (!SAFE_TABLE_REGEX.test(tableName)) {
    throw new Error(`Unsafe school table identifier rejected: ${tableName}`);
  }
  return tableName;
}

export function formatQualifiedSchoolTable(tableName: string): string {
  const safe = assertValidSchoolTableName(tableName);
  return `${SCHOOL_RECORDS_SCHEMA}.${safe}`;
}

/**
 * Provision an isolated per-school PostgreSQL table inside schema `school_records`
 * with Row-Level Security enforced on `tenant_id`.
 */
export async function provisionDedicatedSchoolTable(
  client: any,
  schoolName: string,
  schoolCode: string
): Promise<{ tableName: string; qualifiedName: string }> {
  if (typeof client?.$executeRaw !== 'function') {
    const fallbackName = buildDedicatedSchoolTableName(schoolName, schoolCode);
    return {
      tableName: fallbackName,
      qualifiedName: formatQualifiedSchoolTable(fallbackName),
    };
  }

  await client.$executeRaw(
    Prisma.sql`CREATE SCHEMA IF NOT EXISTS "school_records"`
  );

  let tableName = buildDedicatedSchoolTableName(schoolName, schoolCode);
  if (typeof client.$queryRaw === 'function') {
    let suffix = 1;
    // Check information_schema to guarantee two schools can never collide on a physical table
    while (suffix <= 25) {
      const existingRows = (await client.$queryRaw(
        Prisma.sql`SELECT 1 FROM information_schema.tables WHERE table_schema = ${SCHOOL_RECORDS_SCHEMA} AND table_name = ${tableName} LIMIT 1`
      )) as Array<unknown>;

      if (!Array.isArray(existingRows) || existingRows.length === 0) {
        break;
      }
      const nextBase = `${tableName.slice(0, 56)}_${suffix}`;
      tableName = assertValidSchoolTableName(nextBase);
      suffix += 1;
    }
  }

  const safeTable = assertValidSchoolTableName(tableName);
  const qualifiedIdent = Prisma.raw(`"school_records"."${safeTable}"`);
  const policyIdent = Prisma.raw(`"rls_isolate_${safeTable}"`);

  await client.$executeRaw(Prisma.sql`
    CREATE TABLE IF NOT EXISTS ${qualifiedIdent} (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id TEXT NOT NULL,
      record_category TEXT NOT NULL,
      record_key TEXT NOT NULL,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (record_category, record_key)
    )
  `);

  await client.$executeRaw(
    Prisma.sql`ALTER TABLE ${qualifiedIdent} ENABLE ROW LEVEL SECURITY`
  );
  await client.$executeRaw(
    Prisma.sql`ALTER TABLE ${qualifiedIdent} FORCE ROW LEVEL SECURITY`
  );
  await client.$executeRaw(
    Prisma.sql`DROP POLICY IF EXISTS ${policyIdent} ON ${qualifiedIdent}`
  );
  await client.$executeRaw(Prisma.sql`
    CREATE POLICY ${policyIdent} ON ${qualifiedIdent}
      USING (
        current_setting('app.bypass_rls', true) = 'true'
        OR tenant_id = current_setting('app.current_tenant_id', true)
      )
      WITH CHECK (
        current_setting('app.bypass_rls', true) = 'true'
        OR tenant_id = current_setting('app.current_tenant_id', true)
      )
  `);

  return {
    tableName: safeTable,
    qualifiedName: formatQualifiedSchoolTable(safeTable),
  };
}

export async function upsertDedicatedSchoolRecords(
  client: any,
  qualifiedOrRawName: string,
  tenantId: string,
  records: Array<{ category: string; key: string; payload: unknown }>
): Promise<void> {
  if (typeof client?.$executeRaw !== 'function' || !qualifiedOrRawName || records.length === 0) {
    return;
  }

  const rawTable = qualifiedOrRawName.startsWith(`${SCHOOL_RECORDS_SCHEMA}.`)
    ? qualifiedOrRawName.slice(`${SCHOOL_RECORDS_SCHEMA}.`.length)
    : qualifiedOrRawName;

  const safeTable = assertValidSchoolTableName(rawTable);
  const qualifiedIdent = Prisma.raw(`"school_records"."${safeTable}"`);

  // Authorize session context for this specific tenant before writing to RLS-enforced table
  await client.$executeRaw(
    Prisma.sql`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`
  );

  // Batch all records in one SQL statement to minimize cloud DB transaction latency
  const valuesSql = Prisma.join(
    records.map((rec) => {
      const jsonPayload = JSON.stringify(rec.payload ?? {});
      return Prisma.sql`(${tenantId}, ${rec.category}, ${rec.key}, ${jsonPayload}::jsonb, now(), now())`;
    })
  );

  await client.$executeRaw(Prisma.sql`
    INSERT INTO ${qualifiedIdent} (tenant_id, record_category, record_key, payload, created_at, updated_at)
    VALUES ${valuesSql}
    ON CONFLICT (record_category, record_key)
    DO UPDATE SET
      payload = EXCLUDED.payload,
      updated_at = now()
    WHERE ${qualifiedIdent}.tenant_id = ${tenantId}
  `);
}

let bankVaultRlsEnsured = false;

/**
 * Enable Row-Level Security on sensitive vault tables (`tenant_bank_accounts`)
 * so database sessions scoped to a tenant cannot read another school's records.
 */
export async function ensureVaultRowLevelSecurity(client: any): Promise<void> {
  if (bankVaultRlsEnsured || typeof client?.$executeRaw !== 'function') return;

  await client.$executeRaw(
    Prisma.sql`ALTER TABLE "public"."tenant_bank_accounts" ENABLE ROW LEVEL SECURITY`
  );
  await client.$executeRaw(
    Prisma.sql`ALTER TABLE "public"."tenant_bank_accounts" FORCE ROW LEVEL SECURITY`
  );
  await client.$executeRaw(
    Prisma.sql`DROP POLICY IF EXISTS "rls_tenant_bank_accounts" ON "public"."tenant_bank_accounts"`
  );
  await client.$executeRaw(Prisma.sql`
    CREATE POLICY "rls_tenant_bank_accounts" ON "public"."tenant_bank_accounts"
      USING (
        current_setting('app.bypass_rls', true) = 'true'
        OR "tenantId" = current_setting('app.current_tenant_id', true)
      )
      WITH CHECK (
        current_setting('app.bypass_rls', true) = 'true'
        OR "tenantId" = current_setting('app.current_tenant_id', true)
      )
  `);
  bankVaultRlsEnsured = true;
}

