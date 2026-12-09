import { commands, exampleProgram, getArena, type ArenaId, type RobotBlock } from './robot-program'

export const PROGRAM_KEY = 'codnbots-grid-program-v1'
export const MAX_PROGRAM_BYTES = 128 * 1024
type Reader = Pick<Storage, 'getItem'>
type Writer = Pick<Storage, 'getItem' | 'setItem'>

function validateBlocks(value: unknown): RobotBlock[] {
  if (!Array.isArray(value) || value.length > 100) throw new Error('Use at most 100 blocks.')
  const ids = new Set<string>()
  return value.map((item: unknown) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) throw new Error('Invalid block.')
    const b = item as Record<string, unknown>
    const command = commands.find(c => c.kind === b.kind)
    if (typeof b.id !== 'string' || !b.id.trim() || b.id.length > 128 || ids.has(b.id) ||
        !command || typeof b.amount !== 'number' || !Number.isInteger(b.amount) || b.amount < 1 || b.amount > 9) {
      throw new Error('Invalid block, duplicate ID or value.')
    }
    ids.add(b.id)
    // Project known fields only. Drafts may have unclosed groups; Run validates execution.
    return { id: b.id, kind: command.kind, amount: b.amount }
  })
}
export function serializeProgram(blocks: RobotBlock[], arenaId: ArenaId = 'practice'): string {
  const arena = getArena(arenaId)
  return JSON.stringify({ format: 'codnbots-grid-program', schemaVersion: '1.0', ...(arena.id === 'practice' ? {} : { arenaId: arena.id }), blocks: validateBlocks(blocks) }, null, 2)
}
export function parseProgramDocument(text: string): { blocks: RobotBlock[]; arenaId: ArenaId } {
  if (new TextEncoder().encode(text).byteLength > MAX_PROGRAM_BYTES) throw new Error('Choose a program file up to 128 KiB.')
  let data: unknown
  try { data = JSON.parse(text) } catch { throw new Error('Invalid program JSON.') }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('Invalid program format.')
  const file = data as Record<string, unknown>
  if (file.format !== 'codnbots-grid-program') throw new Error('Choose a CodnBots grid program.')
  if (file.schemaVersion !== '1.0') throw new Error('Unsupported program version.')
  return { blocks: validateBlocks(file.blocks), arenaId: getArena(file.arenaId === undefined ? 'practice' : file.arenaId).id }
}
export function parseProgram(text: string): RobotBlock[] { return parseProgramDocument(text).blocks }
export function readSavedProgram(storage: Reader) {
  const raw = storage.getItem(PROGRAM_KEY)
  const document = raw === null ? { blocks: exampleProgram(), arenaId: 'practice' as ArenaId } : parseProgramDocument(raw)
  return { raw, blocks: document.blocks, ...(document.arenaId === 'practice' ? {} : { arenaId: document.arenaId }) }
}
export function saveProgram(storage: Writer, blocks: RobotBlock[], expectedRaw: string | null, arenaId: ArenaId = 'practice'): string {
  const current = storage.getItem(PROGRAM_KEY)
  if (current !== expectedRaw) throw new Error('Saved program changed in another tab. Download your current work, then reopen the lab.')
  // Never replace unreadable stored data, even if the caller saw that same raw value.
  if (current !== null) parseProgram(current)
  const text = serializeProgram(blocks, arenaId)
  storage.setItem(PROGRAM_KEY, text)
  return text
}
