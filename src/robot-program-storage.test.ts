import { describe, expect, it, vi } from 'vitest'
import { exampleProgram } from './robot-program'
import { MAX_PROGRAM_BYTES, PROGRAM_KEY, parseProgram, readSavedProgram, saveProgram, serializeProgram } from './robot-program-storage'

const store = (value: string | null) => ({ getItem: vi.fn(() => value), setItem: vi.fn() })
describe('local grid program files', () => {
  it('round trips blocks, preserves order, and permits unfinished drafts', () => {
    const draft = exampleProgram().slice(0, 3)
    expect(parseProgram(serializeProgram(draft))).toEqual(draft)
    expect(parseProgram(serializeProgram([]))).toEqual([])
  })
  it('rejects malformed, incompatible, oversized and invalid typed values', () => {
    const file = JSON.parse(serializeProgram(exampleProgram()))
    expect(() => parseProgram('oops')).toThrow('JSON')
    expect(() => parseProgram(JSON.stringify({...file, schemaVersion:'2.0'}))).toThrow('version')
    expect(() => parseProgram(' '.repeat(MAX_PROGRAM_BYTES+1))).toThrow('128 KiB')
    expect(() => parseProgram(JSON.stringify({...file, blocks:[{id:'a',kind:['move'],amount:1}]}))).toThrow('Invalid')
    expect(() => parseProgram(JSON.stringify({...file, blocks:[{id:'a',kind:'move',amount:'1'}]}))).toThrow('Invalid')
    expect(() => parseProgram(JSON.stringify({...file, blocks:[file.blocks[0],file.blocks[0]]}))).toThrow('duplicate')
    expect(() => parseProgram(JSON.stringify({...file, blocks:[{id:'a',kind:'move',amount:100}]}))).toThrow('Invalid')
    expect(() => parseProgram(JSON.stringify({...file, blocks:Array(101).fill(file.blocks[0])}))).toThrow('100')
  })
  it('projects known fields only', () => {
    const file = JSON.parse(serializeProgram(exampleProgram()))
    file.blocks[0].extra = 'ignored'
    expect(parseProgram(JSON.stringify(file))).toEqual(exampleProgram())
  })
  it('opens an existing save or a new example without writing', () => {
    const fresh = store(null)
    expect(readSavedProgram(fresh)).toEqual({raw:null,blocks:exampleProgram()})
    expect(fresh.setItem).not.toHaveBeenCalled()
    const raw = serializeProgram([])
    expect(readSavedProgram(store(raw))).toEqual({raw,blocks:[]})
  })
  it('writes only on explicit save and refuses stale or unreadable stored data', () => {
    const fresh = store(null)
    const raw = saveProgram(fresh, exampleProgram(), null)
    expect(fresh.setItem).toHaveBeenCalledWith(PROGRAM_KEY, raw)
    const stale = store(raw)
    expect(() => saveProgram(stale, [], null)).toThrow('another tab')
    expect(stale.setItem).not.toHaveBeenCalled()
    const broken = store('not JSON')
    expect(() => saveProgram(broken, [], 'not JSON')).toThrow('JSON')
    expect(broken.setItem).not.toHaveBeenCalled()
  })
  it('propagates browser storage failures without claiming success', () => {
    const blocked = {getItem:()=>null,setItem:()=>{throw new Error('quota')}}
    expect(() => saveProgram(blocked, [], null)).toThrow('quota')
  })
})
