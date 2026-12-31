import { useCallback, useEffect, useState } from 'react'
import type { Icon } from './icons'

const previewVisibility = new WeakMap<Element, (visible: boolean) => void>()
let previewObserver: IntersectionObserver | undefined

function observePreview(card: HTMLLIElement, setVisible: (visible: boolean) => void) {
  if (typeof IntersectionObserver === 'undefined') {
    setVisible(true)
    return
  }

  previewObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      previewVisibility.get(entry.target)?.(entry.isIntersecting)
    }
  }, { rootMargin: '400px 0px' })
  const observer = previewObserver
  previewVisibility.set(card, setVisible)
  observer.observe(card)

  return () => {
    observer.unobserve(card)
    previewVisibility.delete(card)
  }
}

function IconPreview({ path, label, onCopy }: { path: string; label: string; onCopy: (path: string) => Promise<boolean> }) {
  const [confirmation, setConfirmation] = useState<number | null>(null)

  useEffect(() => {
    if (confirmation === null) return
    const timeout = window.setTimeout(() => setConfirmation(null), 1000)
    return () => window.clearTimeout(timeout)
  }, [confirmation])

  async function copy() {
    const copied = await onCopy(path)
    setConfirmation((previous) => copied ? (previous ?? 0) + 1 : null)
  }

  return (
    <button
      type="button"
      className="group relative grid h-20 cursor-pointer touch-manipulation place-items-center rounded-2xl border border-line hover:border-accent hover:bg-hover motion-safe:transition-colors motion-safe:duration-200"
      aria-label={`Copy SVG URL for ${label}`}
      onClick={() => void copy()}
    >
      <img
        src={path}
        width="56"
        height="56"
        alt=""
        loading="lazy"
        className={`motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${confirmation === null ? 'motion-safe:group-hover:scale-110 motion-safe:group-active:scale-95' : ''}`}
      />
      {confirmation !== null && (
        <span key={confirmation} aria-hidden="true" className="icon-copy-check pointer-events-none absolute grid size-14 place-items-center rounded-xl bg-accent text-surface">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>
      )}
    </button>
  )
}

export function IconCard({ icon, initialPreview, onAction }: { icon: Icon; initialPreview: boolean; onAction: (message: string) => void }) {
  const [fallbackText, setFallbackText] = useState('')
  const [nearViewport, setNearViewport] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const cardRef = useCallback((card: HTMLLIElement | null) => {
    if (card && !initialPreview) return observePreview(card, setNearViewport)
  }, [initialPreview])
  const showPreviews = initialPreview || nearViewport || hasFocus
  const headingId = `icon-${icon.slug}`
  const path = `/icons/${icon.slug}.svg`

  async function copyUrl(previewPath: string) {
    const url = new URL(previewPath, window.location.origin).href
    try {
      await navigator.clipboard.writeText(url)
      setFallbackText('')
      onAction('SVG URL copied.')
      return true
    } catch {
      setFallbackText(url)
      onAction('Couldn’t copy the SVG URL. Select and copy the URL in the card.')
      return false
    }
  }

  // Titles stay in the document for native Find while preview controls wait.
  const variants = showPreviews ? [
    ...(icon.hasLight ? [{ path: `/icons/${icon.slug}-light.svg`, label: `${icon.name} (light)` }] : []),
    ...(icon.defaultIsColor ? [] : [{ path, label: icon.hasLight || icon.hasColor ? `${icon.name} (dark)` : icon.name }]),
    ...(icon.hasColor ? [{ path: `/icons/${icon.slug}-color.svg`, label: `${icon.name} (color)` }] : []),
  ] : []

  return (
    <li
      ref={cardRef}
      tabIndex={showPreviews ? -1 : 0}
      aria-labelledby={headingId}
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false)
      }}
      className="icon-card min-w-0 rounded-2xl border border-line bg-surface p-4 hover:border-accent/50"
    >
      <div className="grid min-h-20 grid-cols-3 gap-3">
        {variants.map((variant) => (
          <IconPreview key={variant.path} path={variant.path} label={variant.label} onCopy={copyUrl} />
        ))}
      </div>

      <div className="px-1 pt-3">
        <h2 id={headingId} className="text-lg/6 font-bold tracking-tight">{icon.name}</h2>
        <p className="mt-0.5 text-sm text-muted">{icon.category}</p>
        {fallbackText && (
          <input
            className="mt-2 w-full rounded-md border border-control px-2 py-2 font-mono text-xs"
            aria-label={`Copyable SVG URL for ${icon.name}`}
            value={fallbackText}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
        )}
      </div>
    </li>
  )
}
