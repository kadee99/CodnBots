import 'dotenv/config'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const outputDirectory = join(projectRoot, 'dist')
const port = Number(process.env.PORT ?? 8787)
const maxRequestBytes = 1_000_000
const model = process.env.AI_MODEL ?? 'gpt-4.1-mini'
const baseUrl = (process.env.AI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/+$/, '')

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

function mockDraft({ prompt, context, sectionTitle }) {
  const focus = prompt.trim()
  const subject = context.match(/Subject: ([^\n.]+)/)?.[1] ?? 'this topic'
  return [
    `Start with a question: what do you already notice about ${subject.toLowerCase()}?`,
    `For “${focus}”, connect one new idea to something learners can observe or build. Keep the explanation focused on “${sectionTitle}” and check that it adds a new idea rather than repeating earlier lessons.`,
    'Try it: invite learners to make a prediction, test it with a partner, and explain what changed. Ask one follow-up question before moving on.',
  ].join('\n\n')
}

async function generateDraft(payload) {
  if (typeof payload.prompt !== 'string' || !payload.prompt.trim()) {
    throw new Error('Add a prompt before generating a draft.')
  }
  if (typeof payload.context !== 'string' || payload.context.length > 50_000) {
    throw new Error('The lecture context is missing or too large.')
  }
  if (!process.env.AI_API_KEY) {
    return { content: mockDraft(payload), mode: 'demo' }
  }

  const upstream = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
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
          content: `Curriculum context:\n${payload.context}\n\nTeacher request:\n${payload.prompt}`,
        },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
  })

  if (!upstream.ok) {
    const details = await upstream.text()
    console.error(`AI provider returned ${upstream.status}: ${details.slice(0, 500)}`)
    throw new Error(`The AI provider returned an error (${upstream.status}). Check the server configuration and try again.`)
  }

  const result = await upstream.json()
  const content = result.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('The AI provider returned an empty draft.')
  }
  return { content: content.trim(), mode: 'ai' }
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
      const message = error instanceof Error ? error.message : 'Draft generation failed.'
      json(response, message.includes('prompt') || message.includes('context') ? 400 : 502, { error: message })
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
