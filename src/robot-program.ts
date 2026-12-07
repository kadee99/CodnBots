export type Command = 'move' | 'left' | 'right' | 'wait' | 'repeat' | 'if-clear' | 'end'
export type RobotBlock = { id: string; kind: Command; amount: number }
export type RobotState = { x: number; y: number; heading: number; message: string }
export type Frame = RobotState & { blockId: string }
export const GRID_SIZE = 7
export const OBSTACLES = [[4, 2], [4, 3], [1, 5]] as const
export const START: RobotState = { x: 2, y: 4, heading: 0, message: 'Ready at starting position.' }
export const commands: { kind: Command; label: string; category: string; amount: number }[] = [
  { kind: 'move', label: 'Move forward', category: 'Motion', amount: 1 },
  { kind: 'left', label: 'Turn left 90°', category: 'Motion', amount: 1 },
  { kind: 'right', label: 'Turn right 90°', category: 'Motion', amount: 1 },
  { kind: 'wait', label: 'Wait one beat', category: 'Motion', amount: 1 },
  { kind: 'repeat', label: 'Repeat', category: 'Control', amount: 4 },
  { kind: 'if-clear', label: 'If path is clear', category: 'Sensor', amount: 1 },
  { kind: 'end', label: 'End group', category: 'Control', amount: 1 },
]
export const exampleProgram = (): RobotBlock[] => [
  { id: 'a', kind: 'repeat', amount: 4 }, { id: 'b', kind: 'move', amount: 1 },
  { id: 'c', kind: 'right', amount: 1 }, { id: 'd', kind: 'end', amount: 1 },
]
export function simulate(blocks: RobotBlock[]): Frame[] {
  if (blocks.length > 100) throw new Error('Use at most 100 blocks.')
  const ends = new Map<number, number>()
  const stack: number[] = []
  const ids = new Set<string>()
  for (const [i, b] of blocks.entries()) {
    if (!b.id || ids.has(b.id) || !commands.some(c => c.kind === b.kind) || !Number.isInteger(b.amount) || b.amount < 1 || b.amount > 9) throw new Error('Invalid block or value.')
    ids.add(b.id)
    if (b.kind === 'repeat' || b.kind === 'if-clear') { stack.push(i); if (stack.length > 5) throw new Error('Use at most five nested groups.') }
    if (b.kind === 'end') {
      const start = stack.pop()
      if (start === undefined) throw new Error('End group needs an opening block.')
      ends.set(start, i)
    }
  }
  if (stack.length) throw new Error('Add End group to close every Repeat or If block.')
  const frames: Frame[] = []
  let state = { ...START }
  let budget = 500
  const spend = () => { if (--budget < 0) throw new Error('Program exceeds the 500-operation simulation limit.') }
  const next = () => ({ x: state.x + [0, 1, 0, -1][state.heading], y: state.y + [-1, 0, 1, 0][state.heading] })
  const clear = () => { const p = next(); return p.x >= 0 && p.x < GRID_SIZE && p.y >= 0 && p.y < GRID_SIZE && !OBSTACLES.some(([x, y]) => x === p.x && y === p.y) }
  const emit = (b: RobotBlock, message: string) => { state = { ...state, message }; frames.push({ ...state, blockId: b.id }) }
  function execute(from: number, to: number) {
    for (let i = from; i < to; i++) {
      spend()
      const b = blocks[i]
      if (b.kind === 'repeat' || b.kind === 'if-clear') {
        const end = ends.get(i)!
        const count = b.kind === 'repeat' ? b.amount : clear() ? 1 : 0
        emit(b, b.kind === 'repeat' ? 'Repeat ' + count + ' times.' : count ? 'Path clear: enter group.' : 'Path blocked: skip group.')
        for (let n = 0; n < count; n++) { spend(); execute(i + 1, end) }
        i = end
      } else if (b.kind === 'move') {
        for (let n = 0; n < b.amount; n++) {
          spend()
          if (!clear()) { emit(b, 'Blocked: robot stayed in place.'); break }
          state = { ...state, ...next() }; emit(b, 'Moved one cell.')
        }
      } else {
        if (b.kind === 'left') state.heading = (state.heading + 3) % 4
        if (b.kind === 'right') state.heading = (state.heading + 1) % 4
        emit(b, b.kind === 'wait' ? 'Waited one beat.' : b.kind === 'left' ? 'Turned left.' : 'Turned right.')
      }
    }
  }
  execute(0, blocks.length)
  return frames
}
