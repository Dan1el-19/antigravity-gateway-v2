import { describe, expect, it } from 'vitest'
import { summarizeAgyConfigFiles } from '../../src/antigravity/auth.js'
import { PROTOCOL_STATUS } from '../../src/antigravity/protocol.js'

describe('summarizeAgyConfigFiles', () => {
  it('reports safe file presence without contents', () => {
    const result = summarizeAgyConfigFiles('/tmp/example', {
      tokenExists: true,
      settingsExists: true,
      projectsCacheExists: false,
    })

    expect(result).toEqual({
      configDir: '/tmp/example',
      tokenFile: 'present',
      settingsFile: 'present',
      projectsCache: 'missing',
    })
  })
})

describe('PROTOCOL_STATUS', () => {
  it('states that real protocol is unknown in MVP', () => {
    expect(PROTOCOL_STATUS.realAdapterEnabled).toBe(false)
    expect(PROTOCOL_STATUS.reason).toContain('docs/protocol.md')
  })
})
