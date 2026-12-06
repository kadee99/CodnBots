import 'dotenv/config'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAppServer } from './app.mjs'
import { createAiProvider, getAiProviderMode } from './ai-provider.mjs'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const port = Number(process.env.PORT ?? 8787)
const generateDraft = createAiProvider()
const server = createAppServer({
  generateDraft,
  aiMode: getAiProviderMode(),
  outputDirectory: join(projectRoot, 'dist'),
})

server.listen(port, () => {
  console.log(`CodnBots server ready at http://localhost:${port} (${getAiProviderMode()} mode)`)
})

server.on('error', (error) => {
  console.error('Server failed to start:', error)
  process.exitCode = 1
})
