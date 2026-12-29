export function bindHomeMark(link: HTMLAnchorElement) {
  const controller = new AbortController()
  const options = { signal: controller.signal }
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')

  function play() {
    if (motion.matches) link.dataset.play = ''
  }

  function finish(event: AnimationEvent) {
    if (event.animationName === 'g-mark-redraw') delete link.dataset.play
  }

  link.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') play()
  }, options)
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) play()
  }, options)
  link.addEventListener('animationend', finish, options)
  link.addEventListener('animationcancel', finish, options)

  return () => {
    controller.abort()
    delete link.dataset.play
  }
}
