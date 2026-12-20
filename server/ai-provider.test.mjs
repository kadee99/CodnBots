import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAiProvider, getAiProviderMode } from './ai-provider.mjs'

const request = {
  prompt: 'Explain what a distance sensor does',
  context: 'Grade 7. Robotics. Prior lessons covered motors.',
  sectionTitle: 'The big idea',
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AI provider adapter', () => {
  it('returns an explicitly marked demo draft without a provider key', async () => {
    const fetchImpl = vi.fn()
    const generateDraft = createAiProvider({ apiKey: '', fetchImpl })

    const result = await generateDraft(request)

    expect(result.mode).toBe('demo')
    expect(result.content).toContain(request.sectionTitle)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('uses a keyless loopback endpoint for local inference instead of silently falling back to demo', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: 'Local model response.' } }] }), {
        status: 200,
      }),
    )
    const generateDraft = createAiProvider({
      apiKey: '',
      baseUrl: 'http://127.0.0.1:1234/v1',
      fetchImpl,
    })

    await expect(generateDraft(request)).resolves.toEqual({
      content: 'Local model response.',
      mode: 'ai',
    })
    expect(fetchImpl.mock.calls[0][1].headers.Authorization).toBeUndefined()
    expect(getAiProviderMode({ apiKey: '', baseUrl: 'http://127.0.0.1:1234/v1' })).toBe('ai')
    expect(getAiProviderMode({ apiKey: '', baseUrl: 'https://api.openai.com/v1' })).toBe('demo')
  })

  it('sends curriculum context and the selected section through the server-side provider', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: '  A sensor notices distance.  ' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const generateDraft = createAiProvider({
      apiKey: 'server-only-test-key',
      baseUrl: 'https://ai.example.test/v1/',
      model: 'test-model',
      fetchImpl,
    })

    const result = await generateDraft(request)

    expect(result).toEqual({ content: 'A sensor notices distance.', mode: 'ai' })
    expect(fetchImpl).toHaveBeenCalledOnce()
    const [url, options] = fetchImpl.mock.calls[0]
    expect(url).toBe('https://ai.example.test/v1/chat/completions')
    expect(options.headers.Authorization).toBe('Bearer server-only-test-key')
    const body = JSON.parse(options.body)
    expect(body.model).toBe('test-model')
    expect(body.messages[1].content).toContain(request.context)
    expect(body.messages[1].content).toContain(`Selected section: ${request.sectionTitle}`)
    expect(body.messages[1].content).toContain(request.prompt)
  })

  it.each([
    [{ ...request, prompt: ' ' }, /Add a prompt/],
    [{ ...request, prompt: 'x'.repeat(4_001) }, /prompt must be/],
    [{ ...request, context: '' }, /context is required/],
    [{ ...request, context: 'x'.repeat(50_001) }, /context is too large/],
    [{ ...request, sectionTitle: '' }, /Select a lecture section/],
    [{ ...request, sectionTitle: 'x'.repeat(201) }, /section title must be/],
  ])('rejects invalid input before calling the provider', async (payload, message) => {
    const fetchImpl = vi.fn()
    const generateDraft = createAiProvider({ apiKey: 'server-only-test-key', fetchImpl })

    await expect(generateDraft(payload)).rejects.toThrow(message)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('returns a safe provider error without exposing upstream response content', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response('private prompt echoed by provider', { status: 429 }),
    )
    const generateDraft = createAiProvider({ apiKey: 'server-only-test-key', fetchImpl })

    await expect(generateDraft(request)).rejects.toMatchObject({
      name: 'AiProviderError',
      statusCode: 502,
      message: 'The AI provider returned an error (429). Check the server configuration and try again.',
    })
  })

  it('reports invalid and empty provider responses clearly', async () => {
    const invalidJson = createAiProvider({
      apiKey: 'key',
      fetchImpl: vi.fn().mockResolvedValue(new Response('not json', { status: 200 })),
    })
    const emptyDraft = createAiProvider({
      apiKey: 'key',
      fetchImpl: vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ choices: [{ message: { content: ' ' } }] }), { status: 200 }),
      ),
    })

    await expect(invalidJson(request)).rejects.toThrow('invalid response')
    await expect(emptyDraft(request)).rejects.toThrow('empty draft')
  })

  it('turns provider timeouts into a safe, actionable error', async () => {
    const timeout = new DOMException('Timed out', 'TimeoutError')
    const generateDraft = createAiProvider({
      apiKey: 'key',
      fetchImpl: vi.fn().mockRejectedValue(timeout),
    })

    await expect(generateDraft(request)).rejects.toMatchObject({
      statusCode: 502,
      message: 'The AI provider took too long to respond. Please try again.',
    })
  })

  it('validates provider endpoints before accepting configuration', () => {
    expect(() => createAiProvider({ baseUrl: 'file:///tmp/provider' })).toThrow(/HTTP or HTTPS/)
    expect(() => createAiProvider({ baseUrl: 'https://user:password@example.test' })).toThrow(/must not contain credentials/)
  })
})

describe('Provider transport and response limits', () => {
  it('rejects remote plaintext and ambiguous endpoints', () => {
    expect(() => createAiProvider({ baseUrl: 'http://remote.example/v1' })).toThrow(/HTTPS/)
    expect(() => createAiProvider({ baseUrl: 'https://remote.example/v1?secret=x' })).toThrow(/query or fragment/)
    expect(() => createAiProvider({ baseUrl: 'https://remote.example/v1#fragment' })).toThrow(/query or fragment/)
  })

  it('disallows redirects during generation', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: 'Valid draft' } }],
    })))
    const generate = createAiProvider({ apiKey: 'test', fetchImpl })
    await generate(request)
    expect(fetchImpl.mock.calls[0][1].redirect).toBe('error')
  })

  it('rejects oversized declared bodies before parsing', async () => {
    const response = new Response('{}', { headers: { 'content-length': '300000' } })
    const generate = createAiProvider({ apiKey: 'test', fetchImpl: vi.fn().mockResolvedValue(response) })
    await expect(generate(request)).rejects.toThrow(/invalid response/)
  })

  it('bounds streamed bodies without relying on content-length', async () => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(150000))
        controller.enqueue(new Uint8Array(150000))
        controller.close()
      },
    })
    const generate = createAiProvider({
      apiKey: 'test', fetchImpl: vi.fn().mockResolvedValue(new Response(stream)),
    })
    await expect(generate(request)).rejects.toThrow(/invalid response/)
  })

  it('rejects excessive draft text even within the JSON body limit', async () => {
    const generate = createAiProvider({
      apiKey: 'test',
      fetchImpl: vi.fn().mockResolvedValue(new Response(JSON.stringify({
        choices: [{ message: { content: 'x'.repeat(20001) } }],
      }))),
    })
    await expect(generate(request)).rejects.toThrow(/oversized draft/)
  })
})
