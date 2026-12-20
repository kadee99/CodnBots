import { createServer } from 'node:http'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAppServer } from './app.mjs'
import { createAiProvider, createAiProviderStatus } from './ai-provider.mjs'

const request = {
  prompt: 'Explain what a distance sensor does',
  context: 'Grade 7. Robotics. Prior lessons covered motors.',
  sectionTitle: 'The big idea',
}

const runningServers = []

async function listen(server) {
  server.listen(0, '127.0.0.1')
  await new Promise((resolveListen, rejectListen) => {
    server.once('listening', resolveListen)
    server.once('error', rejectListen)
  })
  runningServers.push(server)
  return `http://127.0.0.1:${server.address().port}`
}

afterEach(async () => {
  await Promise.all(
    runningServers.splice(0).map(
      (server) =>
        new Promise((resolveClose, rejectClose) => {
          server.close((error) => (error ? rejectClose(error) : resolveClose()))
          server.closeAllConnections()
        }),
    ),
  )
})

describe('CodnBots API routes', () => {
  it('reports the configured mode without exposing configuration', async () => {
    const app = createAppServer({
      generateDraft: vi.fn(),
      aiMode: 'demo',
      outputDirectory: 'missing-build',
    })
    const baseUrl = await listen(app)

    const response = await fetch(`${baseUrl}/api/health`)

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('DENY')
    expect(response.headers.get('referrer-policy')).toBe('no-referrer')
    expect(response.headers.get('cross-origin-resource-policy')).toBe('same-origin')
    expect(await response.json()).toEqual({ mode: 'demo' })
  })

  it('probes a local provider on demand and recovers without restarting CodnBots', async () => {
    let online = false
    let providerCalls = 0
    const mockLocalModel = createServer((requestMessage, response) => {
      providerCalls += 1
      expect(requestMessage.url).toBe('/v1/models')
      expect(requestMessage.headers.authorization).toBeUndefined()
      response.writeHead(online ? 200 : 503, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ data: online ? [{ id: 'local-model' }] : [] }))
    })
    const providerUrl = await listen(mockLocalModel)
    const getAiStatus = createAiProviderStatus({
      apiKey: '',
      baseUrl: `${providerUrl}/v1`,
      model: 'local-model',
      timeoutMs: 1_000,
    })
    const appUrl = await listen(createAppServer({ aiMode: 'ai', getAiStatus }))

    expect(await (await fetch(`${appUrl}/api/health`)).json()).toEqual({ mode: 'ai' })
    expect(providerCalls).toBe(0)
    const offline = await fetch(`${appUrl}/api/ai/status`)
    expect(offline.status).toBe(200)
    expect(offline.headers.get('cache-control')).toBe('no-store')
    expect(await offline.json()).toEqual({ mode: 'ai', status: 'unavailable' })

    online = true
    const available = await fetch(`${appUrl}/api/ai/status`)
    expect(await available.json()).toEqual({ mode: 'ai', status: 'model-listed' })
    expect(providerCalls).toBe(2)
    expect((await fetch(`${appUrl}/api/ai/status`, { method: 'POST' })).status).toBe(405)
    expect(providerCalls).toBe(2)
  })

  it('returns a generated draft through the HTTP API', async () => {
    const generateDraft = vi.fn().mockResolvedValue({ content: 'A robot uses clues from its sensors.', mode: 'demo' })
    const baseUrl = await listen(createAppServer({ generateDraft }))

    const response = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ content: 'A robot uses clues from its sensors.', mode: 'demo' })
    expect(generateDraft).toHaveBeenCalledWith(request)
  })

  it('rejects malformed, oversized, and wrong-method requests with client errors', async () => {
    const generateDraft = vi.fn()
    const baseUrl = await listen(createAppServer({ generateDraft, maxRequestBytes: 64 }))
    const malformed = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      body: '{',
    })
    const oversized = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      body: JSON.stringify({ prompt: 'x'.repeat(100) }),
    })
    const wrongMethod = await fetch(`${baseUrl}/api/generate`)
    const unknownApi = await fetch(`${baseUrl}/api/not-a-route`)

    expect(malformed.status).toBe(400)
    expect(await malformed.json()).toEqual({ error: 'Request body must be valid JSON.' })
    expect(oversized.status).toBe(413)
    expect(await oversized.json()).toEqual({ error: 'Request body is too large.' })
    expect(wrongMethod.status).toBe(405)
    expect(unknownApi.status).toBe(404)
    expect(generateDraft).not.toHaveBeenCalled()
  })

  it('integrates the API with an unauthenticated local OpenAI-compatible model server', async () => {
    let providerRequest
    const mockLocalModel = createServer(async (requestMessage, response) => {
      const chunks = []
      for await (const chunk of requestMessage) chunks.push(chunk)
      providerRequest = {
        authorization: requestMessage.headers.authorization,
        path: requestMessage.url,
        body: JSON.parse(Buffer.concat(chunks).toString('utf8')),
      }
      response.writeHead(200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({
        choices: [{ message: { content: 'A distance sensor helps a robot notice what is nearby.' } }],
      }))
    })
    const modelUrl = await listen(mockLocalModel)
    const generateDraft = createAiProvider({
      apiKey: '',
      baseUrl: `${modelUrl}/v1`,
      model: 'local-robotics-model',
      timeoutMs: 1_000,
    })
    const appUrl = await listen(createAppServer({
      generateDraft,
      aiMode: 'ai',
      outputDirectory: 'missing-build',
    }))

    const health = await fetch(`${appUrl}/api/health`)
    const response = await fetch(`${appUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })

    expect(await health.json()).toEqual({ mode: 'ai' })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      content: 'A distance sensor helps a robot notice what is nearby.',
      mode: 'ai',
    })
    expect(providerRequest.path).toBe('/v1/chat/completions')
    expect(providerRequest.authorization).toBeUndefined()
    expect(providerRequest.body.model).toBe('local-robotics-model')
    expect(providerRequest.body.messages[1].content).toContain(request.context)
    expect(providerRequest.body.messages[1].content).toContain(`Selected section: ${request.sectionTitle}`)
  })
})
