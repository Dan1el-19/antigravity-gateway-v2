import { createServer } from 'node:net'
import { agyConfigPaths, commandExists, pathExists, readAgyVersion } from '../../antigravity/discovery.js'
import { summarizeAgyConfigFiles } from '../../antigravity/auth.js'
import type { AppConfig } from '../../config/load-config.js'

export async function isPortAvailable(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(false))
    server.once('listening', () => server.close(() => resolve(true)))
    server.listen(port, host)
  })
}

export async function runDoctor(config: AppConfig): Promise<number> {
  const paths = agyConfigPaths(config.agyConfigDir)
  const agyExists = await commandExists('agy')
  const agyVersion = await readAgyVersion()
  const summary = summarizeAgyConfigFiles(config.agyConfigDir, {
    tokenExists: await pathExists(paths.tokenFile),
    settingsExists: await pathExists(paths.settingsFile),
    projectsCacheExists: await pathExists(paths.projectsCache),
  })
  const portAvailable = await isPortAvailable(config.host, config.port)

  console.log(`Node: ${process.version}`)
  console.log(`Node >= 24: ${Number(process.versions.node.split('.')[0]) >= 24 ? 'ok' : 'fail'}`)
  console.log(`agy in PATH: ${agyExists ? 'ok' : 'missing'}`)
  console.log(`agy version: ${agyVersion ?? 'unknown'}`)
  console.log(`config dir: ${summary.configDir}`)
  console.log(`token file: ${summary.tokenFile}`)
  console.log(`settings file: ${summary.settingsFile}`)
  console.log(`projects cache: ${summary.projectsCache}`)
  console.log(`port available: ${portAvailable ? 'ok' : 'busy'}`)
  console.log(`proxy api key: ${config.proxyApiKey ? 'configured' : 'missing'}`)

  return agyExists && portAvailable && Boolean(config.proxyApiKey) ? 0 : 1
}