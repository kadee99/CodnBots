import { describe, expect, it } from 'vitest'
import { exampleProgram, type RobotBlock } from './robot-program'
import { serializeProgram } from './robot-program-storage'
import { createProgramSnapshots } from './robot-program-snapshot'

describe('static snapshots of actual saved grid programs', () => {
  it('derives the actual final robot position and trace from the program', () => {
    const [snapshot] = createProgramSnapshots(serializeProgram(exampleProgram()))
    expect(snapshot.caption).toContain('cell (3, 5), facing north')
    expect(snapshot.caption).toContain('9 trace steps')
    expect(snapshot.svg).toContain('Repeat 4 times')
    expect(snapshot.svg).toContain('Move forward 1 cell')
    expect(snapshot.svg).toContain('<polyline')
    expect(snapshot.svg).toContain('Block' + 's 1–4 of 4')
    expect(snapshot.svg).not.toMatch(/<script|<foreignObject|onload=/i)
  })
  it('reflects a different program, including blocked movement', () => {
    const [snapshot] = createProgramSnapshots(serializeProgram([{id:'a',kind:'move',amount:9}]))
    expect(snapshot.caption).toContain('cell (3, 1), facing north')
    expect(snapshot.caption).toContain('1 blocked moves')
  })
  it('paginates long programs without dropping commands or changing the full trace', () => {
    const blocks: RobotBlock[] = Array.from({length:21},(_,i)=>({id:'wait-'+i,kind:'wait',amount:1}))
    const pages = createProgramSnapshots(serializeProgram(blocks))
    expect(pages).toHaveLength(3)
    expect(pages[0].caption).toContain('blocks 1–10 of 21')
    expect(pages[1].caption).toContain('blocks 11–20 of 21')
    expect(pages[2].caption).toContain('blocks 21–21 of 21')
    expect(pages.every(page=>page.caption.includes('21 trace steps'))).toBe(true)
  })
  it('rejects empty, unreadable, unclosed and over-budget programs', () => {
    expect(()=>createProgramSnapshots(serializeProgram([]))).toThrow('nonempty')
    expect(()=>createProgramSnapshots('not JSON')).toThrow('JSON')
    expect(()=>createProgramSnapshots(serializeProgram(exampleProgram().slice(0,3)))).toThrow('close every Repeat')
    const blocks: RobotBlock[] = [...Array.from({length:3},(_,i)=>({id:'r'+i,kind:'repeat' as const,amount:9})),{id:'w',kind:'wait',amount:1},...Array.from({length:3},(_,i)=>({id:'e'+i,kind:'end' as const,amount:1}))]
    expect(()=>createProgramSnapshots(serializeProgram(blocks))).toThrow('limit')
  })
  it('does not embed arbitrary saved block identifiers in generated markup', () => {
    const [snapshot] = createProgramSnapshots(serializeProgram([{id:'<script>bad</script>',kind:'wait',amount:1}]))
    expect(snapshot.svg).not.toContain('<script>')
  })
})
