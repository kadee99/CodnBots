import { describe, it, expect } from 'vitest'
import { simulate, exampleProgram, START, type RobotBlock } from './robot-program'
const b = (kind: RobotBlock['kind'], id: string, amount = 1): RobotBlock => ({ kind, id, amount })
describe('bounded grid robot interpreter', () => {
  it('runs the square example and returns to the start', () => {
    const last = simulate(exampleProgram()).at(-1)
    expect(last).toMatchObject({ x: START.x, y: START.y, heading: START.heading })
  })
  it('blocks forward movement at a wall', () => {
    expect(simulate([b('move', 'a', 9)]).at(-1)).toMatchObject({ x: 2, y: 0, message: 'Blocked: robot stayed in place.' })
  })
  it('evaluates conditions and skips blocked groups', () => {
    const frames = simulate([b('move','a',4), b('if-clear','b'), b('right','c'), b('end','d')])
    expect(frames.at(-1)).toMatchObject({ heading: 0, message: 'Path blocked: skip group.' })
    expect(simulate([b('if-clear','a'), b('move','b'), b('end','c')]).at(-1)).toMatchObject({ y:3 })
  })
  it('rejects unbalanced groups, duplicate IDs and invalid values', () => {
    expect(() => simulate([b('repeat','a')])).toThrow('close')
    expect(() => simulate([b('end','a')])).toThrow('opening')
    expect(() => simulate([b('left','a'), b('right','a')])).toThrow('Invalid')
    expect(() => simulate([b('move','a',0)])).toThrow('Invalid')
  })
  it('limits nested repeated work', () => {
    expect(() => simulate([b('repeat','a',9), b('repeat','b',9), b('repeat','c',9), b('wait','d'), b('end','e'), b('end','f'), b('end','g')])).toThrow('limit')
  })
})
