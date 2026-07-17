import { useState } from 'react'
import { decodeSyncCode, encodeSyncCode, mergeInventories } from '../lib/syncCode'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
  onApply: (state: InventoryState, mode: 'replace' | 'merge') => void
}

export function SyncPanel({ inventory, onApply }: Props) {
  const [code, setCode] = useState('')
  const [incoming, setIncoming] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const generate = async () => {
    setBusy(true)
    setMsg('')
    try {
      const next = await encodeSyncCode(inventory)
      setCode(next)
      setMsg('Sync code ready — paste it on your other device.')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not encode.')
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setMsg('Copied to clipboard.')
    } catch {
      setMsg('Copy failed — select the code manually.')
    }
  }

  const apply = async (mode: 'replace' | 'merge') => {
    setBusy(true)
    setMsg('')
    try {
      const decoded = await decodeSyncCode(incoming)
      const next = mode === 'merge' ? mergeInventories(inventory, decoded) : decoded
      onApply(next, mode)
      setMsg(mode === 'merge' ? 'Merged sync code into this device.' : 'Replaced inventory from sync code.')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Invalid sync code.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel paste-panel">
      <h2>Cross-device sync</h2>
      <p className="section-lede">
        No account needed. Generate a sync code here, paste it on your phone/PC to share inventory. Codes stay in the
        clipboard — nothing is uploaded.
      </p>

      <div className="toolbar secondary">
        <button type="button" className="btn primary" disabled={busy} onClick={() => void generate()}>
          Generate sync code
        </button>
        <button type="button" className="btn ghost" disabled={!code} onClick={() => void copy()}>
          Copy
        </button>
      </div>

      {code ? (
        <textarea className="paste-box sync-code" readOnly value={code} rows={3} aria-label="Sync code" />
      ) : null}

      <h3 className="subhead">Import on this device</h3>
      <textarea
        className="paste-box"
        value={incoming}
        onChange={(e) => setIncoming(e.target.value)}
        placeholder="Paste ALC1.… sync code"
        rows={3}
        aria-label="Paste sync code"
      />
      <div className="toolbar secondary">
        <button
          type="button"
          className="btn primary"
          disabled={busy || !incoming.trim()}
          onClick={() => void apply('merge')}
        >
          Merge
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={busy || !incoming.trim()}
          onClick={() => {
            if (confirm('Replace all inventory on this device with the sync code?')) void apply('replace')
          }}
        >
          Replace
        </button>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
    </section>
  )
}
