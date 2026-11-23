import 'dotenv/config'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AiProviderError, createAiProvider } from './ai-provider.mjs'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const outputDirectory = join(projectRoot, 'dist')
const port = Number(process.env.PORT ?? 8787)
const maxRequestBytes = 1_000_000
const generateDraft = createAiProvider()

const json = (response, status, payload) => {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(JSON.stringify(payload))
}

function readJson(request) {
  return new Promise((resolveBody, rejectBody) => {
    let body = ''
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      body += chunk
      if (Buffer.byteLength(body) > maxRequestBytes) {
        rejectBody(new Error('Request is too large.'))
        request.destroy()
      }
    })
    request.on('end', () => {
      try {
        resolveBody(JSON.parse(body))
      } catch {
        rejectBody(new Error('Request body must be valid JSON.'))
      }
    })
    request.on('error', rejectBody)
  })
}

function serveStatic(request, response) {
  if (!existsSync(outputDirectory)) {
    json(response, 404, { error: 'The production build is missing. Run npm run build first.' })
    return
  }
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  const candidate = resolve(outputDirectory, `.${normalize(pathname)}`)
  if (candidate !== outputDirectory && !candidate.startsWith(outputDirectory + sep)) {
    json(response, 403, { error: 'Path is not available.' })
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
    'X-Content-Type-Options': 'nosniff',
  })
  createReadStream(file).pipe(response)
}

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname
  if (pathname === '/api/health' && request.method === 'GET') {
    json(response, 200, { mode: process.env.AI_API_KEY ? 'ai' : 'demo' })
    return
  }
  if (pathname === '/api/generate' && request.method === 'POST') {
    try {
      const payload = await readJson(request)
      const result = await generateDraft(payload)
      json(response, 200, result)
    } catch (error) {
      if (error instanceof AiProviderError) {
        json(response, error.statusCode, { error: error.message })
        return
      }
      console.error('Draft generation failed unexpectedly:', error)
      json(response, 500, { error: 'Draft generation failed unexpectedly. Please try again.' })
    }
    return
  }
  if (request.method === 'GET' || request.method === 'HEAD') {
    serveStatic(request, response)
    return
  }
  json(response, 405, { error: 'Method not allowed.' })
})

server.listen(port, () => {
  console.log(`CodnBots server ready at http://localhost:${port} (${process.env.AI_API_KEY ? 'AI' : 'demo'} mode)`)
})

server.on('error', (error) => {
  console.error('Server failed to start:', error)
  process.exitCode = 1
})
