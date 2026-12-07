import { describe, expect, it } from 'vitest'
import { isWelcomePath } from './entry-route'

describe('optional local application entry', () => {
  it.each(['/welcome', '/welcome/'])('recognizes %s', (path) => {
    expect(isWelcomePath(path)).toBe(true)
  })
  it.each(['/', '/studio', '/welcome-extra', '/welcome/account'])('does not replace the editor at %s', (path) => {
    expect(isWelcomePath(path)).toBe(false)
  })
})
