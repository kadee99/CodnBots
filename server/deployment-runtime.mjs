import { isAbsolute } from 'node:path'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { createAccountRuntime } from './account-runtime.mjs'
import { createAiProvider, getAiProviderMode } from './ai-provider.mjs'

const readinessSql = readFileSync(new URL('../db/runtime-readiness.sql', import.meta.url), 'utf8')

// Only operator-controlled configuration is accepted; never load an adapter
// named by a browser request. The adapter must be reviewed by the deployer.
export async function configureDeployment({
  env = process.env,
  loadAdapter = path => import(pathToFileURL(path).href),
} = {}) {
  const mode = env.CODNBOTS_RUNTIME ?? 'demo'
  if (!['demo', 'account'].includes(mode)) throw new Error('Invalid CODNBOTS_RUNTIME.')
  if (mode === 'demo') return { mode, accountApi: null }
  const origin = env.CODNBOTS_ORIGIN
  let url
  try { url = new URL(origin) } catch { throw new Error('Exact HTTPS CODNBOTS_ORIGIN required.') }
  if (url.protocol !== 'https:' || url.origin !== origin) throw new Error('Exact HTTPS CODNBOTS_ORIGIN required.')
  const adapterPath = env.CODNBOTS_ACCOUNT_ADAPTER
  if (!adapterPath || !isAbsolute(adapterPath)) throw new Error('Absolute account adapter path required.')
  const draftMode = env.CODNBOTS_WORKSPACE_DRAFTING ?? 'disabled'
  if (!['disabled', 'demo', 'ai'].includes(draftMode)) throw new Error('Invalid workspace drafting mode.')
  const lifetimeSeconds = Number(env.CODNBOTS_SESSION_SECONDS ?? 1800)
  if (!Number.isInteger(lifetimeSeconds) || lifetimeSeconds < 60 || lifetimeSeconds > 28800) throw new Error('Invalid session lifetime.')
  const aiOptions = { apiKey: env.AI_API_KEY ?? '', baseUrl: env.AI_BASE_URL ?? '', model: env.AI_MODEL || undefined }
  if (draftMode !== 'disabled' && getAiProviderMode(aiOptions) !== draftMode) throw new Error('Workspace drafting configuration does not match requested mode.')
  const drafting = draftMode === 'disabled' ? null : { mode: draftMode, generateDraft: createAiProvider(aiOptions) }
  let module
  try { module = await loadAdapter(adapterPath) } catch { throw new Error('Account adapter could not be loaded.') }
  if (typeof module.createAdapter !== 'function') throw new Error('Account adapter must export createAdapter.')
  let adapter
  try { adapter = await module.createAdapter({ origin }) } catch { throw new Error('Account adapter initialization failed.') }
  if (typeof adapter?.query !== 'function' || typeof adapter?.handleAuth !== 'function' || typeof adapter?.close !== 'function') {
    if (typeof adapter?.close === 'function') { try { await adapter.close() } catch { /* Do not expose adapter errors. */ } }
    throw new Error('Account adapter requires query, handleAuth and close.')
  }
  try {
    // Verify the required function grants and reject direct access to application tables.
    const probe = await adapter.query(readinessSql, [])
    if (probe?.rows?.[0]?.ready !== true) throw new Error('Invalid database readiness response.')
    const runtime = createAccountRuntime({ query: (sql, parameters) => adapter.query(sql, parameters), origin, lifetimeSeconds, drafting })
    const accountApi = async context => {
      if (context.pathname === '/api/account') context.response.setHeader('X-CodnBots-Sign-In', 'enabled')
      if (!['/api/account/login', '/api/account/callback'].includes(context.pathname)) return runtime.accountApi(context)
      context.response.setHeader('Cache-Control', 'no-store')
      context.response.setHeader('Referrer-Policy', 'no-referrer')
      let issued = false
      try {
        // Adapter owns the provider flow, including state, PKCE, nonce and
        // verified claims. No public endpoint accepts issuer/subject directly.
        await adapter.handleAuth({
          request: context.request,
          pathname: context.pathname,
          response: context.response,
          issueSession: async identity => {
            if (context.pathname !== '/api/account/callback' || issued) throw new Error('Session issuance not permitted.')
            issued = true
            return runtime.sessionService.issueAfterVerifiedIdentity(identity, context.request)
          },
        })
        if (!context.response.writableEnded) {
          if (context.response.headersSent) context.response.destroy()
          else context.sendJson(503, { error: 'Identity service unavailable.' })
        }
      } catch {
        if (context.response.headersSent) context.response.destroy()
        else context.sendJson(503, { error: 'Identity service unavailable.' })
      }
      return true
    }
    return { mode, accountApi, close: async () => adapter.close() }
  } catch {
    try { await adapter.close() } catch { /* Do not expose adapter errors. */ }
    throw new Error('Account runtime initialization failed. Verify database connectivity and configuration.')
  }
}
