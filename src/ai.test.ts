import { describe, expect, it } from 'vitest'
import { buildRefinementPrompt } from './ai'

describe('AI refinement prompt', () => {
  it('includes the complete existing draft in the refinement request', () => {
    const draft = 'A sensor detects objects nearby.\nIt sends information to the robot.'
    const prompt = buildRefinementPrompt(draft)

    expect(prompt).toContain('Refine the existing draft')
    expect(prompt).toContain('Draft to refine:')
    expect(prompt).toContain(draft)
  })

  it('trims extra whitespace around the existing draft', () => {
    const prompt = buildRefinementPrompt('  Keep this idea.  ')

    expect(prompt).toContain('Draft to refine:\nKeep this idea.')
    expect(prompt).not.toContain('  Keep this idea.  ')
  })
})
