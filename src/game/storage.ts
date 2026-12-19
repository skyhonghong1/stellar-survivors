export type SaveSlot = {
  id: string
  name: string
  seed: string
  wave: number
  createdAt: number
  updatedAt: number
}

/** A position in the save list. Empty positions are kept so they can also be reordered. */
export type SaveEntry = {
  slotId: string
  save: SaveSlot | null
}

export type SharedSave = {
  name: string
  seed: string
  wave: number
  createdAt: number
}

const SAVES_KEY = 'stellar-saves-v1'
export const MIN_SLOTS = 6
export const MAX_NAME_LENGTH = 24
const TOKEN_PREFIX = 'SVS1.'

function uid(prefix: string) {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}_${crypto.randomUUID()}`
  } catch {}
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function makeEmptyEntry(): SaveEntry {
  return { slotId: uid('slot'), save: null }
}

function makeEntry(save: SaveSlot): SaveEntry {
  return { slotId: uid('slot'), save }
}

export function normalizeSaveName(value: string, fallback = '未命名存档') {
  const clean = value.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH)
  return clean || fallback
}

export function makeSeed() {
  const values = new Uint32Array(2)
  try {
    crypto.getRandomValues(values)
    return Array.from(values, (value) => value.toString(36)).join('-')
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }
}

export function createSave(name?: string): SaveSlot {
  const now = Date.now()
  return {
    id: uid('save'),
    name: normalizeSaveName(name || `星舰 ${new Date(now).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })}`),
    seed: makeSeed(),
    wave: 1,
    createdAt: now,
    updatedAt: now,
  }
}

export function padEntries(entries: SaveEntry[]) {
  const next = [...entries]
  while (next.length < MIN_SLOTS) next.push(makeEmptyEntry())
  return next
}

function isSaveSlot(value: unknown): value is SaveSlot {
  if (!value || typeof value !== 'object') return false
  const slot = value as Partial<SaveSlot>
  return (
    typeof slot.id === 'string' &&
    typeof slot.name === 'string' &&
    typeof slot.seed === 'string' &&
    typeof slot.wave === 'number' &&
    typeof slot.createdAt === 'number' &&
    typeof slot.updatedAt === 'number'
  )
}

export function loadEntries(): SaveEntry[] {
  try {
    const raw = localStorage.getItem(SAVES_KEY)
    if (!raw) return padEntries([])
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return padEntries([])
    const seen = new Set<string>()
    const entries: SaveEntry[] = []
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue
      const candidate = item as Partial<SaveEntry>
      if (typeof candidate.slotId !== 'string' || seen.has(candidate.slotId)) continue
      if (candidate.save !== null && !isSaveSlot(candidate.save)) continue
      seen.add(candidate.slotId)
      entries.push({ slotId: candidate.slotId, save: candidate.save === null ? null : { ...candidate.save } })
      if (entries.length >= 48) break
    }
    return padEntries(entries)
  } catch {
    return padEntries([])
  }
}

export function persistEntries(entries: SaveEntry[]) {
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(entries))
  } catch {}
}

export function fillEntry(entries: SaveEntry[], slotId: string, save: SaveSlot): SaveEntry[] {
  const index = entries.findIndex((entry) => entry.slotId === slotId)
  if (index === -1) return [...entries, { slotId: uid('slot'), save }]
  return entries.map((entry, i) => (i === index ? { ...entry, save } : entry))
}

export function createEntryForSave(entries: SaveEntry[], save: SaveSlot): SaveEntry[] {
  const index = entries.findIndex((entry) => entry.save === null)
  if (index === -1) return [...entries, makeEntry(save)]
  return entries.map((entry, i) => (i === index ? { ...entry, save } : entry))
}

export function moveEntryTo(entries: SaveEntry[], slotId: string, targetIndex: number): SaveEntry[] {
  const from = entries.findIndex((entry) => entry.slotId === slotId)
  if (from === -1) return entries
  const to = Math.min(entries.length - 1, Math.max(0, targetIndex))
  if (from === to) return entries
  const next = [...entries]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

export function renameSlot(entries: SaveEntry[], slotId: string, name: string): SaveEntry[] {
  const clean = normalizeSaveName(name)
  return entries.map((entry) =>
    entry.slotId === slotId && entry.save
      ? { ...entry, save: { ...entry.save, name: clean, updatedAt: Date.now() } }
      : entry,
  )
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(input: string) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function encodeSaveToken(save: SaveSlot) {
  const payload = { app: 'stellar-survivors', v: 1, name: save.name, seed: save.seed, wave: save.wave, createdAt: save.createdAt }
  return TOKEN_PREFIX + bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)))
}

export function decodeShareInput(input: string): SharedSave | null {
  let value = input.trim()
  if (!value) return null

  const marker = '#import='
  const markerIndex = value.indexOf(marker)
  if (markerIndex !== -1) value = value.slice(markerIndex + marker.length)
  try {
    value = decodeURIComponent(value)
  } catch {}
  value = value.trim()

  if (!value.startsWith(TOKEN_PREFIX)) return null
  try {
    const bytes = base64UrlToBytes(value.slice(TOKEN_PREFIX.length))
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<SharedSave> & { app?: string; v?: number }
    if (parsed.app !== 'stellar-survivors' || parsed.v !== 1) return null
    if (typeof parsed.name !== 'string' || typeof parsed.seed !== 'string') return null
    if (typeof parsed.wave !== 'number' || typeof parsed.createdAt !== 'number') return null
    return {
      name: normalizeSaveName(parsed.name, '导入存档'),
      seed: parsed.seed.slice(0, 96),
      wave: Math.max(1, Math.round(parsed.wave)),
      createdAt: parsed.createdAt,
    }
  } catch {
    return null
  }
}

export function saveFromShared(shared: SharedSave): SaveSlot {
  const now = Date.now()
  return {
    id: uid('save'),
    name: normalizeSaveName(shared.name, '导入存档'),
    seed: shared.seed,
    wave: shared.wave,
    createdAt: shared.createdAt,
    updatedAt: now,
  }
}

export function readImportFromLocation() {
  if (typeof window === 'undefined') return ''
  const hash = window.location.hash
  const marker = '#import='
  if (!hash.startsWith(marker)) return ''
  try {
    return decodeURIComponent(hash.slice(marker.length))
  } catch {
    return hash.slice(marker.length)
  }
}

let saveDateFormatter: Intl.DateTimeFormat | undefined

export function formatSaveDate(timestamp: number) {
  try {
    saveDateFormatter ??= new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit' })
    return saveDateFormatter.format(timestamp)
  } catch {
    return ''
  }
}