import { useRef, useState } from 'react'
import { scanDockScreenshots } from '../lib/ocrShips'

interface Props {
  onShipsFound: (ids: string[], names: string[]) => void
}

export function ScreenshotImport({ onShipsFound }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [preview, setPreview] = useState<string[]>([])
  const [error, setError] = useState('')
  const [lastNames, setLastNames] = useState<string[]>([])

  const run = async (files: FileList | File[]) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'))
    if (list.length === 0) {
      setError('Pick one or more image screenshots.')
      return
    }

    setBusy(true)
    setError('')
    setLastNames([])
    setPreview(list.map((f) => URL.createObjectURL(f)))

    try {
      const result = await scanDockScreenshots(list, setProgress)
      if (result.ids.length === 0) {
        setError(
          'No ship names detected. Tip: screenshot the dock list view with English names visible, crop tightly, and try again.',
        )
      } else {
        setLastNames(result.names)
        onShipsFound(result.ids, result.names)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'OCR failed.')
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  return (
    <section className="panel paste-panel">
      <h2>Screenshot import</h2>
      <p className="section-lede">
        Upload dockyard screenshots. Text is read on your device (Tesseract OCR) and matched to the ship catalog — nothing
        is uploaded to a server.
      </p>

      <div className="toolbar secondary">
        <label className={`btn primary file-btn ${busy ? 'disabled' : ''}`}>
          {busy ? 'Scanning…' : 'Upload screenshots'}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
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
              setLastNames([])
              setError('')
            }}
          >
            Clear previews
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

      {lastNames.length > 0 ? (
        <div className="ocr-hits">
          <p className="fine-print">Matched {lastNames.length} ships from screenshots:</p>
          <ul className="chip-row">
            {lastNames.map((n) => (
              <li key={n} className="have">
                {n}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="fine-print">
        Best results: English client, dock grid/list with names readable, one screen at a time. You can upload multiple
        pages.
      </p>
    </section>
  )
}
