import { createWorker, PSM, type Worker } from 'tesseract.js'
import { findShipsInText } from './shipMatch'

let workerPromise: Promise<Worker> | null = null

async function getWorker(onProgress?: (msg: string) => void): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      onProgress?.('Loading OCR engine…')
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            onProgress?.(`Reading text… ${Math.round(m.progress * 100)}%`)
          }
        },
      })
      await worker.setParameters({
        tessedit_pageseg_mode: PSM.SPARSE_TEXT,
      })
      return worker
    })()
  }
  return workerPromise
}

export interface ScreenshotScanResult {
  text: string
  ids: string[]
  names: string[]
  hits: { id: string; name: string; via: string }[]
}

/** Downscale large screenshots so OCR stays fast on phones. */
async function prepareImage(file: File): Promise<Blob | File> {
  if (!file.type.startsWith('image/')) return file
  if (file.size < 1_200_000) return file

  const bitmap = await createImageBitmap(file)
  const maxEdge = 1600
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  if (scale >= 0.95) {
    bitmap.close()
    return file
  }

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    return file
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  return blob ?? file
}

export async function scanDockScreenshot(
  file: File,
  onProgress?: (msg: string) => void,
): Promise<ScreenshotScanResult> {
  const prepared = await prepareImage(file)
  const worker = await getWorker(onProgress)
  onProgress?.('Scanning screenshot…')
  const { data } = await worker.recognize(prepared)
  const text = data.text || ''
  onProgress?.('Matching ship names…')
  const found = findShipsInText(text)
  onProgress?.(`Found ${found.ids.length} ships`)
  return { text, ...found }
}

export async function scanDockScreenshots(
  files: File[],
  onProgress?: (msg: string) => void,
): Promise<ScreenshotScanResult> {
  const allHits = new Map<string, { id: string; name: string; via: string }>()
  const texts: string[] = []

  for (let i = 0; i < files.length; i++) {
    onProgress?.(`Image ${i + 1}/${files.length}`)
    const result = await scanDockScreenshot(files[i], onProgress)
    texts.push(result.text)
    for (const hit of result.hits) {
      if (!allHits.has(hit.id)) allHits.set(hit.id, hit)
    }
  }

  const hits = [...allHits.values()].sort((a, b) => a.name.localeCompare(b.name))
  return {
    text: texts.join('\n\n---\n\n'),
    ids: hits.map((h) => h.id),
    names: hits.map((h) => h.name),
    hits,
  }
}
