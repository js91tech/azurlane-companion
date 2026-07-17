import { useRef, useState } from 'react'
import { scanDockScreenshots } from '../lib/ocrShips'

interface Hit {
  id: string
  name: string
}

interface Props {
  onShipsFound: (ids: string[], names: string[]) => void
  alreadyOwned?: Set<string>
}

export function ScreenshotImport({ onShipsFound, alreadyOwned }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [preview, setPreview] = useState<string[]>([])
  const [error, setError] = useState('')
  const [pending, setPending] = useState<Hit[] | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const run = async (files: FileList | File[]) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'))
    if (list.length === 0) {
      setError('Pick one or more image screenshots.')
      return
    }

    setBusy(true)
    setError('')
    setPending(null)
    setPreview(list.map((f) => URL.createObjectURL(f)))

    try {
      const result = await scanDockScreenshots(list, setProgress)
      if (result.hits.length === 0) {
        setError(
          'No ship names detected. Tip: English dock list, names readable, crop tightly, try again.',
        )
      } else {
        const hits = result.hits.map((h) => ({ id: h.id, name: h.name }))
        setPending(hits)
        setSelected(new Set(hits.map((h) => h.id)))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'OCR failed.')
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const confirm = () => {
    if (!pending) return
    const chosen = pending.filter((h) => selected.has(h.id))
    onShipsFound(
      chosen.map((h) => h.id),
      chosen.map((h) => h.name),
    )
    setPending(null)
    setSelected(new Set())
  }

  return (
    <section className="panel paste-panel">
      <h2>Screenshot import</h2>
      <p className="section-lede">
        Upload dockyard screenshots from your gallery (or optionally take a photo). OCR runs on your device — review
        matches before adding.
      </p>

      <div className="toolbar secondary">
        <label className={`btn primary file-btn ${busy ? 'disabled' : ''}`}>
          {busy ? 'Scanning…' : 'Choose from files'}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp"
            multiple
            hidden
            disabled={busy}
            onChange={(e) => {
              if (e.target.files?.length) void run(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
        <label className={`btn ghost file-btn ${busy ? 'disabled' : ''}`}>
          Take photo
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            disabled={busy}
            onChange={(e) => {
              if (e.target.files?.length) void run(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
        {preview.length > 0 ? (
          <button
            type="button"
            className="btn ghost"
            disabled={busy}
            onClick={() => {
              preview.forEach((u) => URL.revokeObjectURL(u))
              setPreview([])
              setPending(null)
              setError('')
            }}
          >
            Clear
          </button>
        ) : null}
      </div>

      {busy || progress ? <p className="flash">{progress || 'Working…'}</p> : null}
      {error ? <p className="missing">{error}</p> : null}

      {preview.length > 0 ? (
        <div className="shot-previews">
          {preview.map((src) => (
            <img key={src} src={src} alt="Dock screenshot preview" />
          ))}
        </div>
      ) : null}

      {pending ? (
        <div className="ocr-review">
          <div className="panel-head">
            <h3>Review matches ({selected.size}/{pending.length})</h3>
            <div className="seg">
              <button type="button" onClick={() => setSelected(new Set(pending.map((h) => h.id)))}>
                All
              </button>
              <button type="button" onClick={() => setSelected(new Set())}>
                None
              </button>
            </div>
          </div>
          <p className="fine-print">Uncheck false positives, then confirm.</p>
          <ul className="check-list ocr-review-list">
            {pending.map((h) => {
              const owned = alreadyOwned?.has(h.id)
              return (
                <li key={h.id}>
                  <label className={selected.has(h.id) ? 'owned' : ''}>
                    <input
                      type="checkbox"
                      checked={selected.has(h.id)}
                      onChange={() => toggle(h.id)}
                    />
                    <span className="name">{h.name}</span>
                    <span className="meta">{owned ? 'already owned' : 'new'}</span>
                  </label>
                </li>
              )
            })}
          </ul>
          <div className="toolbar secondary">
            <button type="button" className="btn primary" onClick={confirm} disabled={selected.size === 0}>
              Confirm {selected.size} ships
            </button>
            <button type="button" className="btn ghost" onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <p className="fine-print">
        Use <strong>Choose from files</strong> for gallery screenshots. Camera is optional.
      </p>
    </section>
  )
}
