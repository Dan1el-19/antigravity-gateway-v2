export interface AgyConfigPresenceInput {
  tokenExists: boolean
  settingsExists: boolean
  projectsCacheExists: boolean
}

export function summarizeAgyConfigFiles(configDir: string, input: AgyConfigPresenceInput) {
  return {
    configDir,
    tokenFile: input.tokenExists ? 'present' : 'missing',
    settingsFile: input.settingsExists ? 'present' : 'missing',
    projectsCache: input.projectsCacheExists ? 'present' : 'missing',
  }
}
