import { describe, expect, it } from 'vitest'
import { isWelcomePath, isWorkspacePath } from './entry-route'

describe('optional local application entry', () => {
  it.each(['/', '/welcome', '/welcome/'])('recognizes %s', (path) => {
    expect(isWelcomePath(path)).toBe(true)
  })
  it.each(['/studio', '/studio/', '/welcome-extra', '/welcome/account'])('does not replace the editor at %s', (path) => {
    expect(isWelcomePath(path)).toBe(false)
  })
})

describe('workspace overview route', () => {
  it.each(['/workspace', '/workspace/'])('recognizes %s', path => expect(isWorkspacePath(path)).toBe(true))
  it.each(['/', '/welcome', '/workspace-extra'])('does not match %s', path => expect(isWorkspacePath(path)).toBe(false))
})
