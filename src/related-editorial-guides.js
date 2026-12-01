import { historyGuides } from './data/history-guide-data.js'
import { gradeDecisionGuides } from './data/grade-decision-guides.js'
import { safetyDecisionGuides } from './data/safety-decision-guides.js'
import { vehicleCostGuides } from './data/vehicle-cost-guides.js'
import { seatDriveDecisions } from './data/seat-drive-decisions.js'
import { visualChangeGuides } from './data/visual-change-guides.js'

// The early-generation stories and this grade tranche have no other natural
// entry point from the model catalogue. Keep this list explicit: a newly
// drafted guide should not become public just because it was added to data.
const featured = new Set([
  'prius-phv-2017-four-vs-2019-five-seat-used',
  'elgrand-e52-vip-four-vs-seven-seat-used',
  'yaris-2020-g-15-six-mt-vs-cvt-used',
  'esquire-2016-vs-2019-black-tailored-name',
  'noah-80-2017-side-lift-tilt-vs-regular-x',
  'pajero-2008-vs-2010-diesel-clean-change',
  'elgrand-e52-2010-rider-vs-2020-autech-used',
  'crosstrek-gu-2023-mild-vs-2024-strong-hev-cargo',
  'crosstrek-gu-2023-fwd-vs-awd-city-winter',
  'yaris-2020-turn-tilt-seat-type-one-two-used',
  'pajero-2018-gr-vs-exceed-rail-lamp-options',
  'elgrand-e52-2015-step-vs-slide-up-seat-care',
  'pajero-fourth-short-vs-long-parking-family',
  'alphard-10-vs-20-exterior', 'harrier-10-vs-30-exterior',
  'none-jg1-vs-jg3-exterior', 'prius-10-vs-20-exterior',
  'prius-20-vs-30-exterior', 'serena-c23-vs-c24-exterior',
  'serena-c24-vs-c25-exterior', 'spacia-mk32s-vs-mk53s-exterior',
  'stepwgn-rf1-vs-rf3-exterior', 'stepwgn-rf3-vs-rg-exterior',
  'stepwgn-rg-vs-rk-exterior', 'tanto-l350s-vs-l375s-exterior',
  'vitz-10-vs-90-exterior', 'vitz-90-vs-130-exterior',
  'voxy-80-standard-vs-zs',
  'serena-c28-luxion-vs-highwaystar-v', 'serena-c28-2022-vs-2025-face',
  'stepwgn-rp6-spada-vs-premium-line', 'hustler-mr52-tough-wild-vs-hybrid-x',
  'n-one-jg3-original-vs-rs', 'vezel-2024-hunt-vs-play',
  'sienta-10-z-vs-g-grade', 'vellfire-40-z-premier-vs-executive-lounge',
  'wagon-r-smile-2021-vs-2024-face',
  'move-la850-x-vs-rs-grade', 'rav4-50-adventure-vs-gz-face',
  'cx5-kf-field-journey-vs-sports-appearance',
  'forester-sl-premium-vs-sport-powertrain',
  'forester-sl-2025-xbreak-vs-sport-ex',
  'levorg-vn-2021-gth-vs-sti-sport-r',
  'delica-d5-2023-chamonix-vs-p',
  'levorg-vn-2023-vs-layback-limited-ex-parking',
  'delica-mini-2023-chamonix-package-vs-d5-grade',
  'levorg-vn-2023-sti-black-interior-vs-sti-ex',
  'forester-sl-2025-premium-vs-xbreak-shev',
  'delica-mini-2025-limited-vs-premium-mirror',
  'forester-sk-2018-vs-sl-2025-eyesight-generation',
  'delica-d5-2019-urban-gear-vs-standard',
  'tanto-2022-funcross-vs-custom',
  'spacia-mk94-gear-vs-custom',
  'spacia-mk94-hybrid-g-vs-x-2023',
  'spacia-mk94-2023-multi-use-flap',
  'rav4-50-2020-adventure-offroad-package',
  'serena-c27-2018-autech-vs-sports-spec',
  'jimny-jb64-vs-sierra-jb74-2018',
  'wagon-r-smile-mx81-g-vs-mx91-hybrid-x-2021',
  'harrier-80-2020-g-leather-vs-z-leather',
  'prius-50-2015-s-vs-a-safety',
  'aqua-mxpk-2021-b-vs-z-grade',
  'corolla-cross-2021-hybrid-g-vs-z',
  'hustler-mr92-2020-hybrid-g-vs-x',
  'forester-sk-2018-xbreak-vs-advance',
  'cx5-kf-2020-proactive-vs-black-tone',
  'jimny-jb64-2018-xl-vs-xc-safety',
  'rav4-50-2019-x-vs-gz-parking-safety',
  'serena-c27-2016-dual-backdoor-parking',
  'stepwgn-2022-air-seven-vs-eight-seats',
  'jimny-jb64-rear-seat-cargo-choice',
  'rav4-50-2019-deck-board-stroller',
  'delica-mini-2023-rear-seat-cargo-balance',
  'esquire-2014-xi-seven-eight-seats',
  'esquire-2014-vs-2017-face-premium',
  'pajero-2019-final-edition-vs-exceed',
  'legacy-bp-2003-vs-br-2009-wagon',
  'elgrand-e52-2010-vs-2014-third-row-face',
  'insight-ze2-ze4-hybrid-body-choice',
])

export function relatedEditorialGuides(car, slug = car.slug) {
  const existing = new Set((car.guides || []).map(guide => guide.href))
  return [
    ...visualChangeGuides.filter(item => item.car === slug).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.answer,
      image: item.image,
    })),
    ...historyGuides.filter(item => item.car === slug && featured.has(item.slug)).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.answer,
      image: car.generations[item.pair[1]]?.image,
    })),
    ...gradeDecisionGuides.filter(item => item.car === slug && featured.has(item.slug)).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.answer,
      image: item.image,
    })),
    ...safetyDecisionGuides.filter(item => item.models.some(model => model.url === `/cars/${slug}.html`)).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.answer,
      image: item.image,
    })),
    ...vehicleCostGuides.filter(item => item.car === slug).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.description,
      image: item.image,
    })),
    ...seatDriveDecisions.filter(item => item.car === slug).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.description,
      image: car.generations[item.generation]?.image,
    })),
    ...(slug === 'cr-v' ? [{
      href: '/crv-rw-2018-gas-seven-vs-hybrid-five.html',
      label: '2018年CR-Vの7人ガソリンと5人ハイブリッド',
      description: '5代目RW系の座席数と動力方式を2018年発表のタイプ別表で照合。3列目を使う日の荷室を現車で確認。',
      image: '',
    }] : []),
    ...(slug === 'cx-5' ? [{
      href: '/cx5-ke-2012-vs-2015-front-face.html',
      label: '初代CX-5 KEの2012年と2015年の顔の違い',
      description: 'グリルとLED灯火で2015年改良を確認し、安全装備の装着はグレード票で別に照合。',
      image: '',
    }] : []),
    ...(slug === 'forester' ? [{
      href: '/forester-sj-2012-vs-2015-face.html',
      label: 'フォレスターSJ前期と2015年改良の見分け方',
      description: '前後灯火、グリルとバンパーを確認。S-Limitedのバンパー例外も明記。',
      image: '',
    }] : []),
    ...(slug === 'legacy' ? [{
      href: '/legacy-bp-2003-vs-2006-face.html',
      label: 'レガシィBPの2003年と2006年改良の見分け方',
      description: '六角グリルは複数意匠。灯火と後部も見て改良時期とグレードを分ける。',
      image: '',
    }] : []),
    ...(slug === 'kicks' ? [{
      href: '/kicks-p15-2022-2wd-four-cargo-fuel.html',
      label: '2022年キックスP15の2WDと4WD｜荷室と燃料費',
      description: '同年XとX FOURで荷室423L・276L、WLTC燃費23.0・19.2km/L。用途と費用を揃えて判断。',
      image: '',
    }] : []),
    ...(slug === 'delica-d5' ? [{
      href: '/delica-d5-2019-p-vs-g-power-equipment.html', label: '2019年デリカD:5のPとG-Power Package',
      description: '同年の後側方警戒の標準・オプションと、11月以降の電動ステップ条件を区別。', image: '',
    }] : []),
    ...(slug === 'levorg' ? [{
      href: '/levorg-vm-2014-16gt-vs-20gt-cost.html', label: '2014年レヴォーグVMの1.6GTと2.0GT',
      description: 'JC08と使用燃料、発売時価格の条件を固定して購入・維持費を比べる。', image: '',
    }] : []),
    ...(slug === 'n-one' ? [{
      href: '/n-one-jg1-2015-lowdown-vs-standard.html', label: '初代N-ONEの2015年LOWDOWN',
      description: '全高1545mmの低全高車と通常車を、駐車場高さとグレード・駆動で分ける。', image: '',
    }] : []),
    ...(slug === 'voxy' ? [{
      href: '/voxy-80-standard-vs-zs.html',
      label: 'ヴォクシー80系の標準車とZS',
      description: '2014年型の標準ボディとエアロ仕様を、同世代の前期後期と分けて確認。',
      image: '/images/cars/voxy/80-zs-pre-facelift-v1.png',
    }] : []),
  ].filter(item => !existing.has(item.href))
}
