import { describe,it,expect } from 'vitest'
import { arenas,getArena,simulate,missionResult,type RobotBlock,type Command } from './robot-program'
import { serializeProgram,parseProgramDocument } from './robot-program-storage'
import { createProgramSnapshots } from './robot-program-snapshot'
const program=(...steps:(Command|[Command,number])[]):RobotBlock[]=>steps.map((s,i)=>({id:String(i),kind:typeof s==='string'?s:s[0],amount:typeof s==='string'?1:s[1]}))
const solutions = [
  program(['move',4],'scan','right',['move',5],'scan','right',['move',4]),
  program(['move',3],'scan','right',['move',4],'scan','left',['move',3],'right',['move',2]),
  program(['move',7],'scan','right',['move',3],'scan',['move',3],'scan','right',['move',7]),
  program(['move',4],'scan','right',['move',4],'scan','left',['move',4],'scan','right',['move',4],'scan','right',['move',8]),
]
describe('mission arenas and expanded blocks',()=>{
  it.each(arenas.slice(1).map((a,i)=>[a.id,i] as const))('has a verified collision-free solution for %s',(id,i)=>{
    const arena=getArena(id)
    expect(missionResult(arena,simulate(solutions[i],arena))).toMatchObject({success:true,blocked:0,scanned:arena.checkpoints.length,atGoal:true})
    expect(missionResult(arena,simulate([],arena)).success).toBe(false)
  })
  it('checks each while iteration, reverse, blocked sensor and stop',()=>{
    const frames=simulate(program(['while-clear',9],'move','end','if-blocked','around','end','reverse','stop','move'))
    expect(frames.at(-1)).toMatchObject({x:2,y:0,heading:2,message:'Program stopped by command.'})
    expect(missionResult(getArena(),frames).blocked).toBe(1)
  })
  it('counts unique scans only, handles on-checkpoint condition and rejects incomplete missions',()=>{
    const a=getArena('warehouse')
    const frames=simulate(program(['move',4],'if-checkpoint','scan','scan','end'),a)
    expect(missionResult(a,frames)).toMatchObject({scanned:1,total:2,success:false,blocked:0})
  })
  it('persists arena and preserves the actual mission in lecture snapshots',()=>{
    const raw=serializeProgram(solutions[0],'warehouse')
    expect(parseProgramDocument(raw)).toEqual({arenaId:'warehouse',blocks:solutions[0]})
    expect(parseProgramDocument(serializeProgram([])).arenaId).toBe('practice')
    expect(()=>parseProgramDocument(raw.replace('warehouse','unknown'))).toThrow('Unknown arena')
    const [snapshot]=createProgramSnapshots(raw)
    expect(snapshot.caption).toContain('Warehouse inventory')
    expect(snapshot.caption).toContain('mission complete')
    expect(snapshot.svg).toContain('MISSION COMPLETE')
  })
})
