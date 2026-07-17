/** UI prefs persisted locally. */
const KEY = 'alc-prefs-v1'

export interface AppPrefs {
  wallpaper: 'on' | 'soft' | 'off'
  chapter: 'early' | 'mid' | 'late' | 'endgame'
}

const defaults: AppPrefs = {
  wallpaper: 'soft',
  chapter: 'mid',
}

export function loadPrefs(): AppPrefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...defaults }
    return { ...defaults, ...(JSON.parse(raw) as Partial<AppPrefs>) }
  } catch {
    return { ...defaults }
  }
}

export function savePrefs(prefs: AppPrefs): void {
  localStorage.setItem(KEY, JSON.stringify(prefs))
}
