import { type ArenaId,type Command,type RobotBlock,exampleProgram } from './robot-program'
const make=(steps:(Command|[Command,number])[])=>steps.map((s,i):RobotBlock=>({id:'preset-'+i,kind:typeof s==='string'?s:s[0],amount:typeof s==='string'?1:s[1]}))
export const presets: {id:string;title:string;arenaId:ArenaId;description:string;blocks:()=>RobotBlock[]}[]=[
  {id:'square',title:'Square patrol',arenaId:'practice',description:'Repeat a forward-and-turn pattern.',blocks:exampleProgram},
  {id:'wall',title:'Wall detection',arenaId:'practice',description:'Use a bounded while loop, then turn at a wall.',blocks:()=>make([['while-clear',9],'move','end','if-blocked','around','end'])},
  {id:'reverse',title:'Reverse parking',arenaId:'practice',description:'Practice reversing while preserving heading.',blocks:()=>make(['north',['move',2],['reverse',2],'stop'])},
  {id:'warehouse',title:'Warehouse worked example',arenaId:'warehouse',description:'Complete both scans and reach the dock.',blocks:()=>make([['move',4],'scan','east',['move',5],'scan','south',['move',4]])},
  {id:'rescue',title:'Disaster survey worked example',arenaId:'rescue',description:'Follow a clear route around debris.',blocks:()=>make([['move',3],'scan','east',['move',4],'scan','north',['move',3],'east',['move',2]])},
  {id:'farm',title:'Farm worked example',arenaId:'farm',description:'Scan three crop stations and dock.',blocks:()=>make([['move',7],'scan','east',['move',3],'scan',['move',3],'scan','south',['move',7]])},
  {id:'inspection',title:'Inspection worked example',arenaId:'inspection',description:'Complete the expert inspection mission.',blocks:()=>make([['move',4],'scan','east',['move',4],'scan','north',['move',4],'scan','east',['move',4],'scan','south',['move',8]])},
]
