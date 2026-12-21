import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { AiProviderError, createAiProvider, createAiProviderStatus, getAiProviderMode } from './ai-provider.mjs'

import { createGenerationLimiter } from './generation-limits.mjs'

const DEFAULT_MAX_REQUEST_BYTES = 1_000_000

export class ApiRequestError extends Error {
  constructor(message, statusCode = 400) {
    super(message)
    this.name = 'ApiRequestError'
    this.statusCode = statusCode
  }
}

const sendJson = (response, status, payload, headers = {}) => {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  })
  response.end(JSON.stringify(payload))
}

function readJson(request, maxRequestBytes) {
  return new Promise((resolveBody, rejectBody) => {
    let body = ''
    let settled = false
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      if (settled) return
      body += chunk
      if (Buffer.byteLength(body) > maxRequestBytes) {
        settled = true
        rejectBody(new ApiRequestError('Request body is too large.', 413))
        request.resume()
      }
    })
    request.on('end', () => {
      if (settled) return
      try {
        resolveBody(JSON.parse(body))
      } catch {
        rejectBody(new ApiRequestError('Request body must be valid JSON.'))
      }
    })
    request.on('error', (error) => {
      if (!settled) rejectBody(error)
    })
  })
}

function serveStatic(request, response, outputDirectory) {
  if (!existsSync(outputDirectory)) {
    sendJson(response, 404, { error: 'The production build is missing. Run npm run build first.' })
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  } catch {
    sendJson(response, 400, { error: 'Request path is invalid.' })
    return
  }
  const candidate = resolve(outputDirectory, `.${normalize(pathname)}`)
  if (candidate !== outputDirectory && !candidate.startsWith(outputDirectory + sep)) {
    sendJson(response, 403, { error: 'Path is not available.' })
    return
  }
  const file = existsSync(candidate) && statSync(candidate).isFile()
    ? candidate
    : join(outputDirectory, 'index.html')
  const mimeTypes = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.ico': 'image/x-icon',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
  }
  response.writeHead(200, {
    'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream',
    ...(extname(file) === '.html' ? { 'Cache-Control': 'no-store' } : {}),
    'X-Content-Type-Options': 'nosniff',
  })
  if (request.method === 'HEAD') {
    response.end()
    return
  }
  createReadStream(file).pipe(response)
}

export function createAppServer({
  generateDraft = createAiProvider(),
  aiMode = getAiProviderMode(),
  getAiStatus = createAiProviderStatus(),
  outputDirectory = resolve('dist'),
  maxRequestBytes = DEFAULT_MAX_REQUEST_BYTES,
  generationLimiter = createGenerationLimiter(),
  accountApi = null,
} = {}) {
  return createServer({ requestTimeout: 30_000, headersTimeout: 10_000, maxHeaderSize: 16_384 }, async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('X-Frame-Options', 'DENY')
    response.setHeader('Referrer-Policy', 'no-referrer')
    response.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    let pathname
    try {
      pathname = new URL(request.url, 'http://localhost').pathname
    } catch {
      sendJson(response, 400, { error: 'Request path is invalid.' })
      return
    }

    // Account endpoints are reserved, but deliberately disabled in the public local demo.
    if (pathname === '/api/account' || pathname === '/api/account/logout' || pathname === '/api/account/login' || pathname === '/api/account/callback' || pathname.startsWith('/api/workspaces/')) {
      if (!accountApi) {sendJson(response,503,{error:'Account service is not configured.'});return}
      const handled=await accountApi({
        request,pathname,response,
        readJson:()=>readJson(request,pathname.endsWith('/curriculum')?Math.max(maxRequestBytes,7500000):maxRequestBytes),
        sendJson:(status,payload,headers)=>sendJson(response,status,payload,headers),
      })
      if(!handled)sendJson(response,404,{error:'API route not found.'})
      return
    }

    if (pathname === '/api/health') {
      if (request.method !== 'GET') {
        sendJson(response, 405, { error: 'Method not allowed.' })
        return
      }
      sendJson(response, 200, { mode: aiMode })
      return
    }

    if (pathname === '/api/ai/status') {
      if (accountApi) {sendJson(response,403,{error:'Use authorized workspace drafting instead.'});return}
      if (request.method !== 'GET') {
        sendJson(response, 405, { error: 'Method not allowed.' })
        return
      }
      try {
        sendJson(response, 200, await getAiStatus())
      } catch {
        sendJson(response, 200, { mode: aiMode, status: 'unavailable' })
      }
      return
    }

    if (pathname === '/api/generate') {
      if(accountApi){sendJson(response,403,{error:'Use authorized workspace drafting instead.'});return}
      if (request.method !== 'POST') {
        sendJson(response, 405, { error: 'Method not allowed.' })
        return
      }
      try {
        const payload = await readJson(request, maxRequestBytes)
        const permit = generationLimiter.acquire()
        if (!permit.allowed) {
          sendJson(response, 429, { error: 'The drafting service is busy. Please try again shortly.' }, {
            'Retry-After': String(permit.retryAfter),
          })
          return
        }
        try {
          const result = await generateDraft(payload)
          sendJson(response, 200, result)
        } finally {
          permit.release()
        }
      } catch (error) {
        if (error instanceof AiProviderError || error instanceof ApiRequestError) {
          sendJson(response, error.statusCode, { error: error.message })
          return
        }
        console.error('Draft generation failed unexpectedly.')
        sendJson(response, 500, { error: 'Draft generation failed unexpectedly. Please try again.' })
      }
      return
    }

    if (pathname.startsWith('/api/')) {
      sendJson(response, 404, { error: 'API route not found.' })
      return
    }

    if (request.method === 'GET' || request.method === 'HEAD') {
      serveStatic(request, response, outputDirectory)
      return
    }
    sendJson(response, 405, { error: 'Method not allowed.' })
  })
}
