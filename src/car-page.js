import { copySafely, shareSafely } from './safe-share.js'
import './car-page.css'
import './click-glow.js'
import { discoveryCardVisualHtml, getDiscoveryImage, getSlugFromPath, relatedCars } from './discovery.js'
import { trackEvent } from './analytics.js'
import { relatedEditorialGuides } from './related-editorial-guides.js'
import { selectQuickGuideContent } from './static-quick-guide.js'
import { vehicleDecisionHtml } from './affiliate.js'
import { commerceJourneyClickDetails, referralClickDetails } from './referral-events.js'
import { renderIndexedDots, buildAnnotationList, comparisonSplitForKey } from './car-detail-design-r5.js'
import { assignAnnotationLanes } from './annotation-layout.js'
import { availableComparisonSpecs } from './compare-selection.js'
import { chronologicalGenerationEntries } from './generation-order.js'

// vite.config.js supplies a compact, data-derived HTML fallback for
// non-JavaScript crawlers. The interactive catalogue takes over as soon as
// this module starts, so users never see duplicate page content.
document.querySelector('.static-crawl-fallback')?.remove()
import { resolveReferences } from './official-sources.js'

const carModules = import.meta.glob('./cars/*.js', { eager: true })
const discoveryCars = Object.entries(carModules).map(([path, mod]) => ({
  ...mod.default,
  slug: path.match(/([^/]+)\.js$/)[1],
}))

// CarVista -- shared vehicle-page engine ---------------------------
// Every vehicle page (VOXY, Alphard, ...) shares this exact engine and
// the same static HTML skeleton (see voxy.html / alphard.html). Only
// the data differs -- see src/cars/*.js (pure data) + src/entries/*.js
// (the 3-line bootstrap that calls initCarPage). Adding a new vehicle:
// (1) read docs/brand/design-identity.md and define this vehicle's
//     Design Identity keywords BEFORE writing any copy -- annotations,
//     facelift text, and SEO description all get checked against it,
//     not invented per-page; (2) write src/cars/<vehicle>.js matching
//     the shape below, (3) copy src/entries/voxy.js and swap the
//     import, (4) copy an existing vehicle's HTML skeleton verbatim,
//     changing only <head> SEO tags and the closing <script src>;
//     (5) run the Quality Gate checklist in design-identity.md before
//     publishing.
//
// Data shape expected by initCarPage(config):
// {
//   eyebrow: 'CARVISTA',
//   vehicleName: 'VOXY',
//   brand: 'トヨタ',            // JSON-LD only, see vite.config.js
//   maker: 'Toyota',            // English, Home page maker grouping
//   order: 1,                   // Home page display order within All Cars
//   designRole: 'The expressive choice.',               // one-line "what is this vehicle" -- read first
//   designIdentity: ['Sharp', 'Dynamic', 'Aggressive'], // see docs/brand/design-identity.md
//   designAvoid: ['Elegant', 'Luxury', 'Formal'],       // words this vehicle's copy must not reach for
//   representativeGrade: 'Standard model',              // fixed spec shown across every generation's image
//   representativeColor: 'Attitude Black Mica',         // fixed color shown across every generation's image
//   heroScrim: '9, 12, 19',     // optional -- R,G,B tint for the hero vignette, see .hero-vignette in car-page.css
//   tagline: 'かたちは、時代を語る。',
//   heroImage: '<reviewed and approved hero image path>',
//   defaultIndex: 3,
//   generations: [
//     {
//       numeral, era, title, code, startYear, yearRange, period, image,
//       timelineObjectPosition?: '23% 55%', // rare per-generation override for
//         // Timeline's shared 1.55x crop (see --timeline-object-position in
//         // car-page.css) -- only set on a generation whose own photo frames
//         // the car close to the full width of the canvas, where the shared
//         // crop cuts into the wheel/body. Timeline is an intentionally tight
//         // "impressive front design" crop by design, not a comparison view
//         // (that's Detail/Compare's job) -- don't reach for this to make
//         // every generation show more of the car, only to fix a generation
//         // that's actually cut in a way that looks wrong.
//       annotations: [{ x, y, label, dir: 'top'|'bottom', labelX }],
//       facelift: { fromYear, toYear, note?, points: [...] } | null,
//     },
//     ...
//   ],
// }

// Fallback for any generation whose photo hasn't been produced/placed
// yet -- rather than a browser's broken-image icon, the image's own
// box shows a quiet "画像準備中" label (see .image-missing-label in
// car-page.css) and the <img> itself stays wired completely normally:
// the moment a real file lands at that exact path, the very next load
// succeeds and this fallback simply never fires again -- no flag to
// unset anywhere, no data file to edit, self-healing by construction.
function withImageFallback(img) {
  const label = document.createElement('span')
  label.className = 'image-missing-label'
  label.textContent = '画像準備中'
  img.insertAdjacentElement('afterend', label)
  img._fallbackLabel = label
  img.addEventListener('error', () => {
    img.style.visibility = 'hidden'
    label.classList.add('is-visible')
  })
  img.addEventListener('load', () => {
    img.style.visibility = ''
    label.classList.remove('is-visible')
  })
  return img
}

export function initCarPage(config) {
  const { generations, defaultIndex } = config
  const isSingleGeneration = generations.length === 1
  document.documentElement.dataset.vehicle = getSlugFromPath()

  // A model with only one published generation has nothing to compare or
  // select. Keep the shared data/rendering path, but present its one vehicle
  // as a large editorial feature instead of duplicating the same image in a
  // timeline and a before/after slider.
  document.getElementById('car-page')?.classList.toggle('car-page--single-generation', isSingleGeneration)
  if (isSingleGeneration) {
    document.getElementById('heritage')?.remove()
    document.getElementById('timeline')?.remove()
    document.getElementById('compare')?.remove()
  }

  renderHero(config)
  renderShare(config, isSingleGeneration)
  // Multi-generation navigation only exists when there is something to
  // compare. Single-generation pages move directly from the hero/share row
  // to one enlarged vehicle explanation.
  // The former year-only heritage rail repeated the same chronology as the
  // selector without explaining that it was interactive. Keep one clear
  // control: choose a generation here, then see its large image and facts.
  document.getElementById('heritage')?.remove()
  if (!isSingleGeneration && document.getElementById('timeline')) renderTimeline(generations, config.vehicleName, defaultIndex)

  const detailRefs = getDetailRefs()
  detailRefs.detail.setAttribute('aria-labelledby', 'detail-title')
  const quickFacts = document.createElement('div')
  quickFacts.className = 'generation-quick-facts'
  quickFacts.setAttribute('aria-live', 'polite')
  detailRefs.text.insertAdjacentElement('afterend', quickFacts)
  detailRefs.quickFacts = quickFacts
  const faceliftLabel = document.createElement('span')
  faceliftLabel.className = 'facelift-toggle-label'
  faceliftLabel.textContent = 'この世代の主な改良'
  detailRefs.facelistToggle.prepend(faceliftLabel)
  // Below the fold on every vehicle page's initial load -- defer the
  // network fetch until the browser expects it to be needed, instead of
  // competing with the hero image for bandwidth.
  detailRefs.image.loading = 'lazy'
  detailRefs.image.decoding = 'async'
  withImageFallback(detailRefs.image)
  const engine = createDetailEngine(detailRefs, generations, defaultIndex, config.vehicleName, getSlugFromPath())
  engine.render(generations[defaultIndex], defaultIndex)
  renderQuickGuide(config)

  // A state switcher, not a page-jump: the timeline swaps which
  // generation is shown in place, scroll position untouched. An earlier
  // version auto-scrolled to the detail section on every click, which
  // fought a reader who was scrolling through the timeline itself.
  const timeline = document.getElementById('timeline')
  if (!isSingleGeneration && timeline) {
    timeline.addEventListener('click', (event) => {
      const btn = event.target.closest('.timeline-item')
      if (!btn) return
      trackEvent('select_generation', { vehicle: config.vehicleName, generation: Number(btn.dataset.gen) + 1 })
      engine.showGeneration(Number(btn.dataset.gen))
    })
  }

  if (document.getElementById('compare')) {
    initCompare(generations, config.vehicleName)
    renderComparisonFollowups(config)
  }
  renderGenerationGuide(config)
  renderEvolutionNotes(config)
  renderNextDiscovery(config)
  renderGuideLinks(config)
  renderVehicleDecision(config)
  renderReferences(config)
  renderTrustNav()
}

// These three model pages receive relevant vehicle discovery traffic. Show
// the decision block only after an actual partner has approved its link.
function renderVehicleDecision(config) {
  if (!['NOAH', 'VOXY', 'TANTO'].includes(config.vehicleName)) return
  const html = vehicleDecisionHtml(undefined, { pagePath: window.location.pathname })
  if (!html) return
  const section = document.createElement('div')
  section.className = 'vehicle-decision'
  section.innerHTML = html
  document.querySelector('.back-home').before(section)
  section.querySelectorAll('[data-vehicle-intent]').forEach((disclosure) => {
    disclosure.addEventListener('toggle', () => {
      if (disclosure.open) trackEvent('open_vehicle_intent', { vehicle: config.vehicleName, intent: disclosure.dataset.vehicleIntent })
    })
  })
  section.querySelectorAll('[data-referral]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const click = referralClickDetails(link, event.target, window.location.pathname)
      if (click) trackEvent(click.name, { ...click.parameters, vehicle: config.vehicleName })
    })
  })
  section.querySelectorAll('[data-commerce-step]').forEach((link) => {
    link.addEventListener('click', () => {
      const click = commerceJourneyClickDetails(link, window.location.pathname)
      if (click) trackEvent(click.name, { ...click.parameters, vehicle: config.vehicleName })
    })
  })
}

// A short, opt-in bridge from the selected generation image to the most
// useful comparison. The same facts remain in the static fallback; this
// block only improves their visual placement for interactive users.
function renderQuickGuide(config) {
  const { items, links, expanded } = selectQuickGuideContent(config.quickGuide)
  if (!items.length) return
  const section = document.createElement('section')
  section.className = 'generation-quick-guide'
  if (expanded) section.classList.add('expanded-quick-guide')
  if (['NOAH', 'VOXY', 'TANTO'].includes(config.vehicleName)) section.classList.add('search-priority-guide')
  section.setAttribute('aria-labelledby', 'generation-quick-guide-title')
  section.innerHTML = `
    <div class="generation-quick-guide-heading">
      <p>${expanded ? items.length : 3} POINTS</p>
      <h2 id="generation-quick-guide-title">${config.quickGuide.title}</h2>
      <span>${config.quickGuide.intro}</span>
    </div>
    <div class="generation-quick-guide-points">${items.map((item) =>
      `<article><strong>${item.title}</strong><span>${item.text}</span></article>`
    ).join('')}</div>
    ${links.length ? `<nav aria-label="${config.vehicleName}の次の比較">${links.map((item) =>
      `<a href="${item.href}" data-quick-guide-link><span>${item.label}</span><b aria-hidden="true">→</b></a>`
    ).join('')}</nav>` : ''}`
  section.querySelectorAll('[data-quick-guide-link]').forEach((link) => {
    link.addEventListener('click', () => trackEvent('open_quick_comparison', {
      vehicle: config.vehicleName,
      destination: link.getAttribute('href'),
    }))
  })
  document.getElementById('detail')?.insertAdjacentElement('afterend', section)
}

function renderTrustNav() {
  const footer = document.createElement('footer')
  footer.className = 'page-trust-nav'
  footer.innerHTML = '<a href="/#all-cars">車種一覧</a><a href="/#comparison-links-title">比較ガイド</a><a href="/about.html">運営情報</a><a href="/editorial-policy.html">制作方針</a><a href="/privacy.html">プライバシー</a><a href="/contact.html">お問い合わせ</a>'
  document.querySelector('.back-home').before(footer)
}

function renderEvolutionNotes(config) {
  if (!config.evolutionNotes?.length) return
  const section = document.createElement('section')
  section.className = 'generation-guide evolution-notes'
  section.setAttribute('aria-labelledby', config.generations.length > 1 ? 'evolution-notes-summary' : 'evolution-notes-title')
  const heading = config.generations.length === 1 ? '改良で変わったこと' : '世代ごとに変わったこと'
  const content = `<div class="generation-guide-heading"><p>WHAT CHANGED</p><h2 id="evolution-notes-title">${heading}</h2><span>外観だけでなく、${config.vehicleName}の役割と技術の変化を短く整理します。</span></div><div class="generation-guide-grid">${config.evolutionNotes.map((item) => `<article><div><strong>${item.title}</strong><span>${item.text}</span><b>${item.meta}</b></div></article>`).join('')}</div>`
  section.innerHTML = config.generations.length > 1
    ? `<details class="history-disclosure"><summary id="evolution-notes-summary"><span>技術・装備の変化を見る</span><small>世代ごとの詳しい違い</small></summary><div class="history-disclosure-body">${content}</div></details>`
    : content
  document.querySelector('.back-home').before(section)
}

function renderGenerationGuide(config) {
  if (!config.generationGuide?.items?.length) return
  const guide = config.generationGuide
  const section = document.createElement('section')
  section.className = `generation-guide${guide.layout === 'chronology' ? ' generation-guide--chronology' : ''}`
  section.setAttribute('aria-labelledby', config.generations.length > 1 ? 'generation-guide-summary' : 'generation-guide-title')
  const content = `
    <div class="generation-guide-heading"><p>IDENTIFICATION</p><h2 id="generation-guide-title">${guide.title}</h2><span>${guide.intro}</span></div>
    <div class="generation-guide-grid">${guide.items.map((item, index) => {
      const generation = config.generations[index]
      return `<article>${guide.layout === 'chronology' ? '' : generation?.image ? `<img src="${generation.image}" alt="${config.vehicleName} ${item.title}の制作比較画像。実車の装備・色は確認してください" loading="lazy" decoding="async" />` : '<div class="generation-guide-image-hold"><strong>公式画像未掲載</strong><span>型式・販売期間で確認</span></div>'}<div><strong>${item.title}</strong><span>${item.description}</span><b>主な型式・販売期間：${item.meta}</b></div></article>`
    }).join('')}</div>`
  section.innerHTML = config.generations.length > 1
    ? `<details class="history-disclosure"${guide.open ? ' open' : ''}><summary id="generation-guide-summary"><span>全世代の見分け方</span><small>画像・型式・販売期間を一覧で確認</small></summary><div class="history-disclosure-body">${content}</div></details>`
    : content
  document.querySelector('.back-home').before(section)
}

function renderShare(config, isSingleGeneration = false) {
  const section = document.createElement('section')
  section.className = 'page-share'
  section.setAttribute('aria-label', `${config.vehicleName}を共有`)
  section.innerHTML = `<p class="visual-policy-note">掲載画像は制作ビジュアルです。<a href="/editorial-policy.html">制作方針</a></p><p>${isSingleGeneration ? 'この車種の情報を共有' : 'この世代の変化を共有'}</p><button type="button">共有する</button><button type="button">URLをコピー</button>`
  document.querySelector('.hero').insertAdjacentElement('afterend', section)

  const buttons = section.querySelectorAll('button')
  const shareData = {
    title: document.title,
    text: isSingleGeneration
      ? `${config.vehicleName}の車種情報をCarVistaで見る`
      : `${config.vehicleName}の歴代モデルをCarVistaで比較`,
    url: location.href,
  }
  buttons[0].addEventListener('click', async () => {
    trackEvent('share_vehicle', { vehicle: config.vehicleName, method: navigator.share ? 'native' : 'copy' })
    return shareSafely(buttons[0], shareData)
  })
  buttons[1].addEventListener('click', async () => {
    trackEvent('copy_vehicle_url', { vehicle: config.vehicleName })
    await copySafely(buttons[1], location.href, 'コピーしました')
  })
}

// A final, image-led handoff to the next vehicle. Inserted by the shared
// engine so every current and future vehicle page keeps one HTML skeleton.
function renderNextDiscovery(config) {
  const currentSlug = getSlugFromPath()
  const slugs = relatedCars[currentSlug] || []
  const cars = slugs
    .map((slug) => discoveryCars.find((car) => car.slug === slug))
    .filter(Boolean)
    .slice(0, 3)

  if (!cars.length) return

  const section = document.createElement('section')
  section.className = 'next-discovery'
  section.setAttribute('aria-labelledby', 'next-discovery-title')
  section.innerHTML = `
    <div class="next-discovery-heading">
      <p class="next-discovery-eyebrow">NEXT DISCOVERY</p>
      <h2 id="next-discovery-title">次の進化を見る</h2>
      <p>${config.vehicleName}を見終えたら、次はこちらへ。</p>
    </div>
    <div class="next-discovery-grid">
      ${cars.map((car) => `
        <a class="discovery-card" href="/cars/${car.slug}.html">
          <span class="discovery-card-photo">
            ${discoveryCardVisualHtml(car)}
          </span>
          <span class="discovery-card-meta">
            <span class="discovery-card-maker">${car.maker}</span>
            <span class="discovery-card-name">${car.vehicleName}</span>
            <span class="discovery-card-arrow" aria-hidden="true">→</span>
          </span>
        </a>`).join('')}
    </div>`

  section.querySelectorAll('img').forEach(withImageFallback)
  document.querySelector('.back-home').before(section)
}

function renderGuideLinks(config) {
  const pageSlug = location.pathname.match(/^\/cars\/([^/]+)\.html$/)?.[1]
  const guides = [...(config.guides || []), ...relatedEditorialGuides(config, pageSlug)]
  if (!guides.length) return

  const section = document.createElement('section')
  section.className = 'vehicle-guides'
  section.setAttribute('aria-labelledby', 'vehicle-guides-title')
  section.innerHTML = `
    <div class="vehicle-guides-heading"><p>GUIDES</p><h2 id="vehicle-guides-title">見分け方・比較ガイド</h2><span>${config.vehicleName}を、目的別にさらに詳しく見る。</span></div>
    <div class="vehicle-guides-grid">${guides.map((guide) => {
      const alt = guide.alt ?? guide.title ?? guide.label ?? ''
      const label = guide.label ?? guide.title ?? ''
      return `<a href="${guide.href}" class="${guide.image ? '' : 'vehicle-guide-text-only'}" data-vehicle-guide>${guide.image ? `<img src="${guide.image}" alt="${alt}" loading="lazy" decoding="async" />` : ''}<span class="vehicle-guides-copy"><strong>${label}</strong><span>${guide.description}</span><b>見る →</b></span></a>`
    }).join('')}</div>`

  section.querySelectorAll('[data-vehicle-guide]').forEach((link) => link.addEventListener('click', () => {
    trackEvent('open_vehicle_guide', { vehicle: config.vehicleName, destination: link.getAttribute('href') })
  }))
  document.querySelector('.back-home').before(section)
}

// Keep the next useful comparison beside the image tool that creates the
// intent. This compact continuation is deliberately opt-in per vehicle: it
// only appears where search demand and a verified destination both exist.
function renderComparisonFollowups(config) {
  if (!config.comparisonFollowups?.length) return
  const compare = document.getElementById('compare')
  if (!compare) return

  const nav = document.createElement('nav')
  nav.className = 'comparison-followups'
  nav.setAttribute('aria-label', `${config.vehicleName}の詳しい比較`)
  nav.innerHTML = `
    <span>この違いを詳しく見る</span>
    <div>${config.comparisonFollowups.slice(0, 2).map((item) =>
      `<a href="${item.href}" data-comparison-followup>${item.label}<b aria-hidden="true">→</b></a>`
    ).join('')}</div>`

  nav.querySelectorAll('[data-comparison-followup]').forEach((link) => {
    link.addEventListener('click', () => trackEvent('open_compare_followup', {
      vehicle: config.vehicleName,
      destination: link.getAttribute('href'),
    }))
  })
  compare.appendChild(nav)
}

function renderReferences(config) {
  const references = resolveReferences(config)
  if (!references?.items?.length) return

  const section = document.createElement('section')
  section.className = 'page-references'
  section.setAttribute('aria-labelledby', 'page-references-title')
  section.innerHTML = `
    <div class="page-references-heading">
      <p>REFERENCES</p>
      <h2 id="page-references-title">情報の確認</h2>
      ${references.checkedAt ? `<span>確認日：${references.checkedAt}</span>` : ''}
    </div>
    <p class="page-references-note">年式・型式・世代区分は、各メーカーの公開情報を優先して確認しています。掲載画像は比較しやすいようCarVistaが統一条件で制作したビジュアル表現で、実車のグレード・色・装備とは異なる場合があります。</p>
    <ul class="page-references-list">${references.items.map((item) => `
      <li><span>${item.generations}</span><a href="${item.url}" target="_blank" rel="noopener noreferrer" data-reference-link>${item.label}<b aria-hidden="true">↗</b></a></li>`).join('')}
    </ul>
    <p class="page-references-contact">誤り・更新情報は <a href="https://x.com/CarVistaJP" target="_blank" rel="noopener noreferrer">Xでお知らせください</a>。</p>`

  section.querySelectorAll('[data-reference-link]').forEach((link) => {
    link.addEventListener('click', () => trackEvent('open_reference', { vehicle: config.vehicleName, reference: link.textContent.trim() }))
  })
  document.querySelector('.back-home').before(section)
}

// ---- Hero / Heritage / Timeline (static-shaped, data-driven) ----------

function renderHero(config) {
  const heroImage = document.getElementById('hero-image')
  // This is the LCP element on every vehicle page -- fetchPriority tells
  // the browser to fetch it ahead of same-priority requests (fonts, the
  // timeline's own thumbnails) instead of competing with them evenly.
  heroImage.fetchPriority = 'high'
  // Use the same art-directed 4:3 image set as TOP/NEXT DISCOVERY so every
  // vehicle page opens with a consistent camera angle, apparent size and
  // wheel baseline. The neutral generation images below remain untouched.
  const image = getDiscoveryImage({ ...config, slug: getSlugFromPath() })
  if (image) heroImage.src = image
  else {
    heroImage.removeAttribute('src')
    heroImage.hidden = true
    const hold = document.createElement('span')
    hold.className = 'image-missing-label is-visible'
    hold.textContent = '画像照合中・公式写真で確認'
    heroImage.after(hold)
  }
  heroImage.alt = config.vehicleName
  document.getElementById('hero-eyebrow').textContent = config.eyebrow
  document.getElementById('hero-title').textContent = config.vehicleName
  document.getElementById('tagline').textContent = config.tagline
  // Optional per-vehicle scrim tint (see .hero-vignette in car-page.css)
  // -- a few RGB units warmer/cooler, sourced from this vehicle's own
  // designIdentity. Absent field = untouched neutral scrim.
  if (config.heroScrim) {
    document.querySelector('.hero').style.setProperty('--hero-scrim', config.heroScrim)
  }
}

// A quiet strip of each generation's own start year, plus "現在" for
// whichever is still current. No labels, no explanation -- the numbers
// alone carry the sense of history.
function renderHeritage(generations) {
  const el = document.getElementById('heritage')
  const ordered = chronologicalGenerationEntries(generations)
  const points = ordered.map(({ generation }, index) => {
    const isLast = index === ordered.length - 1
    const year = isLast ? '現在' : generation.startYear
    return `<div class="heritage-point"><span class="heritage-year">${year}</span></div>`
  })
  el.innerHTML = points.join('<span class="heritage-line"></span>')
}

function generationLabel(index, generation) {
  return generation?.generationLabel || (index === 0 ? '初代' : `${index + 1}代目`)
}

function renderTimeline(generations, vehicleName, defaultIndex) {
  const nav = document.getElementById('timeline')
  const compactGrid = generations.length <= 4
  nav.classList.toggle('timeline--grid', compactGrid)
  nav.classList.toggle('timeline--scroll', !compactGrid)
  nav.dataset.count = String(generations.length)
  nav.innerHTML = ''
  const heading = document.createElement('div')
  heading.className = 'timeline-heading'
  heading.innerHTML = `
    <div><strong>${vehicleName === 'JIMNY FAMILY' ? '車種区分を選んで見比べる' : '世代を選んで見比べる'}</strong><span>選ぶと、下の大きな画像・型式・販売期間が切り替わります</span></div>
    <b class="timeline-current" id="timeline-current" aria-live="polite">${generationLabel(defaultIndex, generations[defaultIndex])}を表示中</b>
  `
  nav.appendChild(heading)

  if (!compactGrid) {
    const hint = document.createElement('p')
    hint.className = 'timeline-scroll-hint'
    hint.textContent = '横にスワイプして世代を選択'
    nav.appendChild(hint)
  }

  const options = document.createElement('div')
  options.className = 'timeline-options'
  nav.appendChild(options)

  // A single-generation vehicle (see cars/esquire.html) has nothing to
  // select between -- its one Timeline card gets a quiet static-info
  // treatment (see .timeline-item--static in car-page.css) instead of
  // the selected/interactive look every other vehicle's current card
  // has, so it never reads as "you can choose something here." Native
  // `disabled` does the real work (no click ever fires, no focus, no
  // native hover-cursor); the class only overrides the shared card's
  // own hover/cursor CSS, which `disabled` alone doesn't touch.
  const isStatic = generations.length === 1

  const ordered = chronologicalGenerationEntries(generations)
  const newestIndex = ordered.at(-1)?.index
  ordered.forEach(({ generation: gen, index }) => {
    const btn = document.createElement('button')
    btn.className = isStatic ? 'timeline-item timeline-item--static' : 'timeline-item'
    btn.type = 'button'
    btn.dataset.gen = String(index)
    if (isStatic) {
      btn.disabled = true
    } else if (index === defaultIndex) {
      btn.setAttribute('aria-current', 'true')
      // Distinct from aria-current, which moves to whichever card is
      // being VIEWED as the user clicks through the timeline -- this
      // marks whichever card is actually the latest/current production
      // generation and never moves, so that card keeps a quiet cue even
      // once browsing an older one has dimmed it back down.
    }
    if (!isStatic) btn.setAttribute('aria-pressed', String(index === defaultIndex))
    if (index === newestIndex) btn.dataset.latest = 'true'
    const label = generationLabel(index, gen)
    btn.setAttribute('aria-label', `${label} ${gen.title} ${gen.yearRange}を表示`)
    btn.innerHTML = `
      <span class="timeline-thumb">${gen.image ? `<img src="${gen.image}" alt="${gen.era} ${vehicleName}の制作比較画像" loading="lazy" decoding="async" />` : '<span class="timeline-thumb-placeholder"><b>画像未掲載</b><small>型式で確認</small></span>'}</span>
      <span class="timeline-tag">
        <span class="timeline-generation">${label}</span>
        <span class="timeline-model">${gen.title}</span>
        <span class="timeline-year">${gen.yearRange}</span>
        <span class="timeline-status" aria-hidden="true">選択中</span>
      </span>
    `
    const thumbImg = btn.querySelector('.timeline-thumb img')
    if (thumbImg) withImageFallback(thumbImg)
    options.appendChild(btn)
  })
}

// ---- Detail section: image, evolution-point callouts, facelift --------

function getDetailRefs() {
  return {
    detail: document.getElementById('detail'),
    visual: document.querySelector('.detail-visual'),
    image: document.getElementById('detail-image'),
    dots: document.getElementById('detail-dots'),
    callouts: document.getElementById('detail-callouts'),
    text: document.querySelector('.detail-text'),
    numeral: document.getElementById('detail-numeral'),
    era: document.getElementById('detail-era'),
    title: document.getElementById('detail-title'),
    code: document.getElementById('detail-code'),
    period: document.getElementById('detail-period'),
    facelift: document.getElementById('facelift'),
    facelistToggle: document.getElementById('facelift-toggle'),
    facelistNote: document.getElementById('facelift-note'),
    facelistList: document.getElementById('facelift-list'),
    facelistFromYear: document.getElementById('facelift-from-year'),
    facelistToYear: document.getElementById('facelift-to-year'),
  }
}

// .detail-visual is a 1408x903 virtual canvas (see car-page.css); the
// photo itself only occupies the middle 74%, with a 13% margin above
// and below for callouts -- widened from an earlier 10%/80%/10% split
// after real content (long Japanese labels, multiple annotations on
// one generation) needed more vertical room at narrow viewports than
// the original split allowed. These constants convert a dot's position
// on the PHOTO (0-100) into position on the full VISUAL canvas, so the
// leader line and label land in that margin instead of on the car.
const VISUAL_MARGIN_PCT = 13
const VISUAL_IMAGE_PCT = 74
const toVisualY = (y) => VISUAL_MARGIN_PCT + (y / 100) * VISUAL_IMAGE_PCT

export function renderDots(container, annotations) {
  renderIndexedDots(container, annotations)
}

export function renderCallouts(container, annotations) {
  // Lines stop a few units short of the margin's outer edge rather than
  // running all the way to it -- a deliberate gap (the label itself
  // still sits at the true edge via .annotation-label--top/--bottom's
  // CSS) that reads as a shorter, more restrained leader line, closer
  // to the way Apple's product pages callout lines stop well short of
  // their caption instead of touching it.
  // Nearby labels cannot share one row on a phone: LEGACY and LEVORG
  // demonstrated that two correct callouts can become unreadable when their
  // anchors are only a few percent apart. Assign a second lane only when
  // necessary, while keeping isolated labels in the original position.
  const lanes = assignAnnotationLanes(annotations)
  const lineEndY = (dir, lane) => dir === 'top' ? 5 + lane * 6 : 95 - lane * 6
  const lines = annotations
    .map((a, index) => `<line x1="${a.x}" y1="${toVisualY(a.y)}" x2="${a.labelX}" y2="${lineEndY(a.dir, lanes.get(index) || 0)}" vector-effect="non-scaling-stroke" />`)
    .join('')
  const labels = annotations
    .map((a, index) => `<span class="annotation-label annotation-label--${a.dir}" style="left:${a.labelX}%;--annotation-lane:${lanes.get(index) || 0}">${a.label}</span>`)
    .join('')
  container.innerHTML = `<svg class="annotation-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${labels}`
}

// The generation's own mid-cycle story: collapsed by default, opened
// only on request, so it never adds to the initial information a
// reader has to take in -- discovery before explanation, applied one
// level deeper than the timeline itself. Deliberately no "minor
// change" label anywhere -- two years and an arrow read as history,
// not as a system category the reader has to learn. `note` is optional
// and only present when a generation's change wasn't primarily visual
// -- not every generation gets forced into the same three-bullet shape.
function renderFacelift(refs, data) {
  refs.facelift.hidden = !data
  if (!data) return
  refs.facelistFromYear.textContent = data.fromYear
  refs.facelistToYear.textContent = data.toYear
  refs.facelistNote.textContent = data.note || ''
  refs.facelistNote.hidden = !data.note
  refs.facelistList.innerHTML = data.points.map((p) => `<li>${p}</li>`).join('')
  refs.facelistToggle.setAttribute('aria-expanded', 'false')
  refs.facelistNote.classList.remove('is-open')
  refs.facelistList.classList.remove('is-open')
}

function createDetailEngine(refs, generations, defaultIndex, vehicleName, slug) {
  const generationRank = new Map(chronologicalGenerationEntries(generations).map(({ index }, position) => [index, position]))
  const SLIDE_PX = 20
  const SWAP_DELAY_MS = 260
  const GROUPS = [refs.image, refs.dots, refs.callouts, refs.text, refs.quickFacts]
  let currentIndex = defaultIndex
  let detailSweepTimer
  let swapTimer

  // History assets are not all the legacy 1408x668 ratio. Newer masters
  // also use 4:3 and several intermediate ratios. Keep the 13/74/13
  // annotation canvas, but derive its aspect ratio from the actual image
  // so `object-fit: cover` no longer cuts the roof, wheels or body edges.
  function syncDetailAspect() {
    if (!refs.image.naturalWidth || !refs.image.naturalHeight) return
    const visualRatio = (refs.image.naturalWidth / refs.image.naturalHeight) * (VISUAL_IMAGE_PCT / 100)
    refs.visual.style.setProperty('--detail-visual-ratio', String(visualRatio))
  }
  refs.image.addEventListener('load', syncDetailAspect)

  refs.facelistToggle.addEventListener('click', () => {
    const isOpen = refs.facelistToggle.getAttribute('aria-expanded') === 'true'
    refs.facelistToggle.setAttribute('aria-expanded', String(!isOpen))
    refs.facelistNote.classList.toggle('is-open', !isOpen)
    refs.facelistList.classList.toggle('is-open', !isOpen)
  })

  function setSlideState(offsetPx, opacity) {
    GROUPS.forEach((el) => {
      el.style.opacity = String(opacity)
      el.style.transform = `translateX(${offsetPx}px)`
    })
  }

  function renderQuickFacts(gen, index) {
    refs.quickFacts.replaceChildren()
    const heading = document.createElement('strong')
    heading.textContent = gen.image ? '画像で見るポイント' : '型式と仕様で選ぶ'
    const list = buildAnnotationList(gen.annotations || [], Boolean(gen.image))
    refs.quickFacts.append(heading, list)
    const verified = availableComparisonSpecs(slug, index).filter(spec => spec.source && spec.grade && spec.code)
    if (verified.length) {
      const link = document.createElement('a')
      link.setAttribute('data-generation-candidates', '')
      link.href = `/choose-two-vehicles.html?${new URLSearchParams({
        leftCar: slug, leftGeneration: String(index), vehicleQuery: `${vehicleName} ${gen.title}`,
      })}#verified-vehicle-finder`
      link.textContent = `${gen.title}の確認済み仕様${verified.length}件から購入候補を絞る`
      link.addEventListener('click', () => trackEvent('open_generation_candidates', {
        vehicle: vehicleName, generation: index + 1, verified_count: verified.length,
      }))
      refs.quickFacts.append(link)
    }
    refs.quickFacts.hidden = list.children.length === 0 && !verified.length
  }

  function render(gen, index) {
    refs.visual.classList.toggle('is-image-unavailable', !gen.image)
    if (gen.image) {
      refs.image.src = gen.image
      refs.image.alt = `${gen.era} ${vehicleName} ${gen.title}の制作比較画像。実車の装備・色は確認してください`
      refs.image.style.visibility = ''
      refs.image._fallbackLabel?.classList.remove('is-visible')
      if (refs.image.complete) syncDetailAspect()
    } else {
      refs.image.removeAttribute('src')
      refs.image.alt = ''
      refs.image.style.visibility = 'hidden'
      if (refs.image._fallbackLabel) {
        refs.image._fallbackLabel.textContent = '公式画像は掲載していません。型式・販売期間・見分け方で確認してください。'
        refs.image._fallbackLabel.classList.add('is-visible')
      }
      refs.visual.style.setProperty('--detail-visual-ratio', '1.45')
    }
    const label = generationLabel(index, gen)
    refs.numeral.textContent = '選択中'
    refs.era.textContent = gen.era === label ? label : `${label}・${gen.era}`
    refs.title.textContent = gen.title
    refs.code.textContent = gen.code
    refs.period.textContent = gen.period
    // Verified historical generations can deliberately have no image or annotations.
    // Keep the textual specifications and the new selection usable without inventing callouts.
    const annotations = Array.isArray(gen.annotations) ? gen.annotations : []
    renderDots(refs.dots, annotations)
    renderCallouts(refs.callouts, annotations)
    renderQuickFacts(gen, index)
    renderFacelift(refs, gen.facelift)
  }

  function showGeneration(index) {
    if (index === currentIndex) return
    const gen = generations[index]
    const goingForward = generationRank.get(index) > generationRank.get(currentIndex)
    currentIndex = index

    document.querySelectorAll('.timeline-item').forEach((btn) => {
      btn.setAttribute('aria-current', String(Number(btn.dataset.gen) === index))
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.gen) === index))
    })
    const current = document.getElementById('timeline-current')
    if (current) current.textContent = `${generationLabel(index, gen)}を表示中`

    // One quiet scan line acknowledges a new entry in the archive. It runs
    // across the image frame only, leaving captions and facts steady.
    window.clearTimeout(detailSweepTimer)
    refs.detail.classList.remove('is-switching')
    void refs.detail.offsetWidth
    refs.detail.classList.add('is-switching')
    detailSweepTimer = window.setTimeout(() => refs.detail.classList.remove('is-switching'), 620)

    // exit: content slides toward the direction of travel while fading out
    // Keep the previous generation's links unavailable until their labels
    // and destinations match the newly selected timeline item.
    window.clearTimeout(swapTimer)
    GROUPS.forEach((el) => { el.inert = true })
    setSlideState(goingForward ? -SLIDE_PX : SLIDE_PX, 0)

    swapTimer = window.setTimeout(() => {
      render(gen, index)
      // jump to the entry position with no transition, then animate back to rest
      GROUPS.forEach((el) => { el.style.transition = 'none' })
      setSlideState(goingForward ? SLIDE_PX : -SLIDE_PX, 0)
      void refs.image.offsetWidth
      GROUPS.forEach((el) => { el.style.transition = '' })
      setSlideState(0, 1)
      GROUPS.forEach((el) => { el.inert = false })
    }, SWAP_DELAY_MS)
  }

  return { render, showGeneration }
}

// ---- Compare: drag-reveal slider ---------------------------------------
// Both photos occupy the same frame at once; dragging the divider
// reveals one under the other, so "what changed" is visible directly
// instead of remembered across a swap.
//
// Either side can be set to any generation independently via the two
// numeral-chip rows in #compare-tabs (left = older, right = newer,
// matching the site's left=old/right=new convention) -- not just
// adjacent pairs. loadPair() does all the per-pair setup (images,
// labels, dots, chip selected/disabled state) and is returned from
// initCompare in case something else ever needs to trigger a pair
// change programmatically.
//
// newer is always the visible base layer; older is the overlay
// revealed from the left as the drag handle moves right.
function initCompare(generations, vehicleName) {
  const ordered = chronologicalGenerationEntries(generations)
  const rank = new Map(ordered.map(({ index }, position) => [index, position]))
  const tabs = document.getElementById('compare-tabs')
  const stage = document.getElementById('compare-stage')
  const baseImage = document.getElementById('compare-base-image')
  const overlay = document.getElementById('compare-overlay')
  const overlayImage = document.getElementById('compare-overlay-image')
  const divider = document.getElementById('compare-divider')
  const labelLeft = document.getElementById('compare-label-left')
  const labelRight = document.getElementById('compare-label-right')
  const unavailable = document.createElement('p')
  unavailable.className = 'compare-image-unavailable'
  unavailable.hidden = true
  unavailable.textContent = 'この組み合わせは外観画像の不一致または照合不足により、画像比較を停止しています。年式・型式とメーカー公式資料を確認してください。'
  stage.insertAdjacentElement('afterend', unavailable)

  stage.tabIndex = 0
  stage.setAttribute('role', 'slider')
  stage.setAttribute('aria-label', `${vehicleName}${vehicleName === 'JIMNY FAMILY' ? 'の車種区分の画像を比較' : 'の新旧画像を比較'}`)

  // Match the slider canvas to the selected newer image. Both layers use
  // `contain`, so even a mixed-ratio pair remains fully visible rather
  // than losing its roof, wheels or body edges to the legacy 2.1:1 crop.
  function syncCompareAspect() {
    const image = baseImage.naturalWidth ? baseImage : overlayImage
    if (!image.naturalWidth || !image.naturalHeight) return
    stage.style.setProperty('--compare-image-ratio', String(image.naturalWidth / image.naturalHeight))
  }
  baseImage.addEventListener('load', syncCompareAspect)
  overlayImage.addEventListener('load', syncCompareAspect)
  stage.setAttribute('aria-valuemin', '0')
  stage.setAttribute('aria-valuemax', '100')

  // Further below the fold than the detail section -- same reasoning
  // as detailRefs.image above.
  baseImage.loading = 'lazy'
  baseImage.decoding = 'async'
  overlayImage.loading = 'lazy'
  overlayImage.decoding = 'async'
  withImageFallback(baseImage)
  withImageFallback(overlayImage)

  // CarVista is "a catalog to look at," not a settings screen -- so the
  // default state shows only the current pair as plain text ("80系 ⇄
  // 90系"), and the tap-to-pick chip picker (same numeral chips as
  // before) stays collapsed until that text is tapped, then folds back
  // away the moment a new pair is chosen. Two earlier versions (native
  // <select>s, then always-visible chip rows) both kept picker UI on
  // screen permanently; this is the one that actually disappears.
  tabs.innerHTML = `
    <button class="compare-pair-toggle" id="compare-pair-toggle" type="button" aria-expanded="false" aria-controls="compare-picker" title="比較対象を変更">
      <span id="compare-pair-text"></span>
    </button>
    <div class="compare-picker" id="compare-picker">
      <div class="compare-picker-row">
        <span class="compare-picker-label">${vehicleName === 'JIMNY FAMILY' ? '左' : '旧'}</span>
        <div class="compare-picker-chips" id="compare-picker-left"></div>
      </div>
      <div class="compare-picker-row">
        <span class="compare-picker-label">${vehicleName === 'JIMNY FAMILY' ? '右' : '新'}</span>
        <div class="compare-picker-chips" id="compare-picker-right"></div>
      </div>
    </div>
  `
  const chipsHtml = ordered
    .map(({ generation, index }) => `<button class="compare-chip" type="button" data-index="${index}" aria-label="${generationLabel(index, generation)}を選択">${generationLabel(index, generation)}</button>`)
    .join('')
  const pairToggle = document.getElementById('compare-pair-toggle')
  const pairText = document.getElementById('compare-pair-text')
  const picker = document.getElementById('compare-picker')
  const pickerLeft = document.getElementById('compare-picker-left')
  const pickerRight = document.getElementById('compare-picker-right')
  pickerLeft.innerHTML = chipsHtml
  pickerRight.innerHTML = chipsHtml

  function setPickerOpen(open) {
    picker.classList.toggle('is-open', open)
    pairToggle.setAttribute('aria-expanded', String(open))
  }
  pairToggle.addEventListener('click', () => {
    if (!picker.classList.contains('is-open')) {
      trackEvent('open_generation_compare_picker', { vehicle: vehicleName })
    }
    setPickerOpen(!picker.classList.contains('is-open'))
  })

  let split = 50
  let older
  let newer
  let leftIndex
  let rightIndex

  function loadPair(oldIndex, newIndex) {
    leftIndex = oldIndex
    rightIndex = newIndex
    older = generations[oldIndex]
    newer = generations[newIndex]

    // Left chips at or past the current right stay selectable-looking
    // but disabled (rather than silently reassigning the other side),
    // and vice versa -- a tappable picker should show its own
    // constraint, not surprise a reader by moving something they didn't touch.
    pickerLeft.querySelectorAll('.compare-chip').forEach((chip) => {
      const i = Number(chip.dataset.index)
      chip.setAttribute('aria-current', String(i === oldIndex))
      chip.setAttribute('aria-pressed', String(i === oldIndex))
      chip.disabled = rank.get(i) >= rank.get(rightIndex)
    })
    pickerRight.querySelectorAll('.compare-chip').forEach((chip) => {
      const i = Number(chip.dataset.index)
      chip.setAttribute('aria-current', String(i === newIndex))
      chip.setAttribute('aria-pressed', String(i === newIndex))
      chip.disabled = rank.get(i) <= rank.get(leftIndex)
    })

    const imagesAvailable = Boolean(older.image && newer.image)
    stage.hidden = !imagesAvailable
    unavailable.hidden = imagesAvailable
    if (imagesAvailable) {
      baseImage.src = newer.image
      baseImage.alt = newer.title
      overlayImage.src = older.image
      overlayImage.alt = older.title
    } else {
      baseImage.removeAttribute('src')
      overlayImage.removeAttribute('src')
      baseImage.alt = ''
      overlayImage.alt = ''
    }
    labelLeft.textContent = older.title
    labelRight.textContent = newer.title
    pairText.textContent = `${older.title} ⇄ ${newer.title}`

    // Compare mode shows no annotation dots (removed 2026-08-04, direct
    // user request, site-wide) -- it's the purest "photo as the
    // interface" surface on the page: no markers, just the two photos
    // and the drag divider. The detail section above is where features
    // are actually called out (dot + leader line + label).
    // Some current comparison shells intentionally omit annotation layers.
    // Clear them only when present so the slider still initializes and loads
    // both vehicle images instead of aborting on a missing decorative node.
    document.getElementById('compare-annotations-base')?.replaceChildren()
    document.getElementById('compare-annotations-overlay')?.replaceChildren()

    setSplit(50)
  }

  function trackPairChange() {
    trackEvent('change_generation_comparison', {
      vehicle: vehicleName,
      older_generation: older.numeral,
      newer_generation: newer.numeral,
    })
  }

  // A pair choice closes the picker automatically -- picking is a single
  // action, not a mode a reader stays in, so it folds back to the plain
  // "X ⇄ Y" text the instant a new pair is set, same as tapping it away
  // manually would.
  pickerLeft.addEventListener('click', (event) => {
    const chip = event.target.closest('.compare-chip')
    if (!chip || chip.disabled) return
    loadPair(Number(chip.dataset.index), rightIndex)
    trackPairChange()
    setPickerOpen(false)
  })
  pickerRight.addEventListener('click', (event) => {
    const chip = event.target.closest('.compare-chip')
    if (!chip || chip.disabled) return
    loadPair(leftIndex, Number(chip.dataset.index))
    trackPairChange()
    setPickerOpen(false)
  })

  function setSplit(value) {
    split = Math.max(0, Math.min(100, value))
    overlay.style.clipPath = `inset(0 ${100 - split}% 0 0)`
    divider.style.left = `${split}%`
    stage.setAttribute('aria-valuenow', String(Math.round(split)))
    stage.setAttribute('aria-valuetext', `${older?.title || '旧モデル'} ${Math.round(split)}%、${newer?.title || '新モデル'} ${100 - Math.round(split)}%`)
  }

  function animateSplit(keyframes, onDone) {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) { onDone?.(); return }
    // keyframes: [[value, durationMs], ...] played in sequence
    let i = 0
    function playNext() {
      if (i >= keyframes.length) { onDone && onDone(); return }
      const [target, duration] = keyframes[i]
      const start = split
      const startTime = performance.now()
      function step(now) {
        if (sliderInteracted || motion.matches) return
        const t = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - t, 3)
        setSplit(start + (target - start) * eased)
        if (t < 1) requestAnimationFrame(step)
        else { i += 1; playNext() }
      }
      requestAnimationFrame(step)
    }
    playNext()
  }

  function splitFromPointerX(clientX) {
    const rect = stage.getBoundingClientRect()
    return ((clientX - rect.left) / rect.width) * 100
  }

  // A small, quiet static label -- added back on explicit request after
  // the auto-sweep-only version (see below) turned out to not be
  // enough for first-time clarity on its own. Kept deliberately minimal
  // (no card, no arrow icon) and dismissed the moment a reader actually
  // touches the slider, so it never lingers as clutter once its job is
  // done.
  const hintLabel = document.createElement('span')
  hintLabel.className = 'compare-hint'
  hintLabel.textContent = '左右にドラッグして比較'
  hintLabel.setAttribute('aria-hidden', 'true')
  stage.appendChild(hintLabel)
  function dismissHint() { hintLabel.classList.add('is-dismissed') }

  let dragging = false
  let pointerStart = null
  let hintPlayed = false
  let sliderInteracted = false
  let sliderTracked = false
  stage.addEventListener('dragstart', event => event.preventDefault())
  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    // Images must not trigger Chromium's native HTML image drag.
    if (event.pointerType === 'mouse') { event.preventDefault(); stage.focus({preventScroll:true}) }
    hintPlayed = true
    dismissHint()
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY }
    // Cancel the demonstration immediately; it must never fight the user.
    sliderInteracted = true
  })
  stage.addEventListener('pointermove', (event) => {
    if (pointerStart && !dragging) {
      const dx = Math.abs(event.clientX - pointerStart.x)
      const dy = Math.abs(event.clientY - pointerStart.y)
      if (dy > 8 && dy > dx) { pointerStart = null; return }
      if (dx < 6 || dx <= dy) return
      dragging = true
      stage.classList.add('is-dragging')
      stage.setPointerCapture(pointerStart.id)
      if (!sliderTracked) {
        sliderTracked = true
        trackEvent('interact_generation_compare_slider', {
          vehicle: vehicleName,
          older_generation: older.numeral,
          newer_generation: newer.numeral,
        })
      }
    }
    if (!dragging) return
    setSplit(splitFromPointerX(event.clientX))
  })
  const endPointer = () => { dragging = false; pointerStart = null; stage.classList.remove('is-dragging') }
  stage.addEventListener('pointerup', event => {
    if (pointerStart?.id === event.pointerId) {
      const dx = Math.abs(event.clientX - pointerStart.x)
      const dy = Math.abs(event.clientY - pointerStart.y)
      if (dragging || (dx < 8 && dy < 8)) {
        setSplit(splitFromPointerX(event.clientX))
        if (!sliderTracked) {
          sliderTracked = true
          trackEvent('interact_generation_compare_slider', {
            vehicle: vehicleName, older_generation: older.numeral, newer_generation: newer.numeral,
          })
        }
      }
    }
    endPointer()
  })
  stage.addEventListener('pointercancel', endPointer)
  stage.addEventListener('keydown', event => {
    const nextSplit = comparisonSplitForKey(event.key, split)
    if (nextSplit === null) return
    event.preventDefault()
    sliderInteracted = true
    hintPlayed = true
    dismissHint()
    setSplit(nextSplit)
  })

  // Default: latest generation vs. the one right before it.
  loadPair(ordered.at(-2).index, ordered.at(-1).index)

  // Discover, don't explain: instead of an instruction label telling the
  // reader to drag, the divider gives itself a small nudge the first
  // time the section actually scrolls into view -- enough to register
  // "this moves" without a word of copy.
  const hint = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !hintPlayed) {
        hintPlayed = true
        // A short hold after the sweep settles back to center, before
        // fading the label -- the sweep alone leaves barely a beat to
        // register the text; holding it a moment longer makes its
        // existence clearer without adding any new motion.
        animateSplit([[42, 520], [58, 620], [50, 420]], () => window.setTimeout(dismissHint, 500))
      }
    })
  }, { threshold: 0.6 })
  hint.observe(stage)

  return { loadPair }
}
