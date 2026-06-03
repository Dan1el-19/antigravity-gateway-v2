import { access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export async function commandExists(command: string): Promise<boolean> {
  try {
    await execFileAsync('command', ['-v', command], { shell: true })
    return true
  } catch {
    return false
  }
}

export async function readAgyVersion(): Promise<string | undefined> {
  try {
    const result = await execFileAsync('agy', ['--version'], { timeout: 5000 })
    return result.stdout.trim() || undefined
  } catch {
    return undefined
  }
}

export async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path, constants.F_OK)
    return true
  } catch {
    return false
  }
}

export function agyConfigPaths(configDir: string) {
  return {
    tokenFile: join(configDir, 'antigravity-oauth-token'),
    settingsFile: join(configDir, 'settings.json'),
    projectsCache: join(configDir, 'cache', 'projects.json'),
  }
}
