import { useEffect, useState } from 'react'
import { Button } from './components/controls'
import type { Icon } from './icons'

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
    <Button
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
    </Button>
  )
}

export function IconCard({ icon, onAction }: { icon: Icon; onAction: (message: string) => void }) {
  const [fallbackText, setFallbackText] = useState('')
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

  const variants = [
    ...(icon.hasLight ? [{ path: `/icons/${icon.slug}-light.svg`, label: `${icon.name} (light)` }] : []),
    { path, label: icon.hasLight || icon.hasColor ? `${icon.name} (dark)` : icon.name },
    ...(icon.hasColor ? [{ path: `/icons/${icon.slug}-color.svg`, label: `${icon.name} (color)` }] : []),
  ]

  return (
    <li className="icon-card min-w-0 rounded-2xl border border-line bg-surface p-4 hover:border-accent/50">
      <div className="grid grid-cols-3 gap-3">
        {variants.map((variant) => (
          <IconPreview key={variant.path} path={variant.path} label={variant.label} onCopy={copyUrl} />
        ))}
      </div>

      <div className="px-1 pt-3">
        <h2 className="text-lg/6 font-bold tracking-tight">{icon.name}</h2>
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
