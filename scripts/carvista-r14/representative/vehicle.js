/* Representative vehicle gallery. Preview-only enhancement for VOXY/N-BOX.
   Reuse the site's existing data, DOM nodes and event handlers. No replacement
   of the approved image sources or independent comparison/calculation state. */
(() => {
  'use strict'
  const allowed = new Set(['/cars/voxy.html','/cars/n-box.html'])
  if (!allowed.has(location.pathname) || document.body.dataset.cvRepresentative !== 'vehicle') return
  const make = (tag, cls, text) => {
    const element = document.createElement(tag)
    if (cls) element.className = cls
    if (text) element.textContent = text
    return element
  }
  function init() {
    const main = document.querySelector('#car-page')
    const timeline = main?.querySelector('#timeline')
    const detail = main?.querySelector('#detail')
    const compare = main?.querySelector('#compare')
    const stage = main?.querySelector('#compare-stage')
    const options = timeline?.querySelector('.timeline-options')
    const detailTitle = detail?.querySelector('#detail-title')
    if (!main || !options || !detailTitle?.textContent.trim() || !stage?.hasAttribute('aria-valuenow')) return false
    if (main.dataset.cvRepresentativeReady) return true
    main.dataset.cvRepresentativeReady = 'true'

    // One continuous photo gallery connects actual generation selection to its
    // active image and facts. Preserve event handlers and IDs; do not copy or
    // destructively reconstruct the engine-rendered elements.
    const gallery = make('section','cv-rep-gallery')
    gallery.setAttribute('aria-labelledby','cv-rep-gallery-heading')
    timeline.before(gallery)
    gallery.append(timeline, detail)
    const heading = timeline.querySelector('.timeline-heading strong')
    if (heading) {
      const h2 = make('h2','cv-rep-gallery-heading','歴代モデルを見る')
      h2.id = 'cv-rep-gallery-heading'
      heading.replaceWith(h2)
    }
    const hint = timeline.querySelector('.timeline-heading > div > span')

    if (hint) hint.textContent = '世代を選ぶと、画像と型式・年式が切り替わります。'
    const portableHint = make('p','cv-rep-filmstrip-hint','横にスワイプしてすべての世代を見る')
    if (options.querySelectorAll('.timeline-item').length>3) options.before(portableHint)
    const detailsLink = timeline.querySelector('.cv-generation-detail-link')
    if (detailsLink) detailsLink.setAttribute('aria-label','選んだ世代の詳細へ移動')

    // Mobile filmstrip keeps all vehicles intact, with native horizontal
    // scrolling for four generations. No auto-page-scroll on a selection.
    options.classList.add('cv-rep-filmstrip')
    options.style.setProperty('--cv-rep-generation-count',String(options.querySelectorAll('.timeline-item').length))
    options.querySelectorAll('.timeline-item').forEach(button => button.setAttribute('aria-controls','detail'))
    const reveal = () => {
      if (!matchMedia('(max-width: 699px)').matches) return
      const button = options.querySelector('[aria-pressed="true"]')
      if (!button) return
      const r = button.getBoundingClientRect(), p = options.getBoundingClientRect()
      if (r.left < p.left || r.right > p.right) {
        options.scrollBy({left:r.left-p.left - Math.max(0,(p.width-r.width)/2),behavior:'instant'})
      }
    }
    const selectionObserver = new MutationObserver(reveal)
    selectionObserver.observe(options,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})

    // Put the name/model period before the photo on phones, and adjacent to
    // the larger photo on desktop. Detail refs remain the same objects.
    const titleGroup = detail.querySelector('.detail-text')
    const info = detail.querySelector('.detail-info')
    if (titleGroup && info) detail.prepend(titleGroup)
    const dots = detail.querySelector('#detail-dots')
    const callouts = detail.querySelector('#detail-callouts')
    // Indexed markers stay at the VERIFIED original coordinates. Long
    // overlapping leader labels are superseded by the existing text list.
    if (dots && callouts && info?.querySelector('.generation-quick-facts')) {
      callouts.setAttribute('aria-hidden','true')
      detail.classList.add('cv-rep-indexed-detail')
    }

    // Native accessible enlargement of the same currently selected asset;
    // never invent part-specific detail crops. Keep the image disclosure in
    // the dialog so a large illustration cannot be mistaken for a photo.
    const visual = detail.querySelector('.detail-visual')
    const source = visual?.querySelector('#detail-image')
    if (visual && source && typeof HTMLDialogElement !== 'undefined') {
      const toolbar = make('div','cv-rep-detail-tools')
      const zoom = make('button','cv-rep-zoom','画像を拡大')
      zoom.type = 'button'
      zoom.setAttribute('aria-haspopup','dialog')
      zoom.setAttribute('aria-controls','cv-rep-vehicle-image-dialog')
      toolbar.append(zoom)
      const media = make('div','cv-rep-detail-media')
      visual.before(media)
      media.append(visual,toolbar)
      const dialog = make('dialog','cv-rep-image-dialog')
      dialog.id = 'cv-rep-vehicle-image-dialog'
      dialog.setAttribute('aria-labelledby','cv-rep-image-title')
      const head = make('div','cv-rep-dialog-head')
      const label = make('h2','','選択した世代の画像')
      label.id = 'cv-rep-image-title'
      const close = make('button','cv-rep-close','閉じる')
      close.type = 'button'; close.setAttribute('autofocus','')
      head.append(label,close)
      const large = make('img','cv-rep-enlarged-image')
      large.alt = ''
      dialog.append(head,large,make('p','cv-rep-image-note','掲載画像は制作ビジュアルです。実車の装備・色は確認してください。'))
      document.body.append(dialog)
      const refreshZoom = () => {
        const selected = options.querySelector('[aria-current="true"],[aria-pressed="true"]')
        const selectedModel = selected?.querySelector('.timeline-model')?.textContent.trim()
        const switching = detail.classList.contains('is-switching') || Boolean(selectedModel && selectedModel !== detailTitle.textContent.trim())
        const requested = source.getAttribute('src')
        const loaded = requested && source.complete && source.naturalWidth > 0 && source.currentSrc === new URL(requested,location.href).href
        zoom.disabled = switching || !loaded || visual.classList.contains('is-image-unavailable') || Boolean(source._fallbackLabel?.classList.contains('is-visible'))
        const zoomText = switching ? '世代切替中…' : '画像を拡大'
        if (zoom.textContent !== zoomText) zoom.textContent = zoomText
      }
      source.addEventListener('load',refreshZoom)
      source.addEventListener('error',refreshZoom)
      new MutationObserver(refreshZoom).observe(detail,{attributes:true,subtree:true,attributeFilter:['class','src'],childList:true,characterData:true})
      new MutationObserver(refreshZoom).observe(options,{attributes:true,subtree:true,attributeFilter:['aria-current','aria-pressed']})
      refreshZoom()
      zoom.addEventListener('click',() => {
        refreshZoom()
        if (zoom.disabled) return
        label.textContent = ((main.querySelector('#hero-title')?.textContent || '') + ' ' + detailTitle.textContent).trim()
        large.src = source.src
        large.alt = source.alt
        dialog.showModal()
        close.focus({preventScroll:true})
      })
      close.addEventListener('click',() => dialog.close())
      dialog.addEventListener('click',e => {if(e.target===dialog) dialog.close()})
      dialog.addEventListener('close',() => {large.removeAttribute('src');zoom.focus({preventScroll:true})})
    }

    // The photo slider is the next step after selecting a generation. Move
    // it ahead of lengthy supplemental buying text. Links and data survive.
    if (!compare.querySelector('[data-referral],[data-managed-affiliate-root],iframe')) gallery.after(compare)
    compare.setAttribute('aria-labelledby','cv-rep-comparison-heading')
    const comparisonHead = make('div','cv-rep-comparison-head')
    const title = make('h2','','外観の違いを比べる')
    title.id = 'cv-rep-comparison-heading'
    const description = make('p','','同じ位置で重ね、前後の世代の変化を見比べられます。')
    comparisonHead.append(title,description)
    compare.prepend(comparisonHead)
    const pairToggle = compare.querySelector('#compare-pair-toggle')
    const picker = compare.querySelector('#compare-picker')
    if (pairToggle) {
      pairToggle.append(make('span','cv-rep-pair-action','世代を変更'))
      pairToggle.setAttribute('aria-label','比較する世代を変更')
    }
    picker?.addEventListener('click',e => {
      const button=e.target.closest('button.compare-chip')
      if(button && !button.disabled && !picker.classList.contains('is-open')) pairToggle?.focus({preventScroll:true})
    })

    // Move the original live labels outside the photo: never cover the roof,
    // bumper or the touch handle. Changes in the engine update these nodes.
    const oldLabel = stage.querySelector('#compare-label-left')
    const newLabel = stage.querySelector('#compare-label-right')
    let captions
    if (oldLabel && newLabel) {
      captions = make('div','cv-rep-compare-labels')
      for (const [label, name] of [[oldLabel,'旧モデル'],[newLabel,'新モデル']]) {
        const cell = make('div','cv-rep-compare-caption')
        cell.append(make('span','',name),label)
        captions.append(cell)
      }
      stage.before(captions)
    }
    const help = make('p','cv-rep-compare-help','左右にドラッグ、または矢印キーで調整できます。')
    help.id = 'cv-rep-compare-help'
    stage.setAttribute('aria-describedby',help.id)
    stage.after(help)
    const actions = make('div','cv-rep-split-actions')
    actions.setAttribute('role','group')
    actions.setAttribute('aria-label','比較画像の表示位置')
    const settings = [[100,'旧モデル'],[50,'半分ずつ'],[0,'新モデル']]
    const buttons = settings.map(([value,name]) => {
      const button = make('button','',name); button.type='button'
      button.dataset.split = String(value)
      button.addEventListener('click',() => {
        // Use the original slider keyboard implementation, so the engine
        // remains the one source of truth for value, aria and clip position.
        const press = key => stage.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
        if (value === 100) press('End')
        else { press('Home'); if(value===50) for(let n=0;n<10;n++) press('ArrowRight') }
      })
      actions.append(button)
      return button
    })
    help.after(actions)
    const refreshSplit = () => {
      help.hidden = actions.hidden = stage.hidden
      if (captions) captions.hidden = stage.hidden
      buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.split===stage.getAttribute('aria-valuenow'))))
    }
    new MutationObserver(refreshSplit).observe(stage,{attributes:true,attributeFilter:['aria-valuenow','hidden']})
    refreshSplit()

    // Preserve navigation destinations, keep them short enough for touch.
    const nav = main.querySelector('.cv-ux-vehicle-actions,.cv14-vehicle-nav')
    if (nav) for (const anchor of nav.querySelectorAll('a')) {
      const labels = {'#timeline':'世代を選ぶ','#detail':'型式・年式','#compare':'外観比較','#cv-ux-vehicle-guides':'購入ガイド'}
      if (labels[anchor.getAttribute('href')]) anchor.textContent=labels[anchor.getAttribute('href')]
    }
    // A rendering frame is sufficient to reveal the selected filmstrip card.
    requestAnimationFrame(reveal)
    return true
  }
  function start() {
    if (init()) return
    // Deferred module order may differ from this file. Wait for the existing
    // engine's own nodes rather than risking a race or replacing fallbacks.
    const watcher = new MutationObserver(() => { if (init()) watcher.disconnect() })
    watcher.observe(document.querySelector('#car-page') || document.body,{subtree:true,childList:true,attributes:true})
    window.setTimeout(()=>watcher.disconnect(),10000)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true})
  else start()
})()
