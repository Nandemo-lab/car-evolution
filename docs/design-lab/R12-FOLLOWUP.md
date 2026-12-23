# R12 follow-up design-lab R12.8 — isolated only

This is the follow-up prototype to R12.3 independent scoring. Do not merge or deploy. The source code below is an overlay against verified R11 build, not the main application source.

## Changes
- R12.4 corrects mobile hero clipping by removing forced max height. Two vehicles × four widths verified.
- R12.7 adds actual progressive 3-stage selection → visual comparison → ownership calculation and an all-items fallback. Existing calculator, eligibility and selection state are reused; the candidate5/6 failed regression tests remain recorded, and candidate7 fixes them.
- R12.8 reorders first visual and related links in historical comparison articles, corrects title margins. Not independently scored.
- Main/r11 vehicle conflict resolution trial imports all 6 modules and preserves top-level data keys and all external source URLs; not full semantic or source-build verification. 16 operational conflicts still unresolved.

## Exact source and checksums

### candidate.css
SHA256: `0aebdcbeef485557049707c93470dd0123603af562a586333cba19c71dbbeac1`
```css
/* CarVista R12 — design-lab only. Existing media, state and data remain authoritative. */
body[data-cv-r12] {
  --r12-bg:#0d1827; --r12-surface:#14253b; --r12-panel:#1b2d42;
  --r12-ink:#f1f5fb; --r12-muted:#b8c6d5; --r12-accent:#d9ff52;
  --r12-edge:#36495e; --r12-content:1180px; --r12-gutter:clamp(16px,4vw,56px);
  --r12-space:clamp(28px,5vw,72px);
  background:var(--r12-bg); color:var(--r12-ink); margin:0;
}
body[data-cv-r12] .r12-sitebar {
  position:relative; z-index:30; display:flex; gap:24px; justify-content:space-between; align-items:center;
  padding:14px var(--r12-gutter); border-bottom:1px solid var(--r12-edge); background:var(--r12-bg);
  color:var(--r12-ink); max-width:none; width:100%; box-sizing:border-box;
}
.r12-sitebar a {color:inherit;text-decoration:none}
.r12-sitebar .r12-brand {font-size:clamp(22px,2.5vw,32px);font-weight:800;letter-spacing:-.055em;line-height:1}
.r12-sitebar .r12-brand::after {content:""; display:inline-block; width:7px;height:7px;margin-left:5px;background:var(--r12-accent);border-radius:50%}
.r12-sitebar nav {display:flex;gap:clamp(12px,3vw,32px);font-size:14px;font-weight:700;align-items:center}
.r12-sitebar nav a {padding:10px 0;white-space:nowrap}
.r12-sitebar nav a[aria-current=page] {color:var(--r12-accent);border-bottom:2px solid var(--r12-accent)}
body[data-cv-r12] .mobile-site-header {display:none!important}
body[data-cv-r12] main {max-width:var(--r12-content);margin-inline:auto;box-sizing:border-box}
body[data-cv-r12] main[data-cv-ux=directory], body[data-cv-r12] main#car-page {max-width:none}
body[data-cv-r12] main :is(h1,h2,h3) {text-wrap:balance;letter-spacing:-.025em}
body[data-cv-r12] main :is(p,li,dd,td,th) {line-height:1.72}
body[data-cv-r12] :is(a,button,input,select,summary):focus-visible {outline:3px solid var(--r12-accent);outline-offset:3px}
body[data-cv-r12] main .guide-nav {margin-block:0 12px; padding-block:10px; min-height:0; border:0; background:transparent}
body[data-cv-r12] main .guide-hero, body[data-cv-r12] main .comparison-hero {padding:clamp(20px,4vw,48px) 0 24px;margin:0 0 16px;border-bottom:1px solid var(--r12-edge);background:none;box-shadow:none}
body[data-cv-r12] main :is(.guide-hero,.comparison-hero) h1 {font-size:clamp(28px,4vw,52px);line-height:1.22;max-width:24ch;margin:0 0 14px}
body[data-cv-r12] main .guide-hero p {max-width:70ch;color:var(--r12-muted);font-size:clamp(15px,1.5vw,18px)}
body[data-cv-r12] main .comparison-eyebrow {letter-spacing:.04em; font-size:12px}
body[data-cv-r12] main :is(.guide-answer,.lc-answer,.facelift-answer) {border:0;border-left:4px solid var(--r12-accent);border-radius:0;background:var(--r12-surface);padding:clamp(16px,3vw,28px);margin:0 0 24px;box-shadow:none}
body[data-cv-r12] main :is(.guide-answer,.lc-answer,.facelift-answer) strong {font-size:clamp(18px,2.4vw,27px);line-height:1.45}
body[data-cv-r12] .r12-section-label {display:flex;gap:16px;align-items:center;margin:0 0 12px;font-size:14px; font-weight:750;color:var(--r12-muted)}
.r12-section-label::after {content:"";height:1px;flex:1;background:var(--r12-edge)}
/* Home: existing hero, discovery and interactive history become one editorial route. */
body[data-cv-r12] #home .home-hero {max-width:none;margin:0;min-height:clamp(360px,48vw,620px);overflow:hidden;position:relative;background:var(--r12-bg)}
body[data-cv-r12] #home .home-hero-inner {max-width:var(--r12-content);box-sizing:border-box;padding:clamp(22px,5vw,72px) var(--r12-gutter);text-align:left}
body[data-cv-r12] #home .home-hero h1 {font-size:clamp(36px,5vw,78px);line-height:1.1;max-width:16ch}
body[data-cv-r12] #home .home-hero-inner p {font-size:clamp(15px,1.5vw,20px);max-width:32ch}
body[data-cv-r12] #home .cv-home-actions {display:flex;max-width:var(--r12-content);justify-content:flex-start;gap:12px;padding:16px var(--r12-gutter) 28px;margin:auto}
body[data-cv-r12] #home .cv-home-actions a {min-height:48px; border-radius:4px; box-shadow:none}
body[data-cv-r12] #home .home-dark-content {max-width:var(--r12-content);margin:auto;padding:0 var(--r12-gutter) var(--r12-space);box-sizing:border-box}
body[data-cv-r12] #home .home-discovery {margin:0 0 clamp(26px,5vw,66px);box-shadow:none; border-radius:4px;background:var(--r12-surface)}
body[data-cv-r12] #home #home-evolution {border-top:1px solid var(--r12-edge);padding-top:clamp(24px,4vw,48px)}
body[data-cv-r12] #home #all-cars,body[data-cv-r12] #home .comparison-links {max-width:var(--r12-content);margin:auto;padding-inline:var(--r12-gutter);box-sizing:border-box}
body[data-cv-r12] #home .cv-home-image-note {margin:8px auto 0;max-width:var(--r12-content);padding-inline:var(--r12-gutter);font-size:12px;text-align:right}
body[data-cv-r12=workbench] #home .home-hero {min-height:clamp(290px,36vw,440px)}
body[data-cv-r12=workbench] #home .home-hero h1 {font-size:clamp(32px,4vw,58px)}
/* Car pages: model selection and actual model detail share one spatial exhibit. */
body[data-cv-r12] #car-page>.hero {min-height:clamp(300px,37vw,505px);max-height:560px}
body[data-cv-r12] #car-page>.hero .hero-copy h1 {font-size:clamp(42px,7vw,100px);line-height:1}
body[data-cv-r12] #car-page>.hero .hero-copy {padding-inline:var(--r12-gutter)}
body[data-cv-r12] #car-page>.cv-ux-vehicle-actions {max-width:var(--r12-content);margin:0 auto;padding:14px var(--r12-gutter)}
body[data-cv-r12] #car-page .r12-exhibit {max-width:var(--r12-content);margin:24px auto var(--r12-space);padding:0 var(--r12-gutter);box-sizing:border-box}
body[data-cv-r12] .r12-exhibit #timeline,body[data-cv-r12] .r12-exhibit #detail {max-width:none;margin:0; min-width:0; padding:0; box-sizing:border-box; background:transparent}
body[data-cv-r12] .r12-exhibit #timeline {padding-bottom:16px;border-bottom:1px solid var(--r12-edge)}
body[data-cv-r12] .r12-exhibit #detail {padding-top:22px}
body[data-cv-r12] .r12-exhibit #detail .detail-visual {min-width:0;max-width:100%}
body[data-cv-r12] .r12-exhibit #detail .detail-image-wrap {background:radial-gradient(ellipse at 50% 48%,#253f58,#14253b 70%);border-radius:4px;overflow:hidden}
body[data-cv-r12] .r12-exhibit #detail .detail-info {padding-inline:0}
body[data-cv-r12] .r12-exhibit #detail .detail-image {object-fit:contain}
body[data-cv-r12=workbench] .r12-exhibit #timeline {background:var(--r12-surface);padding:16px;border:1px solid var(--r12-edge);border-radius:4px}
/* Guided instrument. Existing form fields and calculations are reused. */
.r12-steps {list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin:8px 0 24px;padding:0;border-bottom:1px solid var(--r12-edge)}
.r12-steps li {min-width:0}
.r12-steps a {display:flex;align-items:center;gap:10px;min-height:58px;padding:10px 12px;color:var(--r12-muted);text-decoration:none;border-bottom:3px solid transparent;box-sizing:border-box;line-height:1.3;font-weight:700;font-size:clamp(13px,1.4vw,17px)}
.r12-steps a span {display:grid;place-items:center;flex:none;width:26px;height:26px;border:1px solid var(--r12-edge);border-radius:50%;font-size:14px}
.r12-steps a[aria-current=step] {color:var(--r12-ink);border-color:var(--r12-accent);background:var(--r12-surface)}
.r12-steps a[aria-current=step] span {background:var(--r12-accent);color:var(--r12-bg);border-color:var(--r12-accent)}
body[data-cv-r12] .r12-workspace :is(#custom-compare-result,#verified-vehicle-finder,.cv-compare-select) {scroll-margin-top:16px}
body[data-cv-r12] .r12-workspace #buyer-planning {scroll-margin-top:16px}
body[data-cv-r12] .r12-next {display:flex;gap:12px;flex-wrap:wrap;margin:20px 0}
body[data-cv-r12] .r12-next a {min-height:44px;display:inline-flex;align-items:center;padding:9px 16px;border-radius:4px;border:1px solid var(--r12-accent);color:var(--r12-accent);text-decoration:none;font-weight:700;box-sizing:border-box}
body[data-cv-r12] .r12-workspace .cv-ux-modes {margin-top:12px}
body[data-cv-r12] .r12-workspace #custom-compare-result {border-top:1px solid var(--r12-edge);padding-top:22px}
body[data-cv-r12] .r12-workspace #verified-vehicle-finder {border-top:1px solid var(--r12-edge);padding-top:22px}
body[data-cv-r12] .r12-workspace #buyer-planning {border-left:3px solid var(--r12-accent);padding-left:clamp(10px,2vw,22px)}
/* Editorial pages: answer, visual, then user-selected chapters. */
body[data-cv-r12] .r12-article .cv-chapter-index {border:0;border-top:1px solid var(--r12-edge);border-bottom:1px solid var(--r12-edge);border-radius:0;background:transparent;padding:16px 0;box-shadow:none}
body[data-cv-r12] .r12-article .guide-visual {margin-top:20px}
body[data-cv-r12] .r12-article :is(section,article) {scroll-margin-top:20px}
@media(min-width:900px) {
 body[data-cv-r12=atlas] .r12-exhibit {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr);gap:24px;align-items:start}
 body[data-cv-r12=atlas] .r12-exhibit .r12-section-label {grid-column:1/-1;margin:0}
 body[data-cv-r12=atlas] .r12-exhibit #timeline {border-bottom:0;padding:0 16px 0 0;border-right:1px solid var(--r12-edge)}
 body[data-cv-r12=atlas] .r12-exhibit #timeline .timeline-options {display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
 body[data-cv-r12=atlas] .r12-exhibit #timeline .timeline-item {width:100%;max-width:none}
 body[data-cv-r12=atlas] .r12-exhibit #detail {padding:0}
 body[data-cv-r12=atlas] .r12-exhibit #detail .detail-visual {width:100%;min-width:0}
}
@media(max-width:600px) {
 body[data-cv-r12] .r12-sitebar {gap:8px;padding:10px 14px;flex-wrap:wrap}
 body[data-cv-r12] .r12-sitebar nav {gap:15px;font-size:12px}
 body[data-cv-r12] .r12-sitebar nav a {display:inline-flex;align-items:center;min-height:44px;padding:0}
 body[data-cv-r12] #home .home-hero {min-height:320px}
 body[data-cv-r12] #home .home-hero-inner {padding:20px 16px}
 body[data-cv-r12] #home .cv-home-actions {padding:12px 16px 22px}
 body[data-cv-r12] #home .home-dark-content {padding-inline:16px}
 body[data-cv-r12] #car-page>.hero {min-height:260px;max-height:380px}
 body[data-cv-r12] .r12-exhibit #timeline {padding-bottom:12px}
 body[data-cv-r12] .r12-exhibit #detail {padding-top:14px}
 .r12-steps a {display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:10px 6px;min-height:72px;font-size:12px;line-height:1.25}
 .r12-steps a span {width:22px;height:22px;font-size:12px}
}
@media(prefers-reduced-motion:reduce){body[data-cv-r12] *{scroll-behavior:auto!important}}
/* Final competitive candidate: editorial home + full-width comparison rail. */
body[data-cv-r12=candidate] #home .home-topbar[hidden] {display:none!important}
body[data-cv-r12=candidate] .r12-home-bar {position:relative}
body[data-cv-r12=candidate] .r12-home-bar .home-menu-toggle {margin:0;position:static;flex:none;width:44px;height:44px;display:grid;align-content:center;justify-content:center;gap:5px}
body[data-cv-r12=candidate] .r12-home-bar #home-menu {position:absolute;top:100%;right:var(--r12-gutter);width:min(280px,calc(100vw - 32px));z-index:40}
body[data-cv-r12=candidate] .r12-home-bar #home-menu:not([hidden]) {display:grid}
body[data-cv-r12=candidate] #home .home-hero-inner {padding-top:clamp(30px,5vw,72px)}
body[data-cv-r12=candidate] #home .home-hero .home-hero-desc {max-width:36ch}
body[data-cv-r12=candidate] #car-page>.hero .hero-copy>.eyebrow {display:none}
body[data-cv-r12=candidate] #car-page>.hero {min-height:clamp(280px,31vw,425px);max-height:445px}
body[data-cv-r12=candidate] .r12-exhibit #detail .detail-image-wrap {background:#203449}
body[data-cv-r12=candidate] .r12-exhibit #timeline {padding:0 0 16px;border:0;border-bottom:1px solid var(--r12-edge)}
body[data-cv-r12=candidate] .r12-exhibit #detail {padding-top:24px}
body[data-cv-r12=candidate] .guide-nav>a:first-child,body[data-cv-r12=candidate] .comparison-home {display:none}
body[data-cv-r12=candidate] .guide-nav {justify-content:flex-start;gap:20px}
body[data-cv-r12=candidate] .r12-steps {margin-top:0}
@media(max-width:600px){
 body[data-cv-r12=candidate] .r12-sitebar {flex-wrap:nowrap;gap:9px;padding:8px 12px}
 body[data-cv-r12=candidate] .r12-home-bar nav:not(#home-menu) {gap:8px;font-size:11px}
 body[data-cv-r12=candidate] .r12-home-bar .r12-brand {font-size:21px}
 body[data-cv-r12=candidate] .r12-home-bar .home-menu-toggle {width:40px;height:44px}
 body[data-cv-r12=candidate] #home .home-hero-inner {padding-top:20px}
 body[data-cv-r12=candidate] #car-page>.hero {min-height:260px;max-height:350px}
}
/* Native hidden wins over the global nav rule; open drawer is independently bounded. */
body[data-cv-r12=candidate] .r12-sitebar #home-menu[hidden] {display:none!important}
body[data-cv-r12=candidate] .r12-sitebar #home-menu:not([hidden]) {display:grid;gap:0;max-width:calc(100vw - 32px);box-sizing:border-box;background:var(--r12-surface);padding:8px 16px;border:1px solid var(--r12-edge)}
body[data-cv-r12=candidate] .r12-sitebar #home-menu a {white-space:normal;min-height:44px}
/* Align DOM with the existing outside-click and keyboard menu handlers. */
body[data-cv-r12=candidate] .r12-sitebar.r12-home-bar.home-topbar {display:flex;position:relative;grid-area:auto;inset:auto;max-width:none;margin:0;width:100%;padding:14px var(--r12-gutter);background:var(--r12-bg);align-items:center;justify-content:space-between;gap:16px}
body[data-cv-r12=candidate] .r12-home-bar .home-menu-toggle {display:flex;width:44px;height:44px;flex:0 0 44px;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:1px solid var(--r12-edge);border-radius:4px;background:var(--r12-surface)}
body[data-cv-r12=candidate] .r12-home-bar .home-menu-toggle span {display:block;width:22px;height:2px;flex:0 0 2px;background:var(--r12-ink)}
body[data-cv-r12=candidate] #home .home-hero {height:auto;min-height:0;max-width:var(--r12-content);margin:auto;padding:32px var(--r12-gutter) 12px;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);grid-template-rows:auto;gap:24px;align-items:center}
body[data-cv-r12=candidate] #home .home-hero picture {grid-column:2;grid-row:1;aspect-ratio:16/9;height:auto;width:100%;max-width:100%}
body[data-cv-r12=candidate] #home .home-hero picture img {object-fit:contain}
body[data-cv-r12=candidate] #home .home-hero-copy {grid-column:1;grid-row:1;padding:0}
body[data-cv-r12=candidate] #home .home-hero h1 {font-size:clamp(36px,4.6vw,64px);max-width:none}
body[data-cv-r12=candidate] #home .home-hero .home-hero-desc {max-width:none}
@media(max-width:600px){
 body[data-cv-r12=candidate] .r12-sitebar.r12-home-bar.home-topbar {padding:8px 12px;gap:7px}
 body[data-cv-r12=candidate] #home .home-hero {padding:20px 16px 0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;gap:14px}
 body[data-cv-r12=candidate] #home .home-hero picture {grid-column:1;grid-row:2}
 body[data-cv-r12=candidate] #home .home-hero-copy {grid-column:1;grid-row:1}
 body[data-cv-r12=candidate] #home .home-hero h1 {font-size:36px}
}
/* R12.4: independent review found clipped mobile model name/tagline. Allow intrinsic content height. */
@media(max-width:600px){
 body[data-cv-r12=candidate] #car-page>.hero {height:auto;max-height:none;min-height:0}
 body[data-cv-r12=candidate] #car-page>.hero .hero-copy {flex:0 0 auto;min-height:0;box-sizing:border-box}
}
/* Candidate5 experiment: explicit three-stage progressive view (not a new calculator). */
.r12-journey-status {margin:0 0 10px;color:var(--r12-muted);font-size:14px}
.r12-journey-toggle {min-height:44px;margin:0 0 18px;padding:8px 14px;background:transparent;color:var(--r12-ink);border:1px solid var(--r12-edge);border-radius:4px;cursor:pointer}
body[data-cv-r12] .r12-workspace[data-r12-journey="1"] #custom-compare-result,
body[data-cv-r12] .r12-workspace[data-r12-journey="1"] #custom-compare-result+.r12-next,
body[data-cv-r12] .r12-workspace[data-r12-journey="1"] #buyer-planning,
body[data-cv-r12] .r12-workspace[data-r12-journey="1"][data-r12-path="visual"] #verified-vehicle-finder,
body[data-cv-r12] .r12-workspace[data-r12-journey="1"][data-r12-path="purchase"] .cv-compare-select,
body[data-cv-r12] .r12-workspace[data-r12-journey="1"][data-r12-path="purchase"] .cv-compare-select>.r12-next,
body[data-cv-r12] .r12-workspace[data-r12-journey="2"] .cv-compare-select,
body[data-cv-r12] .r12-workspace[data-r12-journey="2"] #verified-vehicle-finder,
body[data-cv-r12] .r12-workspace[data-r12-journey="3"] .cv-compare-select,
body[data-cv-r12] .r12-workspace[data-r12-journey="3"] #custom-compare-result,
body[data-cv-r12] .r12-workspace[data-r12-journey="3"] #custom-compare-result+.r12-next,
body[data-cv-r12] .r12-workspace[data-r12-journey="3"] #verified-vehicle-finder>details:not(#buyer-planning)
{display:none!important}
/* Candidate8: show the first comparison image sooner, keep all original links. */
body[data-cv-r12=candidate] .r12-article[data-cv-ux=comparison] .comparison-hero {padding:18px var(--r12-gutter) 16px;margin-bottom:12px}
body[data-cv-r12=candidate] .r12-article[data-cv-ux=comparison] .comparison-hero h1 {margin:0;font-size:clamp(28px,3.4vw,48px);line-height:1.24}
body[data-cv-r12=candidate] .r12-article[data-cv-ux=comparison] :is(.lc-answer,.facelift-answer) {margin-inline:var(--r12-gutter);gap:8px;padding:clamp(14px,2vw,22px)}
body[data-cv-r12=candidate] .r12-article .r12-related-after-visual {margin:0 var(--r12-gutter) 24px;padding:12px 0;border-bottom:1px solid var(--r12-edge)}
body[data-cv-r12=candidate] .r12-article .r12-related-after-visual a {min-height:44px;display:inline-flex;align-items:center}
@media(max-width:600px){
 body[data-cv-r12=candidate] .r12-article[data-cv-ux=comparison] .comparison-hero {padding:14px 18px 12px}
 body[data-cv-r12=candidate] .r12-article[data-cv-ux=comparison] .comparison-hero h1 {font-size:28px}
 body[data-cv-r12=candidate] .r12-article[data-cv-ux=comparison] :is(.lc-answer,.facelift-answer) {margin-inline:18px;margin-bottom:16px}
}

```

### candidate.js
SHA256: `9d3717a4a2bd313f7394c9972c8a649e8fe6b1c2f7723e9fb5480be434864d59`
```javascript
(() => {
  'use strict';
  const $ = (s,p=document)=>p.querySelector(s);
  const create=(tag,cls,html='')=>{const x=document.createElement(tag);x.className=cls;x.innerHTML=html;return x};
  const ready=()=>{
    const main=$('main');if(!main||main.dataset.r12Ready)return;main.dataset.r12Ready='1';
    const path=location.pathname,home=main.id==='home',car=main.id==='car-page',hub=path.endsWith('/choose-two-vehicles.html');
    const bar=create('header','r12-sitebar','<a class="r12-brand" href="/" aria-label="CarVista ホーム">CarVista</a><nav aria-label="サイトナビゲーション"><a href="/#all-cars">車種を探す</a><a href="/#home-evolution">進化を見る</a><a href="/choose-two-vehicles.html">購入比較</a></nav>');
    document.body.prepend(bar);
    if(hub)bar.querySelector('a[href="/choose-two-vehicles.html"]').setAttribute('aria-current','page');
    if(home){
      // Keep the original menu's event handlers and anchor destinations, but use one brand/header.
      const top=$('.home-topbar',main),toggle=$('#home-menu-toggle'),menu=$('#home-menu');
      if(top&&toggle&&menu){bar.append(toggle,menu);top.hidden=true;bar.classList.add('r12-home-bar','home-topbar')}
      const wrap=$('.home-dark-content',main),evolution=$('#home-evolution',main),years=$('#year-finder',main);
      if(wrap&&evolution&&years)wrap.insertBefore(evolution,years);
      const hero=$('.home-hero',main);
      if(hero)hero.setAttribute('aria-label','CarVista クルマの進化');
    } else if(car){
      const tryMount=()=>{
        const timeline=$('#timeline',main),detail=$('#detail',main);
        if(!timeline||!detail||!$('.timeline-options',timeline))return false;
        if($('.r12-exhibit',main))return true;
        const exhibit=create('section','r12-exhibit');exhibit.setAttribute('aria-label','世代と外観の比較');
        timeline.before(exhibit);exhibit.append(timeline,detail);return true;
      };
      if(!tryMount()){const watch=new MutationObserver(()=>{if(tryMount())watch.disconnect()});watch.observe(main,{childList:true,subtree:true});setTimeout(()=>watch.disconnect(),10000)}
    } else if(hub){
      main.classList.add('r12-workspace');
      const modes=$('.cv-ux-modes',main);
      if(modes)modes.setAttribute('aria-label','外観を比較するか、購入候補を絞るか');
      const hero=$('.guide-hero',main);
      const steps=create('ol','r12-steps','<li><a href="#verified-vehicle-finder" data-r12-step="1"><span aria-hidden="true">1</span>車両を選ぶ</a></li><li><a href="#custom-compare-result" data-r12-step="2"><span aria-hidden="true">2</span>違いを見る</a></li><li><a href="#buyer-planning" data-r12-step="3"><span aria-hidden="true">3</span>費用を試算</a></li>');
      steps.setAttribute('aria-label','購入検討の手順');hero?.after(steps);
      const state=n=>steps.querySelectorAll('a').forEach(a=>a.dataset.r12Step===String(n)?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
      function hashState(){const h=location.hash;state(h==='#buyer-planning'?3:h==='#custom-compare-result'?2:1)}
      hashState();window.addEventListener('hashchange',hashState);
      main.addEventListener('submit',e=>{if(e.target.id==='custom-compare')state(2);else if(e.target.closest('#buyer-planning'))state(3)});
      const editor=$('#cv-compare-editor',main);
      if(editor&&editor.tagName==='DETAILS'){
        const go=create('div','r12-next','<a href="#verified-vehicle-finder">購入条件から候補を絞る</a>');
        editor.after(go);
        go.addEventListener('click',()=>{const f=$('#verified-vehicle-finder details.comparison-notebook',main);if(f)f.open=true;state(1)});
      }
      steps.addEventListener('click',e=>{
        const a=e.target.closest('a');if(!a)return;state(a.dataset.r12Step);
        const target=$(a.getAttribute('href'));if(target?.tagName==='DETAILS')target.open=true;
        if(a.dataset.r12Step==='1'){const finder=target?.querySelector('details.comparison-notebook');if(finder)finder.open=true;}
        for(let p=target?.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
      });
      const result=$('#custom-compare-result',main);
      if(result){
        const next=create('div','r12-next','<a href="#verified-vehicle-finder">購入候補を確認する</a><a href="#buyer-planning">費用を試算する</a>');
        result.after(next);
        next.addEventListener('click', e=>{let target=e.target.closest('a');if(!target)return;const t=$(target.getAttribute('href'));if(t?.tagName==='DETAILS')t.open=true;for(let p=t?.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;state(target.hash==='#buyer-planning'?3:1)});
      }
      // Explicit progressive journey, with original controls/handlers intact.
      const journeyToggle=create('button','r12-journey-toggle','全項目を表示');
      journeyToggle.type='button';journeyToggle.setAttribute('aria-pressed','false');
      const journeyStatus=create('p','r12-journey-status');journeyStatus.setAttribute('role','status');
      steps.after(journeyStatus,journeyToggle);
      const selection=$('.cv-compare-select',main);
      const purchase=$('#verified-vehicle-finder',main);
      const cost=$('#buyer-planning',main);
      const resultActions=result?.nextElementSibling;
      let all=false,active=1,activePath='visual';
      const setJourney=(n,route=activePath)=>{
        active=n;activePath=route;main.dataset.r12Journey=all?'all':String(n);main.dataset.r12Path=route;state(n);
        journeyStatus.textContent=n===1?(route==='purchase'?'車名で絞り、購入候補を2台以上選んでください。':'比較したい世代・仕様を左右に選んでください。'):n===2?'2台の外観・寸法・仕様を確認し、必要なら費用の試算へ進みます。':'保有費の対象となる購入候補と試算条件を確認してください。';
      };
      const reveal=(el,scroll=true)=>{if(!el)return;for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;if(scroll)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))};
      function followHash(){
        const hash=location.hash;
        if(hash==='#buyer-planning'){setJourney(3,'purchase');reveal(cost)}
        else if(hash==='#verified-vehicle-finder'){setJourney(1,'purchase');reveal(purchase,false)}
        else if(hash==='#custom-compare'||hash==='#cv-compare-editor'){setJourney(1,'visual');reveal(editor,false)}
        else if(hash==='#custom-compare-result'||hash==='#cv-annual-fuel'){setJourney(2,activePath)}
        else if(!hash){if(location.search&&result?.querySelector('.cv-ux-quick-diff'))setJourney(2,activePath);else setJourney(1,activePath)}
      }
      window.addEventListener('hashchange',followHash);followHash();
      journeyToggle.addEventListener('click',()=>{all=!all;journeyToggle.textContent=all?'段階表示に戻す':'全項目を表示';journeyToggle.setAttribute('aria-pressed',String(all));setJourney(active,activePath)});
      // Run before the original anchor handler, preserving the existing native form submit.
      steps.addEventListener('click',e=>{
        const a=e.target.closest('a[data-r12-step]');if(!a||all)return;
        e.preventDefault();e.stopImmediatePropagation();const n=Number(a.dataset.r12Step);
        if(n===1){setJourney(1,activePath);const target=activePath==='purchase'?purchase:editor;reveal(target);return}
        if(n===2){
          const shortlist=$('button[data-compare-shortlist]',main),form=$('#custom-compare',main);
          if(activePath==='purchase'&&shortlist&&!shortlist.disabled){setJourney(2,'purchase');shortlist.click();reveal(result);return}
          if(activePath==='visual'&&form){setJourney(2,'visual');form.requestSubmit();reveal(result);return}
          setJourney(1,'purchase');journeyStatus.textContent='比較できる購入候補を2台以上選んでください。';reveal(purchase);return;
        }
        if(n===3){setJourney(3,'purchase');reveal(cost);return}
      },true);
      main.addEventListener('click',e=>{
        const a=e.target.closest('a[href^="#"]');
        if(a?.hasAttribute('data-r12-step')&&!all)return;
        if(a){
          const h=a.getAttribute('href');
          if(h==='#buyer-planning')setJourney(3,'purchase');
          else if(h==='#verified-vehicle-finder')setJourney(1,'purchase');
          else if(h==='#custom-compare'||h==='#cv-compare-editor')setJourney(1,'visual');
          else if(h==='#custom-compare-result'||h==='#cv-annual-fuel')setJourney(2,activePath);
        }
        if(e.target.closest('[data-compare-shortlist]'))setJourney(2,'purchase');
        if(e.target.closest('[data-verified-side],[data-list-side]'))setJourney(1,'visual');
      },true);
      function showActualResult(){
        if(!result?.querySelector('.cv-ux-quick-diff'))return;
        setJourney(2,activePath);
        result.querySelectorAll('img[loading="lazy"]').forEach(img=>img.loading='eager');
        requestAnimationFrame(()=>result.scrollIntoView({block:'start'}));
      }
      main.addEventListener('click',e=>{if(e.target.closest('#swap-comparison'))showActualResult()});
      main.addEventListener('submit',e=>{
        if(e.target.id==='custom-compare'){showActualResult()}
        else if(e.target.closest('#buyer-planning'))setJourney(3,'purchase');
      });
    } else {
      main.classList.add('r12-article');
      const answer=$('.guide-answer,.lc-answer,.facelift-answer',main),figure=$('.guide-visual',main);
      if(answer&&figure&&figure.nextElementSibling===answer)answer.after(figure);
      // Keep the evidence image adjacent to the answer, move related-reading links
      // after the first comparison rather than before it.
      if(main.dataset.cvUx==='comparison'){
        const visual=$('.lc-visual-first,.facelift-compare',main);
        const related=answer?.querySelector('.comparison-next-links');
        if(related&&visual){visual.after(related);related.classList.add('r12-related-after-visual')}
        const label=answer?.querySelector('.comparison-eyebrow');
        if(label?.textContent.trim()==='FAST ANSWER')label.textContent='結論';
      }
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

```

### build-candidate8.py
SHA256: `ac30b8916acec4bab086f01ca3c2f0b939fd03b5e5e4e447435318bf12b7aeb6`
```python
from pathlib import Path
import shutil,os,re,sys
base=Path('r11/visual-preview')
paths=['index.html','cars/voxy.html','cars/n-box.html','voxy-60-vs-70.html','voxy-80-zenki-kouki.html','choose-two-vehicles.html','voxy-80-used-check.html','car-loan-three-five-ten-year-ownership.html','second-car-household-first-year-overlapping-cost.html']
for variant in ['candidate']:
 target=Path('r12/preview-candidate8')
 if not target.exists():shutil.copytree(base,target,copy_function=os.link)
 for name in paths:
  src=base/name;dst=target/name;s=src.read_text()
  s,n=re.subn(r'<body(?=[\s>])',f'<body data-cv-r12="{variant}"',s,count=1,flags=re.I);assert n
  s=s.replace('</head>','<link rel="stylesheet" href="/cv-r12-design.css"></head>',1)
  s=s.replace('</body>','<script defer src="/cv-r12-design.js"></script></body>',1)
  tmp=dst.with_suffix('.r12temp');tmp.write_text(s);os.replace(tmp,dst)
 for f in ('design.css','design.js'):
  dest=target/('cv-r12-'+f);shutil.copyfile(Path('r12')/f.replace('design','candidate'),dest)
 print(variant,len(paths))

```
