import type { BlockKind } from './domain'

export type GraphicLayout='process'|'comparison'|'cycle'|'hierarchy'|'callout'|'matrix'|'timeline'|'stack'|'checklist'|'experiment'
export type GraphicTheme='paper'|'dark'|'blueprint'
export type GraphicDraft={layout:GraphicLayout;theme:GraphicTheme;title:string;items:[string,string,string]}
export const layouts: {id:GraphicLayout;name:string}[]=[
  {id:'process',name:'Process flow'},{id:'comparison',name:'Three-way comparison'},{id:'cycle',name:'Feedback cycle'},
  {id:'hierarchy',name:'System hierarchy'},{id:'callout',name:'Key concept'},{id:'matrix',name:'Classification matrix'},
  {id:'timeline',name:'Three-stage timeline'},{id:'stack',name:'Layered system'},{id:'checklist',name:'Build checklist'},{id:'experiment',name:'Experiment board'},
]
export const graphicPresets:{id:string;title:string;category:string;draft:GraphicDraft}[]=[
  ['sense','Sense, think, act','Robotics','process','Sensor input','Controller decision','Motor output'],
  ['feedback','Closed-loop control','Robotics','cycle','Measure output','Compare with target','Adjust action'],
  ['drive','Drive systems','Mechanisms','comparison','Differential drive','Steered wheels','Tracked drive'],
  ['parts','Robot subsystems','Robotics','hierarchy','Robot controller','Sensors and inputs','Actuators and outputs'],
  ['energy','Energy path','Electronics','process','Power source','Driver circuit','Motor load'],
  ['signal','Signal chain','Electronics','stack','Physical quantity','Electrical signal','Digital decision'],
  ['types','Sensor categories','Sensors','matrix','Contact sensors','Distance sensors','Light sensors'],
  ['obstacle','Obstacle response','Programming','process','Check ahead','Select action','Repeat check'],
  ['loop','Programming loop','Programming','cycle','Read condition','Execute body','Update state'],
  ['debug','Debugging workflow','Programming','timeline','Predict behavior','Run and observe','Fix and retest'],
  ['safety','Before powering up','Safety','checklist','Check connections','Clear the workspace','Check power rating'],
  ['test','Engineering test plan','Activities','experiment','Change one variable','Record observations','Compare results'],
  ['build','Build sequence','Activities','timeline','Assemble structure','Connect components','Test carefully'],
  ['criteria','Design criteria','Activities','matrix','Function','Reliability','Safety'],
  ['gear','Gear ratio tradeoff','Mechanisms','comparison','Speed','Torque','Gear tooth count'],
  ['data','From data to action','Programming','stack','Raw sensor reading','Filtered observation','Control command'],
  ['hypothesis','Predict and explain','Activities','callout','Make a prediction','Explain your reasoning','Test with evidence'],
  ['review','Exit ticket','Assessment','checklist','Name a component','Describe its function','Explain one improvement'],
].map(([id,title,category,layout,a,b,c])=>({id,title,category,draft:{title,layout:layout as GraphicLayout,theme:'paper',items:[a,b,c]}}))
export const sectionPresets:{id:string;name:string;blocks:{type:BlockKind;content:string}[]}[]=[
  {id:'objectives',name:'Learning objectives',blocks:[{type:'heading',content:'By the end of this lesson'},{type:'text',content:'Identify the main components.\nExplain how they interact.\nDemonstrate the concept in a practical activity.'}]},
  {id:'worked',name:'Worked example',blocks:[{type:'heading',content:'Problem'},{type:'text',content:'Describe the problem and starting conditions.'},{type:'heading',content:'Solution and reasoning'},{type:'text',content:'Explain each step and check the outcome.'}]},
  {id:'activity',name:'Hands-on build',blocks:[{type:'heading',content:'Materials and safety'},{type:'text',content:'List the equipment and checks before starting.'},{type:'heading',content:'Build and test'},{type:'text',content:'Record the sequence, expected result and actual result.'}]},
  {id:'challenge',name:'Robotics challenge',blocks:[{type:'heading',content:'Mission brief'},{type:'text',content:'Describe the scenario, obstacles and destination.'},{type:'heading',content:'Success criteria'},{type:'text',content:'Define the required behavior and how it will be tested.'}]},
  {id:'compare',name:'Compare two approaches',blocks:[{type:'heading',content:'Approach A'},{type:'text',content:'Explain the first approach, its strengths and limitations.'},{type:'heading',content:'Approach B'},{type:'text',content:'Compare the alternative using the same criteria.'}]},
  {id:'quiz',name:'Knowledge check',blocks:[{type:'heading',content:'Check your understanding'},{type:'text',content:'1. What is the main idea?\n2. Why does it matter?\n3. Predict what happens if one input changes.'}]},
  {id:'debug',name:'Troubleshooting',blocks:[{type:'heading',content:'Observe the symptom'},{type:'text',content:'Describe what happened, what was expected, and what changed.'},{type:'heading',content:'Test a hypothesis'},{type:'text',content:'Change one factor and record the result.'}]},
  {id:'reflection',name:'Reflection and extension',blocks:[{type:'heading',content:'What did we learn?'},{type:'text',content:'Summarize the concept, identify one limitation, and propose an improvement.'}]},
]
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
function wrap(s:string,max:number,lines:number){
  const words=s.trim().split(/\s+/).flatMap(w=>w.length>max?Array.from({length:Math.ceil(w.length/max)},(_,i)=>w.slice(i*max,(i+1)*max)): [w])
  const result:string[]=[]
  for(const word of words){const last=result.at(-1);if(last&&last.length+1+word.length<=max)result[result.length-1]=last+' '+word;else result.push(word)}
  if(result.length>lines){result.length=lines;result[lines-1]=result[lines-1].slice(0,max-1)+'…'}
  return result
}
export function renderGraphic(draft:GraphicDraft):string{
  const {layout,theme}=draft
  const colors=theme==='dark'?['#202923','#e9ecdf','#35473a','#c2d2b4','#eb9973']:theme==='blueprint'?['#163145','#e7f3f6','#254a60','#9dcddd','#ffd19a']:['#f7f4eb','#292d26','#e5e8db','#565d51','#a83520']
  const [bg,ink,panel,muted,accent]=colors
  const title=draft.title.slice(0,70),items=draft.items.map(s=>s.slice(0,80))
  const text=(x:number,y:number,value:string,size=23,max=24,lines=3,anchor='middle',color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="'+size+'">'+wrap(value,max,lines).map((line,i)=>'<tspan x="'+x+'" dy="'+(i?size*1.22:0)+'">'+escape(line)+'</tspan>').join('')+'</text>'
  const rect=(x:number,y:number,w:number,h:number)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="'+panel+'" stroke="'+muted+'" stroke-width="1.6"/>'
  const arrow=(x:number,y:number,x2:number,y2:number)=>'<path d="M'+x+' '+y+'L'+x2+' '+y2+'" fill="none" stroke="'+accent+'" stroke-width="3" marker-end="url(#arrow)"/>'
  const card=(i:number,x:number,y:number,w:number,h:number)=>rect(x,y,w,h)+text(x+18,y+28,'0'+(i+1),15,8,1,'start',accent)+text(x+w/2,y+h*.43,items[i],22,Math.max(12,Math.floor((w-30)/13)),3)
  let body=''
  if(layout==='process'||layout==='comparison'||layout==='timeline'){
    body=items.map((_,i)=>card(i,44+i*302,210,268,205)).join('')
    if(layout==='process')body+=arrow(315,312,342,312)+arrow(617,312,644,312)
    if(layout==='timeline')body+='<path d="M178 450H782" stroke="'+accent+'" stroke-width="3"/>'+items.map((_,i)=>'<circle cx="'+(178+i*302)+'" cy="450" r="8" fill="'+accent+'"/>').join('')
    if(layout==='comparison')body+=text(480,470,'COMPARE USING THE SAME CRITERIA',16,55,1,'middle',muted)
  }else if(layout==='cycle'){
    body=arrow(606,242,752,351)+arrow(660,440,300,440)+arrow(205,350,354,243)+card(0,340,168,280,115)+card(1,638,350,280,115)+card(2,42,350,280,115)
  }else if(layout==='hierarchy'){
    body=arrow(480,290,242,360)+arrow(480,290,718,360)+card(0,315,175,330,115)+card(1,65,360,350,125)+card(2,545,360,350,125)
  }else if(layout==='stack'||layout==='checklist'){
    body=items.map((item,i)=>rect(95,170+i*112,770,96)+text(145,225+i*112,layout==='checklist'?'□':'0'+(i+1),30,5,1,'middle',accent)+text(194,215+i*112,item,24,48,2,'start')).join('')
  }else if(layout==='matrix'){
    body=items.map((item,i)=>rect(46,175+i*104,868,90)+text(94,227+i*104,'0'+(i+1),22,4,1,'middle',accent)+text(160,217+i*104,item,23,52,2,'start')).join('')+text(480,514,'ORGANIZE • CLASSIFY • DISCUSS',17,50,1,'middle',muted)
  }else if(layout==='callout'){
    body=rect(55,180,850,150)+text(480,232,items[0],32,40,2)+card(1,55,365,410,135)+card(2,495,365,410,135)
  }else{
    body=card(0,45,180,276,300)+card(1,342,180,276,300)+card(2,639,180,276,300)+text(480,515,'PREDICT → OBSERVE → EXPLAIN',16,52,1,'middle',muted)
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600"><rect width="960" height="600" fill="'+bg+'"/><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="'+accent+'"/></marker></defs><g font-family="Arial,sans-serif"><path d="M36 38H924M36 562H924" stroke="'+muted+'"/>'+text(42,70,'CODNBOTS / TEACHING GRAPHIC',16,60,1,'start',accent)+text(42,116,title,32,48,2,'start')+body+text(42,584,'FIELD STUDIO • EDITABLE SOURCE IN DESIGN TOOL / STATIC INSERTION',13,88,1,'start',muted)+'</g></svg>'
}
export const graphicCaption=(draft:GraphicDraft)=>draft.title.slice(0,70)+': '+draft.items.map(s=>s.slice(0,80)).join(' · ')+'. Concept teaching graphic.'
