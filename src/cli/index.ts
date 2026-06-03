import { Command } from 'commander'
import { loadConfig } from '../config/load-config.js'
import { start } from './commands/start.js'
import { runDoctor } from './commands/doctor.js'
import { printModels } from './commands/models.js'
import { getVersion, printVersion } from './commands/version.js'

const program = new Command()

program.name('antigravity-openai-proxy').version(getVersion())

program
  .command('start')
  .option('--host <host>', 'Host to bind to')
  .option('--port <port>', 'Port to listen on', (value: string) => Number(value))
  .option('--api-key <apiKey>', 'Admin API key')
  .option('--default-model <defaultModel>', 'Default model to use')
  .option('--log-level <logLevel>', 'Log level (debug, info, warn, error)')
  .option('--config-dir <configDir>', 'Config directory path')
  .action((flags) => {
    start(loadConfig({ env: process.env, flags }))
  })

program.command('doctor').action(async () => {
  const exitCode = await runDoctor(loadConfig({ env: process.env, flags: {} }))
  process.exitCode = exitCode
})

program.command('models').action(() => {
  const config = loadConfig({ env: process.env, flags: {} })
  printModels(config.defaultModel)
})

program.command('version').action(() => {
  printVersion()
})

program.parse(process.argv)