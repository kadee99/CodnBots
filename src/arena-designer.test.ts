import { describe,it,expect } from 'vitest'
import {defaultCustomArena,validateCustomArena,simulate,missionResult,getArena,type CustomArena,type RobotBlock} from './robot-program'
import {serializeProgram,parseProgramDocument} from './robot-program-storage'
import {createProgramSnapshots} from './robot-program-snapshot'
import {presets} from './robot-presets'
describe('teacher mission design',()=>{
  it('rejects overlaps, invalid bounds and unreachable missions',()=>{
    const a=defaultCustomArena()
    expect(()=>validateCustomArena({...a,obstacles:[[1,5]]})).toThrow('different cells')
    expect(()=>validateCustomArena({...a,goal:[100,1]})).toThrow('outside')
    expect(()=>validateCustomArena({...a,obstacles:Array.from({length:7},(_,x)=>[x,3])})).toThrow('reachable')
    expect(()=>validateCustomArena({...a,size:30})).toThrow('6–12')
  })
  it('persists the custom map and renders the correct lecture snapshot',()=>{
    const a:CustomArena={...defaultCustomArena(),title:'Classroom route'}
    const blocks=presets.find(p=>p.id==='warehouse')!.blocks()
    const raw=serializeProgram(blocks,'custom',a)
    expect(parseProgramDocument(raw)).toEqual({blocks,arenaId:'custom',customArena:a})
    expect(createProgramSnapshots(raw)[0].caption).toContain('Classroom route')
  })
  it('all ready-made programs execute and mission solutions complete',()=>{
    for(const p of presets){const arena=getArena(p.arenaId),frames=simulate(p.blocks(),arena);expect(frames.length).toBeGreaterThan(0);if(arena.goal)expect(missionResult(arena,frames).success,p.title).toBe(true)}
  })
  it('absolute headings and dock and scanned conditions execute',()=>{
    const arena=validateCustomArena(defaultCustomArena())
    const sequence:[RobotBlock['kind'],number][]=[['north',1],['move',4],['scan',1],['if-scanned',1],['east',1],['move',4],['end',1],['if-dock',1],['stop',1],['end',1],['reverse',1]]
    const frames=simulate(sequence.map(([kind,amount],i)=>({kind,amount,id:String(i)})),arena)
    expect(missionResult(arena,frames).success).toBe(true)
    expect(frames.at(-1)?.message).toContain('stopped')
  })
})
