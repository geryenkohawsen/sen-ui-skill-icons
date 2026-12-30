import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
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
const initialPreviewCount = 8
const searchableIcons = galleryIcons.map((icon) => ({
  icon,
  text: [icon.name, icon.slug, icon.category, ...(icon.aliases ?? [])].join(' ').toLowerCase(),
}))
const GalleryIconCard = memo(IconCard)

// The search is static HTML in src/partials/search.html, so it paints before this script loads.
// There is no document while the build renders this page, and nothing uses these until the browser does.
const searchForm = globalThis.document?.querySelector('#search-form') as HTMLFormElement
const searchInput = globalThis.document?.querySelector('#search') as HTMLInputElement

function replaceSearchQuery(value: string) {
  const url = new URL(window.location.href)
  const query = value.trim()
  if (query) url.searchParams.set('q', query)
  else url.searchParams.delete('q')
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
}

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [toast, setToast] = useState('')
  const lastToast = useRef('')
  const galleryHeading = useRef<HTMLHeadingElement>(null)
  const resultsSummary = useRef<HTMLParagraphElement>(null)
  const queryTimeout = useRef<number>(undefined)
  const results = useMemo(() => {
    if (!query.trim() && !category) return galleryIcons

    const terms = query.trim().toLowerCase().split(/\s+/)
    return searchableIcons
      .filter(({ icon, text }) => (!category || category === icon.category) && terms.every((term) => text.includes(term)))
      .map(({ icon }) => icon)
  }, [query, category])

  function showGallery(behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') {
    galleryHeading.current?.focus({ preventScroll: true })
    galleryHeading.current?.scrollIntoView({ behavior })
  }

  function scrollToResults() {
    const summary = resultsSummary.current
    if (summary && summary.getBoundingClientRect().top < 0) summary.scrollIntoView()
  }

  const showToast = useCallback((message: string) => {
    // Keep identical actions announceable in the same live region.
    const announcement = lastToast.current === message ? `${message}\u00a0` : message
    lastToast.current = announcement
    setToast(announcement)
  }, [])

  // The built HTML lists every icon, so apply an existing search before the browser paints the hydrated page.
  useLayoutEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- the first render must match the built HTML
    setQuery(searchInput.value || (new URLSearchParams(window.location.search).get('q') ?? ''))
    delete document.documentElement.dataset.searching
  }, [])

  useEffect(() => {
    searchInput.value = query

    // Browsers rate-limit history updates, so wait for a pause while the user types.
    const timeout = window.setTimeout(() => replaceSearchQuery(query), 250)
    queryTimeout.current = timeout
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
      scrollToResults()
    }, options)
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault()
      window.clearTimeout(queryTimeout.current)
      const submittedQuery = searchInput.value
      setQuery(submittedQuery)
      replaceSearchQuery(submittedQuery)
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
        <div className="flex flex-col gap-5">
          <div>
            <h1 id="gallery" ref={galleryHeading} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none sm:text-4xl">
              SVG Tech Icon Gallery
            </h1>
            <p className="mt-3 text-muted">
              Free SVG icons for programming languages, frameworks, cloud services, and developer tools. Use them in websites, apps, docs, and READMEs.
            </p>
          </div>
          <div role="group" aria-label="Filter by category" className="-mx-4 flex gap-2.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {['', ...categories].map((name) => (
              <button
                type="button"
                key={name}
                className="chip"
                aria-pressed={category === name}
                onClick={() => {
                  setCategory(name)
                  scrollToResults()
                }}
              >
                {name ? categoryLabels[name] ?? name : <>All <span className="tabular-nums">{icons.length}</span></>}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 mb-4 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-muted">
          <p ref={resultsSummary} role="status" className="tabular-nums">
            {results.length} of {icons.length} icons
          </p>
          <p>
            Select an icon to copy its SVG URL. Missing one?{' '}
            <a className="font-medium text-accent underline underline-offset-4" href="https://github.com/geryenkohawsen/sen-ui-skill-icons/issues">
              Request an icon
            </a>
          </p>
        </div>
        {results.length > 0 ? (
          <ul role="list" aria-label="Icons" className="grid items-start gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((icon, index) => (
              <GalleryIconCard key={icon.slug} icon={icon} initialPreview={index < initialPreviewCount} onAction={showToast} />
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold">No matching icons</h2>
            <p className="mt-1 text-sm text-muted">Try a different search or category.</p>
            <button
              type="button"
              className="mt-2 min-h-11 cursor-pointer text-sm font-medium underline underline-offset-4"
              onClick={() => {
                setQuery('')
                setCategory('')
                scrollToResults()
                searchInput.focus()
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-center">
        {toast && <p className="max-w-sm rounded-lg bg-ink px-4 py-3 text-sm font-medium text-surface shadow-md">{toast}</p>}
      </div>
    </>
  )
}

export default App
