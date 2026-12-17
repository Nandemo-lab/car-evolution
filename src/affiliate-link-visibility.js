// Measures only this site's managed text link appearing in the viewport.
// This is not a network impression, user identifier, click, or MRC metric.
// The creative/pixel remains untouched. No extra network request is made here.
const dwellMs = 1000
const minRatio = 0.5

export function observeAffiliateLink(anchor, onView, {
  document = anchor?.ownerDocument, Observer = document?.defaultView?.IntersectionObserver,
  schedule = setTimeout, cancel = clearTimeout, now = () => Date.now(),
} = {}) {
  if (!anchor || typeof Observer !== 'function' || !document?.addEventListener ||
      typeof onView !== 'function') return () => {}
  let timer = null, eligibleSince = null, disposed = false
  function clear() {
    if (timer !== null) cancel(timer)
    timer = null
    eligibleSince = null
  }
  function stop() {
    if (disposed) return
    disposed = true
    clear()
    observer.disconnect()
    document.removeEventListener('visibilitychange', visibility)
  }
  function visibleRect() {
    if (anchor.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) === false) return false
    const r = anchor.getBoundingClientRect?.()
    const w = document.documentElement?.clientWidth, h = document.documentElement?.clientHeight
    if (!r || !(r.width > 0 && r.height > 0 && w > 0 && h > 0)) return false
    const width = Math.max(0, Math.min(w, r.right) - Math.max(0, r.left))
    const height = Math.max(0, Math.min(h, r.bottom) - Math.max(0, r.top))
    return width * height / (r.width * r.height) >= minRatio
  }
  function maybeReport() {
    timer = null
    if (disposed || eligibleSince === null || document.visibilityState !== 'visible' ||
        !anchor.isConnected || !visibleRect()) { clear(); return }
    const remaining = dwellMs - (now() - eligibleSince)
    if (remaining > 0) { timer = schedule(maybeReport, remaining); return }
    // If a threshold change was queued before the timer, do not claim dwell.
    for (const entry of observer.takeRecords?.() ?? []) {
      if (entry.target === anchor && (!entry.isIntersecting || entry.intersectionRatio < minRatio)) {
        clear(); return
      }
    }
    stop()
    onView()
  }
  const observer = new Observer(entries => {
    if (disposed) return
    for (const entry of entries) {
      if (entry.target !== anchor) continue
      if (!entry.isIntersecting || entry.intersectionRatio < minRatio ||
          document.visibilityState !== 'visible' || !anchor.isConnected) { clear(); continue }
      if (eligibleSince !== null) continue
      eligibleSince = now()
      timer = schedule(maybeReport, dwellMs)
    }
  }, { threshold: [minRatio] })
  function visibility() {
    clear()
    // Request a fresh intersection measurement after returning to the page.
    observer.unobserve(anchor)
    if (!disposed && document.visibilityState === 'visible') observer.observe(anchor)
  }
  document.addEventListener('visibilitychange', visibility)
  if (document.visibilityState === 'visible') observer.observe(anchor)
  return stop
}
