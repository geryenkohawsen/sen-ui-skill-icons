import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button } from './components/controls'
import { IconCard } from './IconCard'
import { icons } from './icons'

const categoryLabels: Record<string, string> = {
  'Languages': 'Languages',
  'Web and app development': 'Web',
  'Cloud and infrastructure': 'Cloud',
  'Data and machine learning': 'Data & ML',
  'Developer tools': 'Tools',
  'Operating systems and hardware': 'Systems',
  'Design and media': 'Design',
  'Games': 'Games',
  'Collaboration and social': 'Social',
}
const categories = [...new Set(icons.map((icon) => icon.category))]
  .sort((a, b) => Object.keys(categoryLabels).indexOf(a) - Object.keys(categoryLabels).indexOf(b))
const featured = ['react', 'typescript', 'github', 'docker', 'cloudflare', 'nextjs', 'python', 'kubernetes']
const galleryIcons = [
  ...featured.flatMap((slug) => icons.filter((icon) => icon.slug === slug)),
  ...icons.filter((icon) => !featured.includes(icon.slug)),
]
const batchSize = 48
const searchableIcons = galleryIcons.map((icon) => ({
  icon,
  text: [icon.name, icon.slug, icon.category, ...(icon.aliases ?? [])].join(' ').toLowerCase(),
}))
const GalleryIconCard = memo(IconCard)

// The search is static HTML in src/partials/search.html, so it paints before this script loads.
const searchForm = document.querySelector<HTMLFormElement>('#search-form')!
const searchInput = document.querySelector<HTMLInputElement>('#search')!

function App() {
  const [query, setQuery] = useState(() => searchInput.value || (new URLSearchParams(window.location.search).get('q') ?? ''))
  const [category, setCategory] = useState('')
  const [visibleCount, setVisibleCount] = useState(batchSize)
  const [toast, setToast] = useState('')
  const lastToast = useRef('')
  const galleryHeading = useRef<HTMLHeadingElement>(null)
  const resultsSummary = useRef<HTMLParagraphElement>(null)
  const loadMore = useRef<HTMLDivElement>(null)
  const results = useMemo(() => {
    if (!query.trim() && !category) return galleryIcons

    const terms = query.trim().toLowerCase().split(/\s+/)
    return searchableIcons
      .filter(({ icon, text }) => (!category || category === icon.category) && terms.every((term) => text.includes(term)))
      .map(({ icon }) => icon)
  }, [query, category])
  const hasMore = visibleCount < results.length
  const visibleIcons = results.slice(0, visibleCount)

  function showGallery(behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') {
    galleryHeading.current?.focus({ preventScroll: true })
    galleryHeading.current?.scrollIntoView({ behavior })
  }

  function resetVisibleIcons() {
    setVisibleCount(batchSize)
    const summary = resultsSummary.current
    if (summary && summary.getBoundingClientRect().top < 0) summary.scrollIntoView()
  }

  useEffect(() => {
    const sentinel = loadMore.current
    if (!sentinel) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setVisibleCount(visibleCount + batchSize)
    }, { rootMargin: '0px 0px 600px' })

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, visibleCount])

  const showToast = useCallback((message: string) => {
    // Keep identical actions announceable in the same live region.
    const announcement = lastToast.current === message ? `${message}\u00a0` : message
    lastToast.current = announcement
    setToast(announcement)
  }, [])

  useEffect(() => {
    searchInput.value = query

    // Keeps reloads and shared links on the same results. Waits for a pause because browsers rate-limit history updates.
    const timeout = window.setTimeout(() => {
      const url = new URL(window.location.href)
      if (query.trim()) url.searchParams.set('q', query.trim())
      else url.searchParams.delete('q')
      if (url.href !== window.location.href) window.history.replaceState(null, '', url)
    }, 250)
    return () => window.clearTimeout(timeout)
  }, [query])

  useEffect(() => {
    if (window.location.hash === '#gallery') showGallery('instant')
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    searchInput.addEventListener('input', () => {
      setQuery(searchInput.value)
      resetVisibleIcons()
    }, options)
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault()
      showGallery()
    }, options)

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    let previousY = Math.max(0, window.scrollY)

    function updateSearch() {
      const currentY = Math.max(0, window.scrollY)
      const distance = currentY - previousY
      if (Math.abs(distance) < 4) return
      previousY = currentY
      // The summary stays in flow and marks the space the sticky bar still occupies.
      const summaryTop = resultsSummary.current?.getBoundingClientRect().top ?? 1
      searchForm.toggleAttribute('data-hidden', distance > 0 && summaryTop <= 0)
    }

    function resetSearch() {
      previousY = Math.max(0, window.scrollY)
      searchForm.removeAttribute('data-hidden')
    }

    window.addEventListener('scroll', updateSearch, { passive: true })
    window.addEventListener('resize', resetSearch)
    return () => {
      window.removeEventListener('scroll', updateSearch)
      window.removeEventListener('resize', resetSearch)
    }
  }, [])

  return (
    <>
      <section aria-labelledby="gallery">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <h1 id="gallery" ref={galleryHeading} tabIndex={-1} className="shrink-0 text-3xl font-bold tracking-tight outline-none sm:text-4xl">
            Icon Gallery
          </h1>
          <div role="group" aria-label="Filter by category" className="-mx-4 flex gap-2.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {['', ...categories].map((name) => (
              <Button
                key={name}
                className="chip"
                aria-pressed={category === name}
                onClick={() => {
                  setCategory(name)
                  resetVisibleIcons()
                }}
              >
                {name ? categoryLabels[name] ?? name : <>All <span className="tabular-nums">{icons.length}</span></>}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-4 mb-4 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-muted">
          <p ref={resultsSummary} role="status" className="tabular-nums">
            {hasMore
              ? `Showing ${visibleIcons.length} of ${results.length} matching icons`
              : `${results.length} of ${icons.length} icons`}
          </p>
          <p>
            Select an icon to copy its SVG URL. Missing one?{' '}
            <a className="font-medium text-accent underline underline-offset-4" href="https://github.com/geryenkohawsen/sen-ui-skill-icons/issues">
              Request an icon
            </a>
          </p>
        </div>
        {results.length > 0 ? (
          <ul role="list" aria-label="Icons" className="icon-results grid items-start gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {visibleIcons.map((icon) => <GalleryIconCard key={icon.slug} icon={icon} onAction={showToast} />)}
          </ul>
        ) : (
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold">No matching icons</h2>
            <p className="mt-1 text-sm text-muted">Try a different search or category.</p>
            <Button
              className="mt-2 min-h-11 cursor-pointer text-sm font-medium underline underline-offset-4"
              onClick={() => {
                setQuery('')
                setCategory('')
                resetVisibleIcons()
                searchInput.focus()
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
        {hasMore && <div ref={loadMore} aria-hidden="true" className="h-px" />}
      </section>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-center">
        {toast && <p className="max-w-sm rounded-lg bg-ink px-4 py-3 text-sm font-medium text-surface shadow-md">{toast}</p>}
      </div>
    </>
  )
}

export default App
