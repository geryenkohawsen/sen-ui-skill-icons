import { bindHomeMark } from './home-mark'
import { bindThemeToggle } from './theme-toggle'

// Header and search behavior shared by every page.
bindHomeMark(document.querySelector<HTMLAnchorElement>('.g-mark')!)
bindThemeToggle(document.querySelector<HTMLButtonElement>('.theme-button')!)

// The FAQ page has no search.
const search = document.querySelector<HTMLInputElement>('#search')
if (search) {
  const hint = document.querySelector<HTMLElement>('kbd')!
  const isApple = /Mac|iPhone|iPad/.test(navigator.platform)
  hint.textContent = isApple ? '⌘ K' : 'Ctrl K'
  hint.hidden = false
  document.querySelector<HTMLButtonElement>('.search-clear')!.addEventListener('click', () => {
    search.value = ''
    // The gallery filters on input events, and setting the value does not send one.
    search.dispatchEvent(new Event('input', { bubbles: true }))
    search.focus()
  })
  addEventListener('keydown', (event) => {
    if ((isApple ? event.metaKey : event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      search.focus()
      search.select()
    }
  })
}
