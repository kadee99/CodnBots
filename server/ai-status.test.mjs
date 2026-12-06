import { describe, expect, it, vi } from 'vitest'
import { createAiProviderStatus } from './ai-provider.mjs'

const config = {
  apiKey: 'test-only-placeholder',
  baseUrl: 'https://provider.example.test/v1/',
  model: 'test-model',
}

describe('AI provider readiness', () => {
  it('does not contact an unconfigured provider', async () => {
    const fetchImpl = vi.fn()
    const getStatus = createAiProviderStatus({ ...config, apiKey: '', fetchImpl })
    expect(await getStatus()).toEqual({ mode: 'demo', status: 'not-configured' })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('checks the configured model with server-side authorization and no redirects', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: [{ id: 'test-model' }, { id: 'other-model' }],
    })))
    const getStatus = createAiProviderStatus({ ...config, fetchImpl })
    expect(await getStatus()).toEqual({ mode: 'ai', status: 'model-listed' })
    const [url, options] = fetchImpl.mock.calls[0]
    expect(url).toBe('https://provider.example.test/v1/models')
    expect(options.method).toBe('GET')
    expect(options.headers.Authorization).toBe('Bearer test-only-placeholder')
    expect(options.redirect).toBe('error')
  })

  it.each([
    [200, { data: [{ id: 'other-model' }] }, 'model-not-listed'],
    [200, { data: [{ id: 123 }] }, 'unverified'],
    [200, { unexpected: true }, 'unverified'],
    [401, { error: 'private provider message' }, 'unauthorized'],
    [403, { error: 'private provider message' }, 'unauthorized'],
    [404, {}, 'unverified'],
    [405, {}, 'unverified'],
    [503, {}, 'unavailable'],
  ])('normalizes HTTP %s without exposing provider data', async (status, body, expected) => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
    const getStatus = createAiProviderStatus({ ...config, fetchImpl })
    expect(await getStatus()).toEqual({ mode: 'ai', status: expected })
  })

  it('handles connection failures and timeouts without exposing error details', async () => {
    const fetchImpl = vi.fn()
      .mockRejectedValueOnce(new Error('private endpoint'))
      .mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'))
    const getStatus = createAiProviderStatus({ ...config, fetchImpl })
    expect(await getStatus()).toEqual({ mode: 'ai', status: 'unavailable' })
    expect(await getStatus()).toEqual({ mode: 'ai', status: 'unavailable' })
  })

  it('handles a provider returning non-JSON without claiming readiness', async () => {
    const getStatus = createAiProviderStatus({
      ...config,
      fetchImpl: vi.fn().mockResolvedValue(new Response('not json')),
    })
    expect(await getStatus()).toEqual({ mode: 'ai', status: 'unverified' })
  })
})
