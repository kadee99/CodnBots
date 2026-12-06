import { describe, expect, it, vi } from 'vitest'
import { createAppServer } from './app.mjs'
import { createGenerationLimiter } from './generation-limits.mjs'

describe('generation limits', () => {
  it('limits attempts and resets the budget after the window', () => {
    let time = 0
    const limiter = createGenerationLimiter({ maxRequests: 2, windowMs: 10_000, maxConcurrent: 1, now: () => time })
    limiter.acquire().release()
    limiter.acquire().release()
    expect(limiter.acquire()).toEqual({ allowed: false, retryAfter: 10 })
    time = 9_001
    expect(limiter.acquire()).toEqual({ allowed: false, retryAfter: 1 })
    time = 10_000
    expect(limiter.acquire().allowed).toBe(true)
  })

  it('limits concurrent work across windows and releases each permit only once', () => {
    let time = 0
    const limiter = createGenerationLimiter({ maxRequests: 10, windowMs: 1_000, maxConcurrent: 1, now: () => time })
    const first = limiter.acquire()
    expect(limiter.acquire()).toEqual({ allowed: false, retryAfter: 1 })
    time = 1_000
    expect(limiter.acquire().allowed).toBe(false)
    first.release()
    const second = limiter.acquire()
    expect(second.allowed).toBe(true)
    first.release()
    expect(limiter.acquire().allowed).toBe(false)
    second.release()
    expect(limiter.acquire().allowed).toBe(true)
  })

  it.each([{ maxRequests: 0 }, { windowMs: -1 }, { maxConcurrent: 1.5 }])('rejects invalid limits', (options) => {
    expect(() => createGenerationLimiter(options)).toThrow(RangeError)
  })

  it('rejects overlapping HTTP requests without calling the provider and releases on failure', async () => {
    let finishFirst
    let enteredFirst
    const entered = new Promise((resolve) => { enteredFirst = resolve })
    const pending = new Promise((resolve, reject) => { finishFirst = reject })
    const generateDraft = vi.fn()
      .mockImplementationOnce(() => { enteredFirst(); return pending })
      .mockResolvedValue({ content: 'Draft', mode: 'demo' })
    const server = createAppServer({
      generateDraft,
      getAiStatus: async () => ({ mode: 'demo', status: 'not-configured' }),
      generationLimiter: createGenerationLimiter({ maxRequests: 2, maxConcurrent: 1 }),
    })
    await new Promise((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', resolve)
    })
    const url = `http://127.0.0.1:${server.address().port}`
    const post = () => fetch(`${url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Explain sensors', context: 'Grade 7', sectionTitle: 'Sensors' }),
    })
    let first
    try {
      first = post()
      await entered
      const busy = await post()
      expect(busy.status).toBe(429)
      expect(busy.headers.get('retry-after')).toBe('1')
      expect(generateDraft).toHaveBeenCalledTimes(1)
      expect(await (await fetch(`${url}/api/ai/status`)).json()).toEqual({ mode: 'demo', status: 'not-configured' })
      expect(generateDraft).toHaveBeenCalledTimes(1)
      finishFirst(new Error('test provider failed'))
      expect((await first).status).toBe(500)
      expect((await post()).status).toBe(200)
      const exhausted = await post()
      expect(exhausted.status).toBe(429)
      expect(Number(exhausted.headers.get('retry-after'))).toBeGreaterThan(0)
      expect(generateDraft).toHaveBeenCalledTimes(2)
      expect((await fetch(`${url}/api/health`)).status).toBe(200)
    } finally {
      finishFirst(new Error('test cleanup'))
      await first?.catch(() => {})
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve())
        server.closeAllConnections()
      })
    }
  })
})
