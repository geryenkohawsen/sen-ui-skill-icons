import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button, Input, Label, Select } from './components/controls'
import { bindHomeMark } from './home-mark'
import { IconCard } from './IconCard'
import { icons } from './icons'

const categories = [...new Set(icons.map((icon) => icon.category))].sort()
const batchSize = 48
const searchableIcons = icons.map((icon) => ({
  icon,
  text: [icon.name, icon.slug, icon.category, ...(icon.aliases ?? [])].join(' ').toLowerCase(),
}))
const GalleryIconCard = memo(IconCard)

function App() {
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [category, setCategory] = useState('')
  const [visibleCount, setVisibleCount] = useState(batchSize)
  const [filtersHidden, setFiltersHidden] = useState(false)
  const [toast, setToast] = useState('')
  const homeMark = useRef<HTMLAnchorElement>(null)
  const lastToast = useRef('')
  const galleryHeading = useRef<HTMLHeadingElement>(null)
  const resultsSummary = useRef<HTMLParagraphElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const loadMore = useRef<HTMLDivElement>(null)
  const results = useMemo(() => {
    if (!query.trim() && !category) return icons

    const terms = query.trim().toLowerCase().split(/\s+/)
    return searchableIcons
      .filter(({ icon, text }) => (!category || category === icon.category) && terms.every((term) => text.includes(term)))
      .map(({ icon }) => icon)
  }, [query, category])
  const hasMore = visibleCount < results.length
  const visibleIcons = results.slice(0, visibleCount)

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
    if (homeMark.current) return bindHomeMark(homeMark.current)
  }, [])

  useEffect(() => {
    if (window.location.hash === '#gallery') {
      galleryHeading.current?.focus({ preventScroll: true })
      galleryHeading.current?.scrollIntoView()
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    let previousY = Math.max(0, window.scrollY)

    function updateFilters() {
      const currentY = Math.max(0, window.scrollY)
      const distance = currentY - previousY
      if (Math.abs(distance) < 4) return
      previousY = currentY
      // The summary stays in flow and marks the space the sticky bar still occupies.
      const summaryTop = resultsSummary.current?.getBoundingClientRect().top ?? 1
      setFiltersHidden(distance > 0 && summaryTop <= 0)
    }

    function resetFilters() {
      previousY = Math.max(0, window.scrollY)
      setFiltersHidden(false)
    }

    window.addEventListener('scroll', updateFilters, { passive: true })
    window.addEventListener('resize', resetFilters)
    return () => {
      window.removeEventListener('scroll', updateFilters)
      window.removeEventListener('resize', resetFilters)
    }
  }, [])

  return (
    <main>
      <header className="border-b border-line bg-hero">
        <div className="relative mx-auto max-w-7xl px-5 pt-20 pb-14 text-center sm:px-8 sm:pt-24 sm:pb-20 lg:px-12">
          <a
            className="absolute top-5 left-5 inline-flex min-h-11 items-center rounded-lg border border-control touch-manipulation px-4 text-sm font-semibold hover:bg-hover motion-safe:transition-colors motion-safe:duration-150 sm:left-8 lg:left-12"
            href="https://github.com/geryenkohawsen/sen-ui-skill-icons/issues"
          >
            Request an icon
          </a>
          <div className="absolute top-5 right-5 flex items-center gap-2 sm:right-8 lg:right-12">
            <a
              href="https://gery.jp/"
              target="_blank"
              rel="noopener"
              ref={homeMark}
              aria-label="Gery’s website (opens in a new tab)"
              className="g-mark grid size-11 place-items-center rounded-full text-ink"
            >
              <svg viewBox="40 40 200 220" className="size-6 overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path className="g-mark-stroke" d="M 212 92 C 196 68 154 58 120 73 C 78 92 56 138 69 178 C 82 218 128 237 166 221 C 199 207 215 172 212 140 C 198 145 178 148 161 146" pathLength={1} stroke="currentColor" strokeWidth={15} />
                <path className="g-mark-swash" d="M 62 252 C 110 240 170 238 222 246" pathLength={1} stroke="#f0a25f" strokeWidth={12} />
              </svg>
            </a>
            <a
              className="group grid size-11 place-items-center rounded-full"
              href="https://github.com/geryenkohawsen/sen-ui-skill-icons"
              aria-label="View Skill Icons on GitHub"
            >
              <img
                src="/github.svg"
                width="22"
                height="22"
                alt=""
                className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6"
              />
            </a>
          </div>
          <h1 className="font-serif text-4xl leading-none tracking-tight sm:text-7xl">Skill Icons</h1>
          <p className="mx-auto mt-5 text-base text-muted sm:text-lg">
            Sen UI’s community-maintained SVG icons for developer portfolios and GitHub READMEs.
          </p>
        </div>
      </header>

      <section aria-labelledby="gallery" className="mx-auto max-w-7xl px-5 pt-9 pb-16 sm:px-8 sm:pt-12 lg:px-12">
        <h2 id="gallery" ref={galleryHeading} tabIndex={-1} className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Icon gallery
        </h2>

        <div className="pointer-events-none sticky top-0 z-10 mt-2 -mx-2">
          <div
            role="search"
            aria-label="Icon gallery"
            data-hidden={filtersHidden || undefined}
            className="gallery-filters pointer-events-auto grid gap-4 bg-white px-2 py-3 sm:grid-cols-[1fr_14rem]"
          >
            <div>
              <Label htmlFor="icon-search">Search icons</Label>
              <Input
                id="icon-search"
                ref={searchInput}
                type="search"
                placeholder="Try React, Python, or Docker"
                value={query}
                onChange={(event) => {
                  setQuery(event.currentTarget.value)
                  resetVisibleIcons()
                }}
              />
            </div>
            <div>
              <Label htmlFor="icon-category">Category</Label>
              <Select
                id="icon-category"
                value={category}
                onChange={(event) => {
                  setCategory(event.currentTarget.value)
                  resetVisibleIcons()
                }}
              >
                <option value="">All categories</option>
                {categories.map((name) => <option key={name} value={name}>{name}</option>)}
              </Select>
            </div>
          </div>
        </div>

        <p ref={resultsSummary} role="status" className="mt-3 mb-3 text-sm tabular-nums text-muted">
          {hasMore
            ? `Showing ${visibleIcons.length} of ${results.length} matching icons`
            : `${results.length} of ${icons.length} icons`}
        </p>
        {results.length > 0 ? (
          <ul role="list" aria-label="Icons" className="icon-results grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleIcons.map((icon) => <GalleryIconCard key={icon.slug} icon={icon} onAction={showToast} />)}
          </ul>
        ) : (
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="text-lg font-semibold">No matching icons</h3>
            <p className="mt-1 text-sm text-muted">Try a different search or category.</p>
            <Button
              className="mt-2 min-h-11 cursor-pointer text-sm font-medium underline underline-offset-4"
              onClick={() => {
                setQuery('')
                setCategory('')
                resetVisibleIcons()
                searchInput.current?.focus()
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
        {hasMore && <div ref={loadMore} aria-hidden="true" className="h-px" />}
        <p className="mt-8 text-sm text-muted">
          <a className="underline underline-offset-4" href="/skill-icons-license.txt">MIT license</a>
        </p>
      </section>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-center">
        {toast && <p className="max-w-sm rounded-lg bg-ink px-4 py-3 text-sm font-medium text-white shadow-md">{toast}</p>}
      </div>
    </main>
  )
}

export default App
