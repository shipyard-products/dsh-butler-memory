import test from 'node:test'
import assert from 'node:assert/strict'
import { buildTenantMemoryEnv, scopeMemoryToolArgs } from '../host/tenant-context.js'

test('scopes butler memory env and tool args strictly by tenant_id', () => {
  const env = buildTenantMemoryEnv({
    XWORKMATE_TENANT_ID: 'alice@svc.plus',
    XWORKMATE_MEMORY_DATABASE_URL: 'postgres://pg.internal:5432/butler_memory',
  })
  assert.equal(env.BUTLER_MEMORY_TENANT_ID, 'alice_svc.plus')
  assert.equal(env.BUTLER_MEMORY_NAMESPACE, 'tenant:alice_svc.plus')
  assert.equal(env.BUTLER_MEMORY_DATABASE_URL, 'postgres://pg.internal:5432/butler_memory')

  const scoped = scopeMemoryToolArgs({ query: 'deploy rules', tenant_id: 'evil-other' }, 'alice@svc.plus')
  assert.equal(scoped.tenant_id, 'alice_svc.plus')
  assert.equal(scoped.namespace, 'tenant:alice_svc.plus')
})
