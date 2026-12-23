// Responsive comparison viewer: the same control changes the actual layout
// on desktop and mobile. Original cards, facts, source links and event
// tracking remain intact; explicit navigation also supports mouse/keyboard.
import './comparison-view-controller.css'
export function bindComparisonDisplay(root, onMode = () => {}) {
  const target = root.querySelector('[data-comparison-view-target]')
  const controls = [...root.querySelectorAll('[data-comparison-view]')]
  if (!target || controls.length !== 2 || target.children.length < 2 || target.dataset.cvComparisonPager) return
  const cards = [...target.children]
  const hint = root.querySelector('.comparison-view-hint')
  target.dataset.cvComparisonPager = 'true'
  if (!target.id) target.id = 'cv-comparison-images'
  controls.forEach(button => button.setAttribute('aria-controls', target.id))
  const pager = document.createElement('nav')
  pager.className = 'cv-comparison-pager'
  pager.setAttribute('aria-label', '比較画像を切り替える')
  pager.hidden = true
  const button = text => {
    const b = document.createElement('button')
    b.type = 'button'; b.textContent = text
    b.setAttribute('aria-controls', target.id)
    return b
  }
  const prev = button('← 前の車')
  const next = button('次の車 →')
  const status = document.createElement('span')
  status.setAttribute('role', 'status')
  status.className = 'cv-comparison-position'
  pager.append(prev, status, next)
  target.before(pager)
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  let mode = 'pair'
  let selected = 0
  let timer = 0
  function update() {
    const name = cards[selected].querySelector('h3,h2')?.textContent?.trim()
    status.textContent = (selected + 1) + ' / ' + cards.length + (name ? ' · ' + name : '')
    prev.disabled = selected === 0
    next.disabled = selected === cards.length - 1
  }
  function leftFor(i) { return cards[i].offsetLeft - cards[0].offsetLeft }
  function go(i, smooth = true) {
    selected = Math.max(0, Math.min(cards.length - 1, i))
    target.scrollTo({ left: leftFor(selected), behavior: smooth && !reduced() ? 'smooth' : 'instant' })
    update()
  }
  function measure() {
    if (mode !== 'single') return
    const x = target.scrollLeft
    selected = cards.reduce((best, _, i) => Math.abs(x-leftFor(i)) < Math.abs(x-leftFor(best)) ? i : best, 0)
    update()
  }
  target.addEventListener('scroll', () => {
    clearTimeout(timer); timer = setTimeout(measure, 90)
  }, { passive: true })
  prev.addEventListener('click', () => go(selected-1))
  next.addEventListener('click', () => go(selected+1))
  target.addEventListener('keydown', e => {
    if (mode !== 'single' || e.target !== target || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return
    e.preventDefault()
    go(e.key === 'Home' ? 0 : e.key === 'End' ? cards.length-1 : selected + (e.key === 'ArrowLeft' ? -1 : 1))
  })
  function setMode(newMode, active) {
    mode = newMode
    const single = mode === 'single'
    target.classList.toggle('is-single-view', single)
    pager.hidden = !single
    controls.forEach(control => control.setAttribute('aria-pressed', String(control === active)))
    if (hint) {
      hint.hidden = false
      hint.textContent = single ? '前・次のボタン、または左右に移動して1台ずつ見られます。' : '2台を同時に見比べます。'
    }
    if (single) {
      target.tabIndex = 0
      go(0, false)
    } else {
      target.removeAttribute('tabindex')
      target.scrollTo({left:0, behavior:'instant'})
    }
    onMode(mode)
  }
  controls.forEach(b => b.addEventListener('click', () => setMode(b.dataset.comparisonView, b)))
  update()
}
