import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'
import { phase19ParkingSeatPages } from '../src/data/phase19-parking-seat-guides.js'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { familyFourWheelGuides } from '../src/data/phase-new-family-4wd-guides.js'
import { phaseGUsedGradeGuides } from '../src/data/phaseg-used-grade-guides.js'
import { phase134SubaruLegacy2006Guides } from '../src/data/phase134-subaru-legacy-2006-guides.js'
import { phase135SubaruLegacy2005Guides } from '../src/data/phase135-subaru-legacy-2005-guides.js'
import { phase140SubaruLegacy2005SpecialGuides } from '../src/data/phase140-subaru-legacy-2005-special-guides.js'
import { phaseRSubaruPurchaseGuides } from '../src/data/phase-r-subaru-purchase-guides.js'
import { phaseSToyotaFamilyBuyers } from '../src/data/phase-s-toyota-family-buyers.js'
import { phaseUCrossBrandBuyers } from '../src/data/phase-u-cross-brand-buyers.js'
import { phaseVSpacia2015Buyers } from '../src/data/phase-v-spacia-2015-buyers.js'
import { phaseUSpaciaModelCodeBuyers } from '../src/data/phase-u-spacia-model-code-buyers.js'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { phase29Pages } from './phase29-page-source.mjs'
import { phase30Pages } from './phase30-page-source.mjs'
import { qualifiesImageFreeCalculator } from './quality-calculator-no-image.mjs'
import { findNearestPages } from './content-similarity.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const walk = async (dir, prefix = '') => {
  const names = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) names.push(...await walk(join(dir, entry.name), relative))
    else if (entry.name.endsWith('.html')) names.push(relative)
  }
  return names
}
const names = await walk(dist)
const trust = new Set(['about.html', 'contact.html', 'editorial-policy.html', 'privacy.html'])
// These guides concern records and written contract terms rather than vehicle
// appearance. A decorative car image would not support the decision, so the
// fallback is accepted only when every reviewed public source and a concrete
// decision table remain in the built HTML.
const publicRecordGuides = new Map([
  ['/used-car-repair-history-display-check.html', ['https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html', 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hinshitsu.html', 'https://toyota.jp/ucar/about/certificate/', 'https://www.kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf']],
  ['/used-car-recall-status-before-purchase.html', ['https://renrakuda.mlit.go.jp/renrakuda/recall-search.html', 'https://renrakuda.mlit.go.jp/renrakuda/recallinfo-000.html', 'https://renrakuda.mlit.go.jp/renrakuda/report.html']],
  ['/used-car-contract-cancellation-timing.html', ['https://www.faq.kokusen.go.jp/category/show/130?site_domain=default', 'https://www.kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf', 'https://www.kokusen.go.jp/soudan_topics/data/ucar.html']],
  ['/used-car-recycling-fee-estimate-check.html', ['https://www.jars.gr.jp/', 'https://www.jars.gr.jp/gus/exju0010.html', 'https://www.kokusen.go.jp/wko/pdf/wko-202403_03.pdf']],
  ['/used-car-mileage-meter-replacement-check.html', ['https://www.aftc.or.jp/contents/mc/kiyaku/chuuko/hanbai.html', 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hinshitsu.html', 'https://wwwtb.mlit.go.jp/tohoku/fs/pdf-file/fs-805.pdf#page=104']],
  ['/sale-loan-balance-purchase-cash.html', ['https://www.jpuc.or.jp/useful/article/loan/', 'https://www.jpuc.or.jp/useful/article/car-appraisal-guide-1/', 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html']],
  ['/first-year-car-cash-calendar.html', ['https://www.aftc.or.jp/contents/am/shiharai/index.html', 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html', 'https://www.mlit.go.jp/jidosha/jidosha/tenkenseibi/tenken/t1/t1-2/']],
])
// The 2023 Corolla Cross artwork failed a direct manufacturer-catalogue
// comparison. These four guides keep their sourced specifications and an
// explicit explanation while the mismatched file remains unpublished.
const withheldImageGuides = new Set([
  '/corolla-cross-2021-2023-safety.html',
  '/corolla-cross-2021-hybrid-s-ff-efour-family.html',
  '/corolla-cross-2021-s-hybrid-gas-fuel-cost.html',
  '/used-car-three-year-vs-ten-year-resale.html',
  '/noah-70-2007-vs-2010-face.html',
  '/noah-70-used-check.html',
  '/esquire-2014-vs-2017-face-premium.html',
  '/esquire-2014-xi-seven-eight-seats.html',
  '/harrier-80-hev-vs-phev-2022.html',
])
// Old model years have no exterior-matched illustration. Only these exact
// articles may use an explicit manufacturer photo link in place of art.
const officialPhotoFallbackGuides = new Set([
  // Two source-verified domestic SUBARU product decisions; no licensed illustration yet.
  // Each still requires the official photo link, >=2 sources and every existing content-quality floor.
  '/rex-2026-g-z-hybrid-4wd-choice.html',
  '/rex-raize-2026-hybrid-grade-price.html',
  '/ascent-2026-japan-touring-parking.html',
  ...phaseRSubaruPurchaseGuides.map(guide => `/${guide.slug}.html`),
  ...phaseSToyotaFamilyBuyers.map(guide => `/${guide.slug}.html`),
  ...phaseUCrossBrandBuyers.map(guide => `/${guide.slug}.html`),
  ...phaseVSpacia2015Buyers.map(guide => `/${guide.slug}.html`),
  ...phaseUSpaciaModelCodeBuyers.map(guide => `/${guide.slug}.html`),
  ...phase134SubaruLegacy2006Guides.map(guide => `/${guide.slug}.html`),
  ...phase135SubaruLegacy2005Guides.map(guide => `/${guide.slug}.html`),
  ...phase140SubaruLegacy2005SpecialGuides.map(guide => `/${guide.slug}.html`),
  '/legacy-bp-bl-2006-20i-vs-20gt-specb-used-cost.html',
  '/stepwgn-rp7-2022-spada-4wd-seven-eight-seat-option.html',
  '/stepwgn-2025-air-ex-seven-eight-seat-tailgate.html',
  '/stepwgn-2025-premium-vs-2026-spada-black-edition.html',
  '/stepwgn-2025-air-ex-vs-spada-30th-safety-seats.html',
  '/stepwgn-2015-wakuwaku-vs-2025-air-ex-power-gate-parking.html',
  '/nbox-jf5-2026-joy-black-style-na-vs-turbo-nav-camera.html',
  '/nbox-jf5-2026-slope-normal-vs-custom-wheelchair-door-budget.html',
  '/freed-2026-crosstar-slope-gas-vs-ehev-wheelchair-budget.html',
  '/freed-2026-crosstar-slope-vs-passenger-lift-wheelchair-space.html',
  '/stepwgn-2025-spada-slope-second-third-wheelchair-layout.html',
  '/nbox-jf5-slope-2025-vs-2026-wheelchair-equipment-price.html',
  '/freed-2025-crosstar-slope-gas-ehev-camera-option-timing.html',
  '/stepwgn-2025-spada-slope-vs-side-lift-transfer-parking.html',
  '/nbox-jf5-2026-slope-four-vs-three-wheelchair-family-seat-plan.html',
  '/nbox-vs-freed-2026-wheelchair-family-seats-garage-budget.html',
  '/freed-gt-2024-crosstar-five-4wd-gas-ehev.html',
  '/freed-gt-2024-air-ex-six-seven-seat-price.html',
  '/freed-gt-2024-air-ex-crosstar-4wd-width-seats.html',
  '/noah-70-2010-si-seven-eight-4wd-parking.html',
  '/noah-70-2010-g-vs-si-4wd-garage-width.html',
  '/noah-70-2010-x-l-selection-hid-4wd-used.html',
  '/rav4l-2004-three-five-door-wide-parking.html',
  '/noah-70-2010-si-gs-edge-height-tires.html',
  '/voxy-70-2010-z-zs-gs-edge-seats-hid-wheel.html',
  '/rav4j-first-1994-three-five-door-gear-seats-garage.html',
  '/aqua-2013-gs-2014-height-turning-fuel-unknown.html',
  '/harrier-2000-g-package-four-aero-ir-height-fuel.html',
  '/harrier-2000-v6-24-g-ff-four-premium-fuel-choice.html',
  '/vitz-rs-2000-three-door-13-15-mt-at-parking.html',
  '/vellfire-20-2008-24x-vs-24z-eight-garage.html',
  '/vellfire-20-2008-24x-lift-seven-vs-eight.html',
  '/vellfire-20-2008-24v-seven-eight-x-equipment.html',
  '/vellfire-20-2008-x-24-vs-35-gas-fuel.html',
  '/alphard-10-2002-ax-as-four-eight-garage.html',
  '/alphard-10-2002-as-ms-ff-eight-fuel-garage.html',
  '/alphard-10-2002-mx-ff-four-eight-drive-parking.html',
  '/alphard-10-2002-side-lift-ff-ax-mx-access.html',
  '/alphard-10-2005-mz-g-roof-safety-parking.html',
  '/alphard-10-2005-mx-l-side-lift-drive-access.html',
  '/alphard-10-2005-as-ms-seven-four-fuel-parking.html',
  '/alphard-10-2005-ax-vs-ax-l-roof-wheel-used.html',
  '/harrier-hybrid-2005-base-l-premiums-garage-weight.html',
  '/e-sky-super-one-2026-ev-parking-charge-choice.html',
  '/e-sky-2026-g-vs-x-acc-power-outlet.html',
  '/super-one-2026-vs-n-one-original-2025-ev-gas-garage.html',
  '/crv-rs-2026-ff-vs-4wd-winter-fuel.html',
  ...phase30Pages.map((page) => `/${page.slug}.html`),
  ...phase29Pages.map((page) => `/${page.slug}.html`),
  '/crosstrek-gu-2026-premium-shev-ex-navigation-audio.html',
  '/move-la850-2025-x-vs-g-parking-hold.html',
  '/spacia-mk94-2026-hybrid-x-safety-plus-66k.html',
  '/tanto-la650-2025-x-limited-dual-power-door.html',
  '/nbox-jf5-2026-joy-black-style-equipment.html',
  '/nbox-joy-2024-na-vs-turbo-ff-4wd.html',
  '/freed-gb-2022-crosstar-gas-hybrid-ff-4wd-six.html',
  '/crv-rm-2012-20g-24g-leather-package-used.html',
  '/crv-rd-2005-ild-sunroof-ff-4wd-headroom.html',
  '/nbox-jf1-2015-turbo-slide-rear-seat-used.html',
  '/nbox-jf1-2015-gl-na-slide-vs-custom-family.html',
  '/nbox-jf1-2011-navigation-package-height-custom-gl.html',
  '/nbox-jf1-2011-custom-g-vs-turbo-driving-cost.html',
  '/nbox-jf1-2013-turbo-l-vs-custom-turbo-a-parking.html',
  '/nbox-jf1-2013-g-vs-custom-g-safety-options.html',
  '/nbox-jf3-2017-custom-gl-vs-ex-front-seat-family.html',
  '/stepwgn-rk-2011-hdd-smart-style-used-navigation.html',
  '/stepwgn-rg-2007-g-l-hdd-navigation-seat-parking.html',
  '/stepwgn-rg-2007-spada-24sz-vs-24szi-cmbs-cvt.html',
  '/nbox-jf3-2019-sensing-camera-g-vs-custom-ex-turbo.html',
  '/nbox-jf3-2019-slope-g-vs-l-turbo-wheelchair-fit.html',
  '/nbox-jf3-2019-custom-slope-l-vs-standard-l-equipment.html',
  '/nbox-jf3-2019-gl-turbo-normal-vs-custom-wheel-cost.html',
  '/nbox-jf3-2019-ex-vs-ex-turbo-super-slide-cost.html',
  '/nbox-jf3-2019-custom-gl-vs-ex-front-seat-budget.html',
  '/nbox-jf3-2020-l-vs-l-turbo-right-door-parking.html',
  '/nbox-jf3-2020-l-normal-vs-custom-side-airbag.html',
  '/nbox-jf3-2020-l-vs-ex-front-seat-door-airbag.html',
  '/nbox-jf3-2020-l-turbo-vs-ex-turbo-front-seat.html',
  '/nbox-jf3-2020-g-slope-vs-l-slope-wheelchair-budget.html',
  '/nbox-jf3-2020-l-slope-vs-turbo-wheelchair-hill.html',
  '/nbox-jf3-2020-slope-l-normal-vs-custom-airbag-budget.html',
  '/nbox-jf4-custom-ex-2019-vs-2020-sensor-seat.html',
  '/nbox-jf3-2020-vs-2021-custom-slope-brake-hold-wheelchair.html',
  '/nbox-jf3-2020-vs-2021-ex-turbo-traffic-brake-hold.html',
  '/nbox-jf4-custom-l-2020-vs-2021-winter-parking-brake.html',
  '/hustler-mr92-2026-x-na-vs-turbo-ff-cost.html',
  '/roox-bb-2026-s-vs-x-comfort-pack-family.html',
  '/corollacross-2025-hybrid-g-vs-s-ff-wheel-budget.html',
  '/forester-sl-xbreak-shev-vs-ex-eyesightx.html',
  '/kicks-p16-2026-x-simple-vs-x-audio.html',
  '/kicks-p16-2026-xplus-vs-g-tire-fuel-ff-4wd.html',
  '/serena-c28-2026-x-xv-package-weight-seat-fuel.html',
  '/elgrand-e53-2026-g-vip-weight-height-garage.html',
  '/kicks-p16-2026-rock-creek-garage-approach-roof.html',
  '/serena-c27-2021-xv-aero-width-tire-parking.html',
  // The 2026 grade and accessory decisions have no individually matched art.
  '/hustler-mr92-2026-g-vs-x-safety-cabin.html',
  '/roox-bb-2026-x-vs-x-turbo-uphill.html',
  '/roox-bb-2026-rock-creek-turbo-price.html',
  '/vitz-130-2017-hybrid-f-vs-yaris-210-2020-hybrid-g-used.html',
  '/nbox-jf3-2017-g-ex-na-vs-turbo-ff-used.html',
  '/cx5-ke-2012-xd-ff-vs-4wd-snow-budget.html',
  '/cx5-ke-2012-20s-vs-xd-ff-diesel-used.html',
  '/corollacross-2025-hybrid-g-vs-z-ff-equipment-budget.html',
  '/noah-90-2026-hybrid-sx-vs-sg-seven-budget.html',
  '/cx5-kf-2018-20s-vs-25t-ff-gasoline.html',
  '/legacy-outback-bs-2017-limited-vs-2018-xbreak-roof.html',
  '/freed-gt-2026-air-ex-five-ff-4wd-garage.html',
  '/move-la150-2021-x-turbo-vs-custom-rs-turning-used.html',
  '/delica-d5-2025-vs-2026-width-side-step-parking.html',
  '/elgrand-e52-2018-vs-2020-250-highwaystar-garage.html',
  '/elgrand-e52-2020-seven-eight-urban-chrome-garage.html',
  '/roox-bb-2026-rock-creek-4wd-height-turning-garage.html',
  '/elgrand-e52-2020-250-vs-350-highway-fuel-seats.html',
  '/serena-c26-2015-highwaystar-s-edition-vs-20s-width-safety.html',
  '/serena-c27-2021-urban-chrome-epower-seven-vs-gas-eight.html',
  '/serena-c27-2020-epower-xv-highwaystar-v-width-propilot.html',
  '/elgrand-e52-2020-250-premium-vs-s-seven-seat-cost.html',
  '/elgrand-e52-2020-350-premium-vs-highway-seven-seat-garage.html',
  '/elgrand-e52-2018-250xg-vs-highwaystar-garage-cruise.html',
  '/elgrand-e52-2018-350-premium-urban-seven-eight-garage.html',
  '/elgrand-e52-2010-250xg-vs-highwaystar-turning-height.html',
  '/elgrand-e52-2010-highwaystar-seven-eight-ff-4wd.html',
  '/elgrand-e52-2011-urban-chrome-vs-highwaystar-length.html',
  '/elgrand-e52-2012-black-leather-4wd-weight-fuel.html',
  '/vezel-ru-2013-hybrid-x-vs-gas-x-ff-dct.html',
  '/none-jg2-2012-g-l-vs-tourer-4wd-turbo-cost.html',
  '/voxy-70-2011-kirameki2-vs-2013-kiramekiz-used.html',
  '/noah-70-2012-x-g-edition-power-door-ff-4wd.html',
  '/stepwgn-rp3-2020-modulox-seven-eight-seat-used.html',
  '/jimny-nomade-2025-vs-2026-acc-mt-at-used.html',
  '/spacia-mk42-2016-custom-z-turbo-vs-na-turning.html',
  '/nbox-jf1-2015-modulox-vs-regular-parking-height.html',
  '/noah-90-2026-hybrid-sx-ff-efour-parking-winter.html',
  '/alphard-20-2011-hybrid-g-vs-350s-4wd-running.html',
  '/forester-sg9-2004-vs-2005-sti-used-dimensions.html',
  // New source-backed buyer guides intentionally omit unmatched vehicle art.
  '/roomy-2016-vs-2020-welcome-slide-usb-family.html',
  '/roox-b4-2020-vs-2023-comfort-pack-rear.html',
  '/cx5-kf-2017-feb-vs-aug-safety-standard.html',
  '/legacy-bn-bs-2014-b4-outback-cargo-use.html',
  '/kicks-p15-2020-vs-2022-epower-motor-ff.html',
  '/cx5-kf-2018-g25t-vs-d22-fuel-maintenance.html',
  '/wagonr-smile-2021-vs-2024-brake-hold-grade.html',
  '/forester-sk-2018-advance-vs-2020-sport-powertrain.html',
  '/alphard-30-2015-vs-2018-v6-eight-speed-used.html',
  '/harrier-60-2017-turbo-vs-hybrid-ff-awd.html',
  '/vezel-ru-2019-touring-turbo-vs-hybrid-rs.html',
  '/corollacross-2021-vs-2023-gas-engine-hybrid-update.html',
  '/delica-d5-2019-adblue-used-running-check.html',
  '/raize-2019-vs-2021-gas-ff-turbo-na.html',
  '/legacy-outback-bs-2014-vs-bt-2021-turbo-eyesightx.html',
  '/sienta-170-2015-vs-10-2022-rear-door-cycle.html',
  '/insight-ze2-2009-ima-vs-ze4-2018-immd-used.html',
  '/solio-ma36-2015-mild-vs-ma46-2016-hybrid-ags.html',
  '/crv-rw-2018-turbo-vs-hybrid-awd-running.html',
  '/stepwgn-rp-2015-turbo-vs-2017-spada-hybrid-used.html',
  '/freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html',
  '/noah-80-2014-hev-ff-vs-90-2022-e-four-snow.html',
  '/serena-c27-2018-vs-c28-2023-epower-engine.html',
  '/delica-d5-2017-vs-2019-diesel-six-eight-at.html',
  '/aqua-nhp10-2011-vs-mxpk-2021-battery-power.html',
  '/none-jg1-2012-cvt-vs-jg3-2020-rs-six-mt.html',
  '/rav4-50-2019-three-awd-systems-used-choice.html',
  '/crosstrek-gu-2023-fwd-vs-awd-city-winter.html',
  '/crosstrek-gu-2023-mild-vs-2024-strong-hev-cargo.html',
  '/elgrand-e52-2010-rider-vs-2020-autech-used.html',
  '/elgrand-e52-2015-step-vs-slide-up-seat-care.html',
  '/elgrand-e52-vip-four-vs-seven-seat-used.html',
  '/esquire-2016-vs-2019-black-tailored-name.html',
  '/noah-80-2017-side-lift-tilt-vs-regular-x.html',
  '/pajero-2008-vs-2010-diesel-clean-change.html',
  '/pajero-2018-gr-vs-exceed-rail-lamp-options.html',
  '/pajero-fourth-short-vs-long-parking-family.html',
  '/prius-phv-2017-four-vs-2019-five-seat-used.html',
  '/yaris-2020-g-15-six-mt-vs-cvt-used.html',
  '/yaris-2020-turn-tilt-seat-type-one-two-used.html',
  '/harrier-2026-night-shade-leather-vs-z.html',
  '/harrier-80-2020-g-leather-vs-z-leather.html',
  '/freed-gt-2024-crosstar-slope-vs-lift-up-seat.html',
  '/freed-gte-2024-vs-2025-camera-option-expansion.html',
  '/freed-gt-2026-five-seat-rear-cooler-belt.html',
  '/forester-sl-2025-vs-2026-shev-ac-outlet.html',
  '/nbox-jf5-2023-vs-2026-custom-face-lamps.html',
  '/move-la850-2025-l-vs-x-slide-door.html',
  '/delica-mini-ba-2025-delimaru-google-3d-need.html',
  '/forester-sl-2026-touring-vs-sport-turbo.html',
  '/nbox-joy-2026-black-style-vs-2024-joy.html',
  '/move-la850-2025-vs-2026-smart-assist-bicycle.html',
  '/delica-d5-2019-vs-2026-sawc-snow-safety.html',
  '/nbox-jf5-2023-vs-2026-slope-seat-height.html',
  '/delica-mini-ba-2025-2wd-4wd-five-modes.html',
  '/forester-sl-2026-touring-vs-touring-ex-eyesight-x.html',
  '/delica-mini-ba-ek-space-2025-five-vs-three-modes.html',
  '/tanto-la650-2026-daily-tool-vs-funcross-accessories.html',
  '/tanto-la650-2022-vs-2026-smart-assist-crossroad.html',
  '/delica-d5-2026-chamonix-vs-p-options.html',
  '/levorg-vn-2024-vs-2026-si-drive-connect.html',
  '/hustler-toughwild-2024-spacia-gear-2024-school-run.html',
  '/serena-c28-2026-black-epower-2wd-e4orce-snow.html',
  '/corollacross-2026-z-adventure-ff-efour-winter.html',
  '/corollacross-2026-z-adventure-accessory-cost.html',
  '/corollacross-2026-rav4-adventure-parking.html',
  '/serena-c28-2026-black-vs-autech-line-seven-eight.html',
  '/cx5-km-2026-g-vs-l-family-cabin.html',
  '/cx5-km-2026-see-through-parking.html',
  '/cx5-km-2026-dea-sd-card-service.html',
  '/cx5-km-2026-google-gemini-update.html',
  '/rav4-60-2026-z-hev-vs-phev-charging.html',
  '/rav4-60-2026-phev-z-vs-gr-sport.html',
  '/hustler-mr92-2026-x-2wd-4wd-winter.html',
  '/serena-c28-2026-luxion-step-type-boarding.html',
  '/hustler-mr92-2024-vs-2026-parking-safety.html',
  '/corollacross-2026-z-adventure-exterior-used.html',
  '/serena-c28-2026-luxion-november-winter-price.html',
  '/solio-2025-mg-power-slide-delete-choice.html',
  '/serena-c28-2026-autech-line-eight-seat.html',
  '/serena-c28-2026-multibox-vs-multibed.html',
  '/cx5-kf-2023-mt-discontinued-used-check.html',
  '/aqua-mxpk-2025-parking-brake-hold-used.html',
  '/hustler-mr92-2024-g-vs-x-cabin-safety.html',
  '/cx5-kf-2023-sports-vs-exclusive-grille.html',
  '/solio-2025-mx-vs-mz-option-budget.html',
  '/spacia-gear-2024-2wd-4wd-snow-cost.html',
  '/serena-c28-2026-multibox-five-vs-eight-seats.html',
  '/legacy-br-2009-2010-eyesight-ver2.html',
  '/forester-sj-2012-2015-eyesight-ver3.html',
  '/forester-sj-2017-20il-eyesight-exception.html',
  '/delica-mini-2023-g-premium-mipilot.html',
  '/legacy-bp-2008-eyesight-vs-br-2010.html',
  '/forester-sh-2007-side-airbag-option.html',
  '/delica-mini-b3-ba-2025-parking-view.html',
  '/crv-rw-rs-2018-2026-honda-sensing-360.html',
  '/forester-sj-2012-2013-side-airbag-power-gate.html',
  '/forester-sl-2025-eyesight-x-ex-grades.html',
  '/insight-ze2-ze4-honda-sensing-used.html',
  '/crv-rs-forester-sl-2025-2026-driver-assist.html',
  '/insight-ze2-2011-exclusive-vs-g-ima.html',
  '/crv-rw-2018-ex-vs-masterpiece-tailgate.html',
  '/crv-rw-2020-black-vs-masterpiece-rear-heater.html',
  '/legacy-br-2009-25i-vs-25gt-transmission.html',
  '/forester-sj-2013-xbreak-vs-20il-waterproof.html',
  '/levorg-vm-2014-2017-eyesight-touring.html',
  '/cx5-ke-2012-2013-2015-scbs-safety.html',
  '/crv-rw-2018-gas-seven-vs-hybrid-five.html',
  '/cx5-ke-2012-vs-2015-front-face.html',
  '/forester-sj-2012-vs-2015-face.html',
  '/legacy-bp-2003-vs-2006-face.html',
  '/kicks-p15-2022-2wd-four-cargo-fuel.html',
  '/delica-d5-2019-p-vs-g-power-equipment.html',
  '/levorg-vm-2014-16gt-vs-20gt-cost.html',
  '/n-one-jg1-2015-lowdown-vs-standard.html',
  '/insight-ze1-ze2-seats-hybrid-used.html',
  '/cx5-km-2026-g-2wd-4wd-cost-parking.html',
  '/n-one-jg3-rs-cvt-6mt-safety-used.html',
  '/cx5-km-2026-s-vs-g-liftgate-family.html',
  '/n-one-2025-rs-vs-premium-tourer-gear.html',
  '/spacia-gear-2024-xz-vs-turbo-fuel-cost.html',
  '/cx5-kf-2023-retro-sports-vs-black-tone.html',
  '/serena-c28-2026-camera-parking-check.html',
  // 2008 Style/X do not share a manufacturer-matched illustration; exact
  // individual Toyota grade pages provide the source and photo handoff.
  '/rav4-2008-style-x-parking-drive.html',
  '/roox-ml21s-2013-e-highwaystar-turbo-turning-fuel.html',
  // No illustration accurately identifies both 2003 Harrier base engines.
  '/harrier-30-2003-240g-vs-300g-fuel-maintenance.html',
])
const exactGradeTableGuides = new Set([
  ...seatDriveDecisions.filter(item => !item.image).map(item => `/${item.slug}.html`),
  ...buyerDecisionGuides.filter(item => !item.image && item.imageEvidence === 'not-produced').map(item => `/${item.slug}.html`),
  ...phase19ParkingSeatPages,
])
const sourceOnlyCostGuides = new Set(carCostRound3Guides.filter(item => !item.image && item.imageEvidence === 'not-produced').map(item => `/${item.slug}.html`))
const sourceOnlyFamilyGuides = new Set([...familyFourWheelGuides, ...phaseGUsedGradeGuides].map(item => `/${item.slug}.html`))
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8')
const published = new Set([...sitemap.matchAll(/<loc>https:\/\/carvista\.jp\/(.*?)<\/loc>/g)].map((match) => match[1] || 'index.html').map((name) => name || 'index.html'))
const strip = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<header[\s\S]*?<\/header>/gi, ' ')
  .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
  .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&[^;]+;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const grams = (text) => new Set([...Array(Math.max(0, text.length - 7))].map((_, i) => text.slice(i, i + 8)))

const pages = []
for (const name of names) {
  if (!published.has(name) || name === 'index.html' || trust.has(name)) continue
  const html = await readFile(join(dist, name), 'utf8')
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || html
  const text = strip(main)
  const answer = strip(main.match(/<section\b[^>]*class="guide-answer"[^>]*>([\s\S]*?)<\/section>/i)?.[1] || '')
  const publicSources = publicRecordGuides.get(`/${name}`)
  pages.push({ url: `/${name}`, chars: text.length, h1: (html.match(/<h1\b/gi) || []).length, images: (main.match(/<img\b/gi) || []).length, sources: (main.match(/href="https?:\/\//gi) || []).length, cues: (main.match(/class="lc-image-cue"/g) || []).length, withheld: (main.includes('公式カタログとの外観照合で不一致が確認されたため掲載を停止しました') || main.includes('公式発売写真との外観照合で不一致が確認されたため掲載を停止しました') || /制作画像[^<]{0,120}(?:ため掲載を停止しました|の掲載を停止しました|不一致のため掲載停止)/.test(main)), officialPhotoFallback: main.includes('照合済み制作画像はありません') && /<a href="https:\/\/(?:www\.subaru\.co\.jp|www\.subaru\.jp|ucar\.subaru\.jp|newsroom\.mazda\.com|www\.mazda\.co\.jp|global\.honda|www\.honda\.co\.jp|global\.nissannews\.com|history\.nissan\.co\.jp|www\.mitsubishi-motors\.com|www\.suzuki\.co\.jp|www\.daihatsu\.com|u-catch\.daihatsu\.co\.jp|global\.toyota|toyota\.jp)[^" ]*"[^>]*>メーカー公式発表の写真を確認<\/a>/.test(main), exactGradeTable: main.includes('年式とグレードを固定した公表値') && main.includes('照合済み制作画像はありません') && (main.match(/<th scope="row">/g) || []).length >= 10, publicRecordFallback: publicSources?.every(source => main.includes(`href="${source}"`)) && (main.match(/<th scope="row">/g) || []).length >= 3, imageFreeCalculator: qualifiesImageFreeCalculator({ url: `/${name}`, html, main, chars: text.length }), answer, text, grams: grams(text) })
}

findNearestPages(pages).forEach((nearest, index) => { pages[index].nearest = nearest })

const answers = new Map()
for (const page of pages) {
  if (page.answer.length < 60) continue
  const group = answers.get(page.answer) || []
  group.push(page.url)
  answers.set(page.answer, group)
}
const duplicateAnswers = [...answers.values()].filter(group => group.length > 1)
const report = pages.map(({ text, grams: _, answer, ...page }) => page).sort((a, b) => a.chars - b.chars)
const failures = pages.filter((page) => page.chars < 900 || page.h1 !== 1 || (page.images === 0 && !(withheldImageGuides.has(page.url) && page.withheld && page.sources >= 2) && !(officialPhotoFallbackGuides.has(page.url) && page.officialPhotoFallback && page.sources >= 2) && !(exactGradeTableGuides.has(page.url) && page.exactGradeTable && page.sources >= 2) && !(publicRecordGuides.has(page.url) && page.publicRecordFallback && page.sources >= 3) && !(sourceOnlyCostGuides.has(page.url) && page.text.includes('掲載可能な照合済み制作画像はありません') && page.sources >= 2 && (page.text.match(/メーカー個別諸元/g) || []).length >= 2) && !(sourceOnlyFamilyGuides.has(page.url) && page.text.includes('照合済み制作画像はありません') && page.sources >= 2 && (page.text.match(/年式とグレードを固定した公表値/g) || []).length >= 1) && !(page.imageFreeCalculator && page.chars >= 1100 && page.sources >= 3)) || page.sources === 0 || page.nearest.score > .82).map(({ text, grams, answer, ...page }) => page)
console.log(JSON.stringify({ audited: report.length, failures, duplicateAnswers, weakest: report.slice(0, 10) }, null, 2))
if (failures.length || duplicateAnswers.length) process.exitCode = 1
