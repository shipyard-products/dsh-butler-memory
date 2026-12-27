export function sanitizeTenantId(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '_')
  if (!s || s === '.' || s === '..') throw new Error('invalid tenant_id')
  return s
}

/**
 * Builds isolated environment variables for the Butler Memory PostgreSQL MCP bridge
 * so each tenant's memories are strictly scoped by tenant_id / schema namespace.
 */
export function buildTenantMemoryEnv(env = process.env, tenantOverride) {
  const rawTenant = tenantOverride || env.XWORKMATE_TENANT_ID || env.BUTLER_MEMORY_TENANT_ID || 'default'
  const tenantId = sanitizeTenantId(rawTenant)
  const databaseUrl = (env.BUTLER_MEMORY_DATABASE_URL || env.XWORKMATE_MEMORY_DATABASE_URL || '').trim()
  return {
    ...env,
    BUTLER_MEMORY_TENANT_ID: tenantId,
    BUTLER_MEMORY_NAMESPACE: `tenant:${tenantId}`,
    ...(databaseUrl ? { BUTLER_MEMORY_DATABASE_URL: databaseUrl } : {}),
  }
}

export function scopeMemoryToolArgs(args, tenantId) {
  const safeTenant = sanitizeTenantId(tenantId)
  return {
    ...(args && typeof args === 'object' ? args : {}),
    tenant_id: safeTenant,
    namespace: `tenant:${safeTenant}`,
  }
}
