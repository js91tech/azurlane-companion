import type { InventoryState } from '../types'
import { emptyInventory } from './inventory'

/** Compact cross-device sync: base64url JSON of owned ship IDs + gear counts. */

type CompactPayload = {
  v: 1
  s: string[]
  g: [string, number][]
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4))
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

async function gzipEncode(text: string): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') {
    return new TextEncoder().encode(text)
  }
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))
  const buf = await new Response(stream).arrayBuffer()
  return new Uint8Array(buf)
}

async function gzipDecode(bytes: Uint8Array): Promise<string> {
  if (typeof DecompressionStream === 'undefined') {
    return new TextDecoder().decode(bytes)
  }
  try {
    const ab = new ArrayBuffer(bytes.byteLength)
    new Uint8Array(ab).set(bytes)
    const stream = new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))
    return await new Response(stream).text()
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

export async function encodeSyncCode(state: InventoryState): Promise<string> {
  const payload: CompactPayload = {
    v: 1,
    s: Object.entries(state.ships)
      .filter(([, e]) => e.owned)
      .map(([id]) => id)
      .sort(),
    g: Object.entries(state.gear)
      .filter(([, e]) => e.owned && e.count > 0)
      .map(([id, e]) => [id, e.count] as [string, number])
      .sort((a, b) => a[0].localeCompare(b[0])),
  }
  const json = JSON.stringify(payload)
  const compressed = await gzipEncode(json)
  return `ALC1.${toBase64Url(compressed)}`
}

export async function decodeSyncCode(code: string): Promise<InventoryState> {
  const trimmed = code.trim().replace(/\s+/g, '')
  if (!trimmed.startsWith('ALC1.')) {
    throw new Error('Not a valid sync code (expected ALC1.…)')
  }
  const bytes = fromBase64Url(trimmed.slice(5))
  const json = await gzipDecode(bytes)
  const parsed = JSON.parse(json) as CompactPayload
  if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.s)) {
    throw new Error('Invalid sync payload')
  }
  const inv = emptyInventory()
  for (const id of parsed.s) {
    inv.ships[id] = { owned: true }
  }
  for (const [id, count] of parsed.g ?? []) {
    inv.gear[id] = { owned: true, count: Math.max(1, Number(count) || 1) }
  }
  inv.updatedAt = new Date().toISOString()
  return inv
}

export function mergeInventories(base: InventoryState, incoming: InventoryState): InventoryState {
  const ships = { ...base.ships }
  const gear = { ...base.gear }
  for (const [id, e] of Object.entries(incoming.ships)) {
    if (e.owned) ships[id] = { ...ships[id], owned: true }
  }
  for (const [id, e] of Object.entries(incoming.gear)) {
    if (!e.owned) continue
    const prev = gear[id]?.count ?? 0
    gear[id] = { owned: true, count: Math.max(prev, e.count || 1) }
  }
  return { ships, gear, updatedAt: new Date().toISOString() }
}
