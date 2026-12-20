const DEFAULT_MODEL = 'gpt-4.1-mini'
const DEFAULT_BASE_URL = 'https://api.openai.com/v1'
const MAX_PROMPT_LENGTH = 4_000
const MAX_CONTEXT_LENGTH = 50_000
const MAX_SECTION_TITLE_LENGTH = 200
const DEFAULT_TIMEOUT_MS = 45_000
const MAX_PROVIDER_RESPONSE_BYTES = 256_000
const MAX_STATUS_RESPONSE_BYTES = 2_000_000
const MAX_DRAFT_LENGTH = 20_000

export class AiProviderError extends Error {
  constructor(message, statusCode = 502, options = {}) {
    super(message, options)
    this.name = 'AiProviderError'
    this.statusCode = statusCode
  }
}

function mockDraft({ prompt, context, sectionTitle }) {
  const subject = context.match(/Subject: ([^\n.]+)/)?.[1] ?? 'this topic'
  return [
    `Start with a question: what do you already notice about ${subject.toLowerCase()}?`,
    `For “${prompt.trim()}”, connect one new idea to something learners can observe or build. Keep the explanation focused on “${sectionTitle}” and check that it adds a new idea rather than repeating earlier lessons.`,
    'Try it: invite learners to make a prediction, test it with a partner, and explain what changed. Ask one follow-up question before moving on.',
  ].join('\n\n')
}

function validatePayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AiProviderError('A valid draft request is required.', 400)
  }
  if (typeof payload.prompt !== 'string' || !payload.prompt.trim()) {
    throw new AiProviderError('Add a prompt before generating a draft.', 400)
  }
  if (payload.prompt.length > MAX_PROMPT_LENGTH) {
    throw new AiProviderError(`The prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.`, 400)
  }
  if (typeof payload.context !== 'string' || !payload.context.trim()) {
    throw new AiProviderError('The lecture context is required.', 400)
  }
  if (payload.context.length > MAX_CONTEXT_LENGTH) {
    throw new AiProviderError('The lecture context is too large.', 400)
  }
  if (typeof payload.sectionTitle !== 'string' || !payload.sectionTitle.trim()) {
    throw new AiProviderError('Select a lecture section before generating a draft.', 400)
  }
  if (payload.sectionTitle.length > MAX_SECTION_TITLE_LENGTH) {
    throw new AiProviderError(`The section title must be ${MAX_SECTION_TITLE_LENGTH} characters or fewer.`, 400)
  }
}

function getProviderUrl(value) {
  let url
  try {
    url = new URL(value || DEFAULT_BASE_URL)
  } catch {
    throw new Error('AI_BASE_URL must be a valid HTTP or HTTPS URL.')
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('AI_BASE_URL must use HTTP or HTTPS and must not contain credentials.')
  }
  if (url.protocol !== 'https:' && !isLoopbackUrl(url)) {
    throw new Error('AI_BASE_URL must use HTTPS for remote providers.')
  }
  if (url.search || url.hash) throw new Error('AI_BASE_URL must not contain a query or fragment.')
  return url
}

function isLoopbackUrl(url) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
}

export function getAiProviderMode({
  apiKey = process.env.AI_API_KEY,
  baseUrl = process.env.AI_BASE_URL,
} = {}) {
  const url = getProviderUrl(baseUrl)
  return apiKey || isLoopbackUrl(url) ? 'ai' : 'demo'
}

// Bound decoded response bytes as they arrive, including chunked responses.
async function readBoundedJson(response, limit) {
  const declared = response.headers.get('content-length')
  if (declared !== null && Number(declared) > limit) {
    discardBody(response)
    throw new Error('Provider response exceeds size limit.')
  }
  if (!response.body) throw new Error('Provider response body missing.')
  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let body = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) throw new Error('Provider response exceeds size limit.')
      body += decoder.decode(value, { stream: true })
    }
    body += decoder.decode()
    return JSON.parse(body)
  } catch (error) {
    void reader.cancel().catch(() => {})
    throw error
  } finally {
    reader.releaseLock()
  }
}

function discardBody(response) {
  if (response.body) void response.body.cancel().catch(() => {})
}

// A model-list probe is deliberately separate from generation and server health.
// It makes no inference request and never returns credentials or provider bodies.
export function createAiProviderStatus({
  apiKey = process.env.AI_API_KEY,
  baseUrl = process.env.AI_BASE_URL,
  model = process.env.AI_MODEL || DEFAULT_MODEL,
  fetchImpl = fetch,
  timeoutMs = 3_000,
} = {}) {
  const providerUrl = getProviderUrl(baseUrl)
  const mode = getAiProviderMode({ apiKey, baseUrl: providerUrl.toString() })
  const endpoint = `${providerUrl.toString().replace(/\/+$/, '')}/models`

  return async function getStatus() {
    if (mode === 'demo') return { mode, status: 'not-configured' }

    try {
      const response = await fetchImpl(endpoint, {
        method: 'GET',
        headers: {
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
          Accept: 'application/json',
        },
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      })
      if (!response.ok) discardBody(response)
      if (response.status === 401 || response.status === 403) {
        return { mode, status: 'unauthorized' }
      }
      if (response.status === 404 || response.status === 405) {
        return { mode, status: 'unverified' }
      }
      if (!response.ok) return { mode, status: 'unavailable' }
      let result
      try {
        result = await readBoundedJson(response, MAX_STATUS_RESPONSE_BYTES)
      } catch {
        return { mode, status: 'unverified' }
      }
      if (!Array.isArray(result?.data) || !result.data.every((item) => typeof item?.id === 'string')) {
        return { mode, status: 'unverified' }
      }
      return {
        mode,
        status: result.data.some((item) => item.id === model) ? 'model-listed' : 'model-not-listed',
      }
    } catch {
      return { mode, status: 'unavailable' }
    }
  }
}

export function createAiProvider({
  apiKey = process.env.AI_API_KEY,
  baseUrl = process.env.AI_BASE_URL,
  model = process.env.AI_MODEL || DEFAULT_MODEL,
  fetchImpl = fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new TypeError('fetchImpl must be a function.')
  }
  const providerUrl = getProviderUrl(baseUrl)
  const endpoint = `${providerUrl.toString().replace(/\/+$/, '')}/chat/completions`
  const useDemoMode = !apiKey && !isLoopbackUrl(providerUrl)

  return async function generateDraft(payload) {
    validatePayload(payload)
    const request = {
      prompt: payload.prompt.trim(),
      context: payload.context,
      sectionTitle: payload.sectionTitle.trim(),
    }

    if (useDemoMode) {
      return { content: mockDraft(request), mode: 'demo' }
    }

    let response
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          messages: [
            {
              role: 'system',
              content:
                'You are CodnBots, a careful curriculum co-author. Draft only the selected section on request; never write a whole lecture. Match the grade reading level. Use the context to avoid repeating prior concepts and to preserve continuity. Return concise, classroom-ready plain text. The teacher decides whether to use the draft.',
            },
            {
              role: 'user',
              content: `Curriculum context:\n${request.context}\n\nSelected section: ${request.sectionTitle}\n\nTeacher request:\n${request.prompt}`,
            },
          ],
        }),
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      const timedOut = error instanceof Error && error.name === 'TimeoutError'
      throw new AiProviderError(
        timedOut
          ? 'The AI provider took too long to respond. Please try again.'
          : 'The AI provider could not be reached. Check the server configuration and try again.',
        502,
        { cause: error },
      )
    }

    if (!response.ok) {
      discardBody(response)
      throw new AiProviderError(
        `The AI provider returned an error (${response.status}). Check the server configuration and try again.`,
      )
    }

    let result
    try {
      result = await readBoundedJson(response, MAX_PROVIDER_RESPONSE_BYTES)
    } catch (error) {
      throw new AiProviderError('The AI provider returned an invalid response.', 502, { cause: error })
    }

    const content = result?.choices?.[0]?.message?.content
    if (typeof content !== 'string' || !content.trim()) {
      throw new AiProviderError('The AI provider returned an empty draft.')
    }
    if (content.length > MAX_DRAFT_LENGTH) throw new AiProviderError('The AI provider returned an oversized draft.')
    return { content: content.trim(), mode: 'ai' }
  }
}
