import 'dotenv/config'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAppServer } from './app.mjs'
import { createAiProvider, getAiProviderMode } from './ai-provider.mjs'
import { configureDeployment } from './deployment-runtime.mjs'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const port = Number(process.env.PORT ?? 8787)
const deployment = await configureDeployment()
const generateDraft = createAiProvider()
const server = createAppServer({
  generateDraft,
  accountApi: deployment.accountApi,
  aiMode: getAiProviderMode(),
  outputDirectory: join(projectRoot, 'dist'),
})

server.listen(port, () => {
  console.log(`CodnBots server ready at http://localhost:${port} (${deployment.mode} runtime)`)
})

server.on('close', () => {
  if (deployment.close) void deployment.close().catch(() => { process.exitCode = 1 })
})

server.on('error', (error) => {
  console.error('Server failed to start:', error)
  process.exitCode = 1
  if (deployment.close) void deployment.close().catch(() => {})
})
