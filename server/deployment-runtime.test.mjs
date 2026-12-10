import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolve } from 'node:path'
import { configureDeployment } from './deployment-runtime.mjs'
import { createAppServer } from './app.mjs'

const config = {
  CODNBOTS_RUNTIME: 'account',
  CODNBOTS_ORIGIN: 'https://studio.example.test',
  CODNBOTS_ACCOUNT_ADAPTER: resolve('operator-adapter.mjs'),
}
const servers = []
afterEach(async () => {
  await Promise.all(servers.splice(0).map(s => new Promise(done => {
    s.close(done)
    s.closeAllConnections()
  })))
})
async function start(accountApi, getAiStatus = vi.fn()) {
  const server = createAppServer({ accountApi, getAiStatus, aiMode: 'demo' })
  await new Promise((done, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', done)
  })
  servers.push(server)
  return 'http://127.0.0.1:' + server.address().port
}
function fixture(overrides = {}) {
  const adapter = {
    query: vi.fn(async (sql) => {
      if (sql.includes('AS ready;')) return { rows: [{ ready: true }] }
      if (sql.startsWith('SELECT codnbots.issue_session')) return { rows: [{ issued: true }] }
      return { rows: [] }
    }),
    close: vi.fn(async () => {}),
    handleAuth: vi.fn(async ({ response }) => {
      response.writeHead(401)
      response.end()
    }),
    ...overrides,
  }
  const loadAdapter = vi.fn(async () => ({ createAdapter: async () => adapter }))
  return { adapter, loadAdapter }
}

describe('explicit deployment composition', () => {
  it('keeps demo mode credential-free and does not load an adapter', async () => {
    const { loadAdapter } = fixture()
    expect(await configureDeployment({ env: {}, loadAdapter })).toEqual({ mode: 'demo', accountApi: null })
    expect(loadAdapter).not.toHaveBeenCalled()
  })

  it.each([
    [{ CODNBOTS_RUNTIME: 'other' }, /Invalid CODNBOTS_RUNTIME/],
    [{ CODNBOTS_ORIGIN: 'http://studio.example.test' }, /HTTPS/],
    [{ CODNBOTS_ACCOUNT_ADAPTER: 'relative.mjs' }, /Absolute/],
    [{ CODNBOTS_SESSION_SECONDS: '1' }, /lifetime/],
    [{ CODNBOTS_WORKSPACE_DRAFTING: 'ai', AI_API_KEY: '', AI_BASE_URL: 'https://api.example.test/v1' }, /does not match/],
  ])('rejects invalid account configuration before loading code', async (change, error) => {
    const { loadAdapter } = fixture()
    await expect(configureDeployment({ env: { ...config, ...change }, loadAdapter })).rejects.toThrow(error)
    expect(loadAdapter).not.toHaveBeenCalled()
  })

  it('fails closed and cleans up when database connectivity fails', async () => {
    const { adapter, loadAdapter } = fixture({ query: vi.fn().mockRejectedValue(Error('private connection string')) })
    await expect(configureDeployment({ env: config, loadAdapter })).rejects.toThrow(/Account runtime initialization failed/)
    expect(adapter.close).toHaveBeenCalledOnce()
  })

  it('rejects an unsafe database role or missing migrations', async () => {
    const { adapter, loadAdapter } = fixture({ query: vi.fn().mockResolvedValue({ rows: [{ ready: false }] }) })
    await expect(configureDeployment({ env: config, loadAdapter })).rejects.toThrow(/Account runtime initialization failed/)
    expect(adapter.close).toHaveBeenCalledOnce()
  })

  it('reserves identity routes and denies public inference and provider probes', async () => {
    const { adapter, loadAdapter } = fixture()
    const runtime = await configureDeployment({ env: config, loadAdapter })
    try {
      const probe = vi.fn()
      const base = await start(runtime.accountApi, probe)
      expect((await fetch(base + '/api/account')).status).toBe(401)
      expect((await fetch(base + '/api/account/login')).status).toBe(401)
      expect(adapter.handleAuth).toHaveBeenCalledOnce()
      expect((await fetch(base + '/api/generate', { method: 'POST' })).status).toBe(403)
      expect((await fetch(base + '/api/ai/status')).status).toBe(403)
      expect(probe).not.toHaveBeenCalled()
    } finally { await runtime.close() }
  })

  it('denies session issuance on login and a second issuance on callback', async () => {
    const { adapter, loadAdapter } = fixture({
      handleAuth: vi.fn(async ({ pathname, response, issueSession }) => {
        const identity = { issuer: 'fixture', subject: 'user' }
        if (pathname === '/api/account/login') {
          await expect(issueSession(identity)).rejects.toThrow(/not permitted/)
        } else {
          await issueSession(identity)
          await expect(issueSession(identity)).rejects.toThrow(/not permitted/)
        }
        response.writeHead(204)
        response.end()
      }),
    })
    const runtime = await configureDeployment({ env: config, loadAdapter })
    try {
      const base = await start(runtime.accountApi)
      expect((await fetch(base + '/api/account/login')).status).toBe(204)
      expect((await fetch(base + '/api/account/callback')).status).toBe(204)
      expect(adapter.query.mock.calls.filter(([sql]) => sql.startsWith('SELECT codnbots.issue_session'))).toHaveLength(1)
    } finally { await runtime.close() }
  })

  it('allows only the trusted adapter to invoke session issuance', async () => {
    const { adapter, loadAdapter } = fixture({
      handleAuth: vi.fn(async ({ pathname, response, issueSession }) => {
        // Synthetic callback, not a production identity verifier.
        if (pathname !== '/api/account/callback') { response.writeHead(401); response.end(); return }
        const cookie = await issueSession({ issuer: 'verified-fixture', subject: 'fixture-user' })
        response.writeHead(204, { 'Set-Cookie': cookie })
        response.end()
      }),
    })
    const runtime = await configureDeployment({ env: config, loadAdapter })
    try {
      const base = await start(runtime.accountApi)
      const response = await fetch(base + '/api/account/callback')
      expect(response.status).toBe(204)
      expect(response.headers.get('set-cookie')).toMatch(/^__Host-codnbots_session=[a-f0-9]{64};/)
      expect(response.headers.get('set-cookie')).toContain('Secure')
      const issuance = adapter.query.mock.calls.find(([sql]) => sql.startsWith('SELECT codnbots.issue_session'))
      expect(issuance[1].slice(0, 2)).toEqual(['verified-fixture', 'fixture-user'])
      expect(issuance[1][2]).not.toBe(response.headers.get('set-cookie').split('=')[1].split(';')[0])
    } finally { await runtime.close() }
  })
})
