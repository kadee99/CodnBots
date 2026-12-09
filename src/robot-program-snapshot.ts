import { commands, simulate, getArena, isGroup, hasAmount, missionResult, type RobotBlock } from './robot-program'
import { parseProgramDocument } from './robot-program-storage'

export const BLOCKS_PER_SNAPSHOT = 10

export interface ProgramSnapshot {
  svg: string
  caption: string
  filename: string
}

export function createProgramSnapshots(raw: string): ProgramSnapshot[] {
  const { blocks, arenaId, customArena } = parseProgramDocument(raw)
  const arena = getArena(arenaId, customArena)
  const {start:START,obstacles:OBSTACLES,size:GRID_SIZE} = arena
  if (!blocks.length) throw new Error('Save a nonempty Block Lab program first.')
  const frames = simulate(blocks, arena)
  const final = frames.at(-1) ?? START
  const headings = ['north', 'east', 'south', 'west']
  const points = [START, ...frames]
  const pages = Math.ceil(blocks.length / BLOCKS_PER_SNAPSHOT)
  const xml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const label = (x: number, y: number, text: string, size = 18, color = '#292d26') => '<text x="' + x + '" y="' + y + '" font-family="Arial,sans-serif" font-size="' + size + '" fill="' + color + '">' + xml(text) + '</text>'
  const color = (block: RobotBlock) => commands.find(c=>c.kind===block.kind)?.category === 'Sensor' ? '#42667a' : commands.find(c=>c.kind===block.kind)?.category === 'Control' ? '#a43e27' : '#536b60'
  const descriptions = blocks.map(block => {
    const command = commands.find(c => c.kind === block.kind)!
    return block.kind === 'repeat' ? 'Repeat ' + block.amount + ' times' : block.kind === 'move' || block.kind === 'reverse' ? command.label + ' ' + block.amount + (block.amount === 1 ? ' cell' : ' cells') : hasAmount(block.kind) ? command.label + ': ' + block.amount : command.label
  })
  let depth = 0
  const indents = blocks.map(block => {
    if (block.kind === 'end') depth--
    const indent = depth
    if (isGroup(block.kind)) depth++
    return indent
  })
  const cell = 315 / GRID_SIZE
  const gx = 700, gy = 190
  const position = (p: {x:number;y:number}) => (gx + p.x * cell + cell/2) + ',' + (gy + p.y * cell + cell/2)
  const result = missionResult(arena, frames)
  const blocked = result.blocked
  const markers = arena.checkpoints.map(([x,y],i)=>'<circle cx="'+(gx+x*cell+cell/2)+'" cy="'+(gy+y*cell+cell/2)+'" r="'+(cell*.25)+'" fill="'+(final.scanned.includes(i)?'#536b60':'#d5a04a')+'"/>' + label(gx+x*cell+cell*.35,gy+y*cell+cell*.65,String(i+1),12,'#ffffff')).join('') + (arena.goal ? '<rect x="'+(gx+arena.goal[0]*cell+4)+'" y="'+(gy+arena.goal[1]*cell+4)+'" width="'+(cell-8)+'" height="'+(cell-8)+'" fill="none" stroke="#536b60" stroke-width="3"/>' : '')
  return Array.from({length: pages}, (_, page) => {
    const offset = page * BLOCKS_PER_SNAPSHOT
    const end = Math.min(offset + BLOCKS_PER_SNAPSHOT, blocks.length)
    const rows = blocks.slice(offset,end).map((block,i) => {
      const x = 70 + indents[offset+i] * 13, y = 174 + i * 43
      return label(29,y+25,String(offset+i+1),16,'#565d51') +
        '<rect x="'+x+'" y="'+y+'" width="'+(620-x)+'" height="36" rx="4" fill="'+color(block)+'"/>' +
        label(x+12,y+24,descriptions[offset+i],19,'#ffffff')
    }).join('')
    const grid = Array.from({length: GRID_SIZE+1}, (_,i) => '<path d="M'+(gx+i*cell)+' '+gy+'V'+(gy+GRID_SIZE*cell)+' M'+gx+' '+(gy+i*cell)+'H'+(gx+GRID_SIZE*cell)+'" stroke="#b8bbae" fill="none"/>').join('')
    const obstacles = OBSTACLES.map(([x,y]) => '<rect x="'+(gx+x*cell+3)+'" y="'+(gy+y*cell+3)+'" width="'+(cell-6)+'" height="'+(cell-6)+'" fill="#292d26"/>').join('')
    const [fx,fy] = position(final).split(',')
    const [sx,sy] = position(START).split(',')
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 720" width="1100" height="720" role="img" aria-label="Saved Block Lab program and full simulation path">'+
      '<rect width="1100" height="720" fill="#f7f4eb"/><rect x="18" y="18" width="1064" height="684" fill="none" stroke="#b8bbae"/>'+
      label(34,48,'CODNBOTS / BLOCK LAB — STATIC TEACHING SNAPSHOT',15,'#a83520')+
      label(34,93,'Program blocks and simulated path',32)+
      label(34,127,'Blocks '+(offset+1)+'–'+end+' of '+blocks.length+' · Page '+(page+1)+' of '+pages,18,'#565d51')+
      label(gx,163,arena.title.slice(0,28).toUpperCase(),17,'#565d51')+
      rows+'<rect x="'+gx+'" y="'+gy+'" width="315" height="315" fill="#e8e7da"/>' +grid+obstacles+markers+
      '<polyline points="'+points.map(position).join(' ')+'" stroke="#a83520" stroke-width="4" stroke-dasharray="7 4" fill="none"/>'+
      '<circle cx="'+sx+'" cy="'+sy+'" r="9" fill="#f7f4eb" stroke="#a83520" stroke-width="3"/>'+
      '<g transform="translate('+fx+' '+fy+') rotate('+final.heading*90+')"><rect x="-15" y="-16" width="30" height="32" rx="4" fill="#536b60" stroke="#292d26"/><path d="M-8 -5L0 -13L8 -5Z" fill="#f7f4eb"/></g>'+
      label(gx,539,'Final cell ('+(final.x+1)+', '+(final.y+1)+'), '+headings[final.heading],18)+
      label(gx,566,frames.length+' trace steps · '+blocked+' blocked moves',17)+
      label(gx,593,arena.goal ? result.scanned+'/'+result.total+' scanned · '+(result.success?'MISSION COMPLETE':'MISSION INCOMPLETE') : 'Circle = start · dark cells = obstacles',15,'#565d51')+
      label(34,650,'Full path is identical on each page. Static image; not executable code or hardware telemetry.',17,'#565d51')+
      label(34,680,'Grid coordinates are 1-based. Saved program is simulated from the initial state.',15,'#565d51')+'</svg>'
    return {
      svg,
      filename: 'block-lab-program-'+(page+1)+'-of-'+pages+'.svg',
      caption: 'Block Lab snapshot: blocks '+(offset+1)+'–'+end+' of '+blocks.length+' (page '+(page+1)+'/'+pages+'). Full simulated path ends at cell ('+(final.x+1)+', '+(final.y+1)+'), facing '+headings[final.heading]+'. '+frames.length+' trace steps; '+blocked+' blocked moves. Arena: '+arena.title+'. '+(arena.goal ? result.scanned+'/'+result.total+' checkpoints; '+(result.success?'mission complete. ':'mission incomplete. ') : '')+'Static illustration of a saved program, not physical robot telemetry.',
    }
  })
}
