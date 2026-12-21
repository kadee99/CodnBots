export type Command = 'move' | 'reverse' | 'left' | 'right' | 'around' | 'wait' | 'repeat' | 'if-clear' | 'if-blocked' | 'while-clear' | 'if-checkpoint' | 'scan' | 'stop' | 'end' | 'north' | 'east' | 'south' | 'west' | 'if-dock' | 'if-scanned'
export type RobotBlock = { id: string; kind: Command; amount: number }
export type RobotState = { x: number; y: number; heading: number; message: string; scanned: number[] }
export type Frame = RobotState & { blockId: string }
type Cell = readonly [number, number]
export type ArenaId = 'practice' | 'warehouse' | 'rescue' | 'farm' | 'inspection' | 'custom'
export interface Arena {
  id: ArenaId; title: string; difficulty: string; size: number; start: RobotState
  obstacles: readonly Cell[]; checkpoints: readonly Cell[]; goal: Cell | null; brief: string; hint: string
}
const start = (x:number,y:number):RobotState => ({ x,y,heading:0,message:'Ready at starting position.',scanned:[] })
export const GRID_SIZE = 7
export const OBSTACLES = [[4, 2], [4, 3], [1, 5]] as const
export const START = start(2,4)
export const arenas: readonly Arena[] = [
  { id:'practice',title:'Training floor',difficulty:'Free practice',size:7,start:START,obstacles:OBSTACLES,checkpoints:[],goal:null,brief:'Learn movement, turns and loops without a mission target.',hint:'Try the square example or create your own route.' },
  { id:'warehouse',title:'Warehouse inventory',difficulty:'Beginner',size:8,start:start(1,6),obstacles:[[3,3],[3,4],[3,5],[3,6],[5,4],[5,5]],checkpoints:[[1,2],[6,2]],goal:[6,6],brief:'Inspect two inventory stations, then park at the loading bay without hitting shelves.',hint:'Use the open aisle above the shelving. Scan while standing on each numbered station.' },
  { id:'rescue',title:'Disaster survey',difficulty:'Intermediate',size:9,start:start(1,7),obstacles:[[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[4,1],[4,2],[4,3],[6,6],[6,7]],checkpoints:[[1,4],[5,4]],goal:[7,1],brief:'Survey two marked locations around debris and return to the marked safe zone.',hint:'Treat dark cells as impassable debris. Use the open row at the survey stations.' },
  { id:'farm',title:'Precision agriculture',difficulty:'Advanced',size:10,start:start(1,8),obstacles:[...Array.from({length:6},(_,i)=>[2,i+2] as const),...Array.from({length:6},(_,i)=>[5,i+2] as const),[8,3],[8,4],[8,5]],checkpoints:[[1,1],[4,1],[7,1]],goal:[7,8],brief:'Sample three crop monitoring points and dock at the far end of the field.',hint:'Navigate the headland instead of crossing planted rows.' },
  { id:'inspection',title:'Industrial inspection',difficulty:'Expert',size:11,start:start(1,9),obstacles:[...Array.from({length:4},(_,i)=>[3,i+6] as const),...Array.from({length:7},(_,i)=>[7,i+2] as const),[2,2],[3,2],[4,2],[8,6]],checkpoints:[[1,5],[5,5],[5,1],[9,1]],goal:[9,9],brief:'Inspect four equipment stations in a constrained facility, then reach the service dock.',hint:'Plan a route through the central passage and around the long equipment barrier.' },
]
export function getArena(id: unknown = 'practice', custom?: unknown): Arena {
  if (id === 'custom') return validateCustomArena(custom)
  const arena = arenas.find(a=>a.id===id)
  if (!arena) throw new Error('Unknown arena.')
  return arena
}
export type CustomArena = { title:string; size:number; start: {x:number;y:number;heading:number}; obstacles: readonly Cell[]; checkpoints: readonly Cell[]; goal:Cell }

export const defaultCustomArena = ():CustomArena => ({title:'My arena',size:7,start:{x:1,y:5,heading:0},obstacles:[],checkpoints:[[1,1]],goal:[5,1]})

export function validateCustomArena(value:unknown):Arena {
  if(!value || typeof value!=='object' || Array.isArray(value))throw new Error('Custom arena is missing.')
  const d=value as Record<string,unknown>, size=d.size
  if(typeof size!=='number'||!Number.isInteger(size)||size<6||size>12)throw new Error('Arena must be 6–12 cells wide.')
  if(typeof d.title!=='string'||!d.title.trim()||d.title.length>60)throw new Error('Enter a name of 1–60 characters.')
  const point=(v:unknown):Cell=>{
    if(!Array.isArray(v)||v.length!==2||!v.every(n=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<size))throw new Error('Cell outside the arena.')
    return [v[0],v[1]]
  }
  const list=(v:unknown,max:number):Cell[]=>{
    if(!Array.isArray(v)||v.length>max)throw new Error('Too many cells in arena.')
    return v.map(point)
  }
  const s=d.start as Record<string,unknown>|undefined
  if(!s||typeof s!=='object'||typeof s.heading!=='number'||!Number.isInteger(s.heading)||s.heading<0||s.heading>3)throw new Error('Invalid starting direction.')
  const [x,y]=point([s.x,s.y]), goal=point(d.goal), obstacles=list(d.obstacles,size*size),checkpoints=list(d.checkpoints,12)
  const key=(p:Cell)=>p.join(',')
  const occupied=[[x,y] as Cell,goal,...obstacles,...checkpoints].map(key)
  if(new Set(occupied).size!==occupied.length)throw new Error('Start, dock, obstacles and checkpoints must occupy different cells.')
  const walls=new Set(obstacles.map(key)),seen=new Set([key([x,y])]),queue:Cell[]=[[x,y]]
  for(let i=0;i<queue.length;i++){
    const [cx,cy]=queue[i]
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const n:Cell=[cx+dx,cy+dy],k=key(n)
      if(n[0]>=0&&n[0]<size&&n[1]>=0&&n[1]<size&&!walls.has(k)&&!seen.has(k)){seen.add(k);queue.push(n)}
    }
  }
  if(![goal,...checkpoints].every(p=>seen.has(key(p))))throw new Error('Every checkpoint and dock must be reachable from the start.')
  return {id:'custom',title:d.title.trim(),size,difficulty:'Teacher designed',start:{...start(x,y),heading:s.heading},obstacles,checkpoints,goal,brief:'Complete the teacher-designed route: scan every checkpoint and finish at the dock.',hint:'Plan a clear route between the numbered checkpoints.'}
}

export const commands: { kind: Command; label: string; category: string; amount: number }[] = [
  { kind:'move',label:'Move forward',category:'Motion',amount:1 },
  { kind:'reverse',label:'Reverse',category:'Motion',amount:1 },
  { kind:'left',label:'Turn left 90°',category:'Motion',amount:1 },
  { kind:'right',label:'Turn right 90°',category:'Motion',amount:1 },
  { kind:'around',label:'Turn around 180°',category:'Motion',amount:1 },
  { kind:'wait',label:'Wait one beat',category:'Motion',amount:1 },
  { kind:'repeat',label:'Repeat',category:'Control',amount:4 },
  { kind:'while-clear',label:'While clear (max repeats)',category:'Control',amount:4 },
  { kind:'if-clear',label:'If path is clear',category:'Sensor',amount:1 },
  { kind:'if-blocked',label:'If path is blocked',category:'Sensor',amount:1 },
  { kind:'if-checkpoint',label:'If on checkpoint',category:'Sensor',amount:1 },
  { kind:'scan',label:'Scan checkpoint',category:'Sensor',amount:1 },
  { kind:'stop',label:'Stop program',category:'Control',amount:1 },
  { kind:'north',label:'Face north',category:'Motion',amount:1 },
  { kind:'east',label:'Face east',category:'Motion',amount:1 },
  { kind:'south',label:'Face south',category:'Motion',amount:1 },
  { kind:'west',label:'Face west',category:'Motion',amount:1 },
  { kind:'if-dock',label:'If at dock',category:'Sensor',amount:1 },
  { kind:'if-scanned',label:'If all checkpoints scanned',category:'Sensor',amount:1 },
  { kind:'end',label:'End group',category:'Control',amount:1 },
]
export const isGroup = (kind:Command) => ['repeat','while-clear','if-clear','if-blocked','if-checkpoint','if-dock','if-scanned'].includes(kind)
export const hasAmount = (kind:Command) => ['move','reverse','repeat','while-clear'].includes(kind)
export const exampleProgram = ():RobotBlock[] => [
  { id:'a',kind:'repeat',amount:4 },{ id:'b',kind:'move',amount:1 },
  { id:'c',kind:'right',amount:1 },{ id:'d',kind:'end',amount:1 },
]
export function missionResult(arena:Arena, frames:Frame[]) {
  const final = frames.at(-1) ?? arena.start
  const blocked = frames.filter(f=>f.message==='Blocked: robot stayed in place.').length
  const atGoal = arena.goal !== null && final.x===arena.goal[0] && final.y===arena.goal[1]
  return { scanned:final.scanned.length, total:arena.checkpoints.length, blocked, atGoal, success:arena.goal!==null && atGoal && final.scanned.length===arena.checkpoints.length && blocked===0 }
}
export function simulate(blocks:RobotBlock[], arena:Arena=getArena()):Frame[] {
  if (blocks.length>100) throw new Error('Use at most 100 blocks.')
  const ends=new Map<number,number>(), stack:number[]=[], ids=new Set<string>()
  for(const [i,b] of blocks.entries()){
    if(!b.id||ids.has(b.id)||!commands.some(c=>c.kind===b.kind)||!Number.isInteger(b.amount)||b.amount<1||b.amount>9) throw new Error('Invalid block or value.')
    ids.add(b.id)
    if(isGroup(b.kind)){stack.push(i);if(stack.length>5)throw new Error('Use at most five nested groups.')}
    if(b.kind==='end'){const opening=stack.pop();if(opening===undefined)throw new Error('End group needs an opening block.');ends.set(opening,i)}
  }
  if(stack.length)throw new Error('Add End group to close every Repeat or If block (including While groups).')
  const frames:Frame[]=[]
  let state={...arena.start,scanned:[] as number[]},budget=500,halted=false
  const spend=()=>{if(--budget<0)throw new Error('Program exceeds the 500-operation simulation limit.')}
  const next=(reverse=false)=>{const h=(state.heading+(reverse?2:0))%4;return{x:state.x+[0,1,0,-1][h],y:state.y+[-1,0,1,0][h]}}
  const clear=(reverse=false)=>{const p=next(reverse);return p.x>=0&&p.x<arena.size&&p.y>=0&&p.y<arena.size&&!arena.obstacles.some(([x,y])=>x===p.x&&y===p.y)}
  const checkpoint=()=>arena.checkpoints.findIndex(([x,y])=>x===state.x&&y===state.y)
  const emit=(b:RobotBlock,message:string)=>{state={...state,message};frames.push({...state,blockId:b.id})}
  function execute(from:number,to:number){
    for(let i=from;i<to&&!halted;i++){
      spend();const b=blocks[i]
      if(isGroup(b.kind)){
        const end=ends.get(i)!
        if(b.kind==='while-clear'){
          emit(b,'While clear: at most '+b.amount+' iterations.')
          for(let n=0;n<b.amount&&!halted&&clear();n++){spend();execute(i+1,end)}
        }else{
          const count=b.kind==='repeat'?b.amount:b.kind==='if-clear'?Number(clear()):b.kind==='if-blocked'?Number(!clear()):b.kind==='if-checkpoint'?Number(checkpoint()>=0):b.kind==='if-dock'?Number(arena.goal!==null&&state.x===arena.goal[0]&&state.y===arena.goal[1]):Number(arena.checkpoints.length>0&&state.scanned.length===arena.checkpoints.length)
          emit(b,b.kind==='repeat'?'Repeat '+count+' times.':b.kind==='if-clear'?(count?'Path clear: enter group.':'Path blocked: skip group.'):(count?'Condition true: enter group.':'Condition false: skip group.'))
          for(let n=0;n<count&&!halted;n++){spend();execute(i+1,end)}
        }
        i=end
      }else if(b.kind==='move'||b.kind==='reverse'){
        const reverse=b.kind==='reverse'
        for(let n=0;n<b.amount;n++){spend();if(!clear(reverse)){emit(b,'Blocked: robot stayed in place.');break}state={...state,...next(reverse)};emit(b,reverse?'Reversed one cell.':'Moved one cell.')}
      }else if(b.kind==='scan'){
        const index=checkpoint()
        if(index<0)emit(b,'No checkpoint here.')
        else if(state.scanned.includes(index))emit(b,'Checkpoint already scanned.')
        else{state={...state,scanned:[...state.scanned,index]};emit(b,'Scanned checkpoint '+(index+1)+'.')}
      }else if(b.kind==='stop'){emit(b,'Program stopped by command.');halted=true}
      else{
        if(b.kind==='left')state.heading=(state.heading+3)%4
        if(b.kind==='right')state.heading=(state.heading+1)%4
        if(b.kind==='around')state.heading=(state.heading+2)%4
        const direction=['north','east','south','west'].indexOf(b.kind)
        if(direction>=0)state.heading=direction
        emit(b,direction>=0?'Facing '+b.kind+'.':b.kind==='wait'?'Waited one beat.':b.kind==='left'?'Turned left.':b.kind==='right'?'Turned right.':'Turned around.')
      }
    }
  }
  execute(0,blocks.length)
  return frames
}
