#!/usr/bin/env node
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
  .option('--host <host>')
  .option('--port <port>', undefined, (value) => Number(value))
  .option('--api-key <apiKey>')
  .option('--default-model <defaultModel>')
  .option('--log-level <logLevel>')
  .option('--config-dir <configDir>')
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