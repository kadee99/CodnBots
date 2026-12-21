import { describe, expect, it } from 'vitest'
import { isWelcomePath, isWorkspacePath, isAccountPath } from './entry-route'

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

describe('account entry route',()=>{it.each(['/account','/account/'])('matches %s',path=>expect(isAccountPath(path)).toBe(true));it.each(['/','/account/fake','/account-extra'])('rejects %s',path=>expect(isAccountPath(path)).toBe(false))})
