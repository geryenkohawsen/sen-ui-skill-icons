const root = document.documentElement
const themeColors = { light: '#ffffff', dark: '#070a12' }

// No stored theme means the site follows the system. The script in <head> applies a stored one before first paint.
function applyTheme(theme: string | null) {
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme
  else delete root.dataset.theme

  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const scheme = root.dataset.theme ?? (meta.media.includes('dark') ? 'dark' : 'light')
    meta.content = themeColors[scheme as keyof typeof themeColors]
  }
}

export function bindThemeToggle(button: HTMLButtonElement) {
  // Tracks the latest click, because a view transition applies the theme a moment later.
  let theme = root.dataset.theme ?? null
  applyTheme(theme)

  button.addEventListener('click', () => {
    const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    const next = (theme ?? system) === 'dark' ? 'light' : 'dark'
    // Returning to the system theme clears the override instead of pinning it.
    theme = next === system ? null : next
    try {
      if (theme) localStorage.setItem('theme', theme)
      else localStorage.removeItem('theme')
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }

    function swap() {
      button.dataset.animate = ''
      applyTheme(theme)
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || !document.startViewTransition) {
      swap()
      return
    }
    // A quick second click skips the first transition, which rejects `ready`. The theme is still applied.
    document.startViewTransition(swap).ready.catch(() => {})
  })

  window.addEventListener('storage', (event) => {
    if (event.key !== 'theme' && event.key !== null) return
    theme = event.newValue
    applyTheme(theme)
  })
}
