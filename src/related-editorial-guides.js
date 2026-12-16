import { historyGuides } from './data/history-guide-data.js'
import { gradeDecisionGuides } from './data/grade-decision-guides.js'
import { phase19ParkingSeatGuides } from './data/phase19-parking-seat-guides.js'
import { carCostRound3Guides } from './data/phase19-cost-round3-guides.js'
import { safetyDecisionGuides } from './data/safety-decision-guides.js'
import { vehicleCostGuides } from './data/vehicle-cost-guides.js'
import { seatDriveDecisions } from './data/seat-drive-decisions.js'
import { visualChangeGuides } from './data/visual-change-guides.js'

// These eight new purchase questions need a direct route from their model.
// A link is added only for the exact car page; related brands are not merged.
const phase29Featured = [
  ['n-one', 'n-one-jg3-2025-original-craft-style-cost', '2025年N-ONE CRAFT STYLEの11万3300円差', '共通センサーと専用外装を分けて同一駆動で見積もる。'],
  ['vezel', 'vezel-rv-2026-z-vs-play-color-equipment', '2026年ヴェゼルZとPLaYの外装・価格', '共通外装とPLaYの18インチ・色を分ける。'],
  ['levorg', 'levorg-vn-2026-hardware-upgrade-cost', 'VNレヴォーグ後付け足回りと静粛性', '現行施工価格と中古車の適合を確認する。'],
  ['roomy', 'roomy-thor-2024-vs-2026-smart-assist-cyclist', '2026年トールの交差点安全装備', '姉妹車と装備を混同せず改良前後を照合。'],
  ['yaris', 'yaris-210-2026-parking-brake-hold-used', '2026年ヤリスの停車保持と中古車', 'ハイブリッド標準の対象を年次別に確認。'],
  ['elgrand', 'elgrand-e53-2026-x-vs-g-e4orce-family', '新型エルグランドXとGの運転支援', '同じ4WDで本体差とオプションを見積もる。'],
  ['e-sky', 'e-sky-2026-charge-home-apartment', 'e SKYを自宅充電なしで選ぶ', 'AとGの急速充電差、別売ケーブルと設置を確認。'],
  ['super-one', 'super-one-2026-6kw-charge-daily', 'Super-ONEの自宅充電時間', '16Aと30A、追加充電器と工事を分ける。'],
]

const phase32Featured = [
  ['e-sky', 'e-sky-super-one-2026-ev-parking-charge-choice', 'e SKYとSuper-ONEの車庫・充電', '軽EVと小型EVの幅100mm差と購入費を確認。'],
  ['super-one', 'e-sky-super-one-2026-ev-parking-charge-choice', 'e SKYとSuper-ONEの車庫・充電', '軽EVと小型EVの幅100mm差と購入費を確認。'],
  ['e-sky', 'e-sky-2026-g-vs-x-acc-power-outlet', 'e SKY GとXのACC・給電', '急速充電は共通、車内1500WとACCの差を判断。'],
  ['super-one', 'super-one-2026-vs-n-one-original-2025-ev-gas-garage', 'Super-ONEとガソリンN-ONE Original', '車庫の高さと充電・給油の成立条件を確認。'],
  ['n-one', 'super-one-2026-vs-n-one-original-2025-ev-gas-garage', 'Super-ONEとガソリンN-ONE Original', '軽と小型EVの駐車・総額を確認。'],
]

const phaseRSubaruFeatured = [
  ['crosstrek', 'crosstrek-gu-2024-limited-fwd-vs-premium-shev', 'Limited FWDとS:HEVの購入費', '駆動・荷室・装備を見積書と現車で照合。'],
  ['legacy', 'legacy-outback-bt-2022-vs-2023-camera-mirror', 'アウトバック2022年と2023年のカメラ', '改良前後の後方視界と本革限定装備を確認。'],
  ['forester', 'forester-sl-2025-premium-ex-vs-xbreak-ex-tire-cost', 'フォレスターEXのタイヤ・保証費', '19／18インチと整備履歴を購入総額へ反映。'],
  ['legacy', 'legacy-outback-bt-2023-limited-leather-vs-active-black-seat', 'アウトバック2023年の本革と撥水シート', 'シート送風の条件と内装の状態を現車で確認。'],
  ['forester', 'forester-sl-2025-vs-outback-bt-2023-family-garage', 'フォレスターとアウトバックの車庫・荷室', '代表外寸と家族の荷物を実車で確認。'],
]

const phaseSToyotaFeatured = [
  ['noah', 'noah-80-2019-x-eight-vs-si-wxb2-eight-used', 'ノア80系2019年XとW×B II', '8人席、ICSのオプションと車庫幅を現車で判断。'],
  ['voxy', 'voxy-80-2019-kirameki2-eight-gas-vs-seven-hybrid', 'ヴォクシー煌IIの8人ガソリンと7人HEV', '席数、電池保証、支払総額を分ける。'],
  ['alphard', 'alphard-30-2018-25x-eight-vs-25s-c-seven', 'アルファード30系2.5XとS C', '8人席、最小回転半径と維持費を比較。'],
  ['alphard', 'alphard-30-2018-25x-gas-vs-hybrid-x-eight-budget', 'アルファードXのFFとE-Four', '8人席を固定し全高、燃費、電池保証を比べる。'],
  ['noah', 'noah-80-2019-x-vs-alphard-30-2018-x-eight-parking', 'ノアXとアルファードXの車庫幅', 'ガソリンFF・8人で外寸と総額をそろえる。'],
  ['alphard', 'noah-80-2019-x-vs-alphard-30-2018-x-eight-parking', 'ノアXとアルファードXの車庫幅', 'ガソリンFF・8人で外寸と総額をそろえる。'],
]

const phase31Featured = [
  ['cr-v', 'crv-rs-2026-ff-vs-4wd-winter-fuel', '2026年CR-V RSのFFと4WD', '冬の装備、燃料費と本体差を同条件で判断。'],
]

const phase30Featured = [
  ['n-box', 'nbox-jf5-2026-fashion-vs-standard-white-roof', 'N-BOXファッションスタイルの白い屋根', '同じ駆動の標準車と9万9000円差、共通装備を区別。'],
  ['elgrand', 'elgrand-e53-2026-autech-line-x-g-spec', '新型エルグランド AUTECH LINEのXとG-spec', '専用加飾とベース車装備を分ける。'],
  ['elgrand', 'elgrand-e53-2026-vip-vs-g-rear-seat', '新型エルグランドVIPとGの後席', '標準BOSEと後席画面の費用を検討。'],
  ['elgrand', 'elgrand-e53-2026-step-type-vs-standard-boarding', '新型エルグランドのロングステップ', '前後ドア連動の乗降と車庫の余白を確認。'],
  ['cr-v', 'crv-rs-2026-black-edition-sensing360', 'CR-V RS BLACK EDITIONのSENSING 360', '同じ4WDで交差点・車線変更支援を比較。'],
  ['noah', 'noah-90-2026-welcab-type1-type2-seating', 'ノアの車いす仕様タイプⅠとⅡ', '2列目・3列目の乗車位置と家族の席を確認。'],
  ['sienta', 'sienta-10-2026-welcab-type1-type2-child', 'シエンタ車いす仕様と子どもの介助', '2列目と1.5列目の位置を分ける。'],
  ['vezel', 'vezel-rv-2025-rs-ff-4wd-1550-parking', 'ヴェゼルRSの全高1545mmと駐車場', 'FFと4WDの本体差、実際の入庫条件を確認。'],
]

// The early-generation stories and this grade tranche have no other natural
// entry point from the model catalogue. Keep this list explicit: a newly
// drafted guide should not become public just because it was added to data.
const featured = new Set([
  'vitz-130-2017-hybrid-f-vs-yaris-210-2020-hybrid-g-used',
  'nbox-jf3-2017-g-ex-na-vs-turbo-ff-used',
  'cx5-ke-2012-xd-ff-vs-4wd-snow-budget',
  'cx5-ke-2012-20s-vs-xd-ff-diesel-used',
  'corollacross-2025-hybrid-g-vs-z-ff-equipment-budget',
  'noah-90-2026-hybrid-sx-vs-sg-seven-budget',
  'cx5-kf-2018-20s-vs-25t-ff-gasoline',
  'legacy-outback-bs-2017-limited-vs-2018-xbreak-roof',
  'freed-gt-2026-air-ex-five-ff-4wd-garage',
  'move-la150-2021-x-turbo-vs-custom-rs-turning-used',
  'delica-d5-2025-vs-2026-width-side-step-parking',
  'elgrand-e52-2018-vs-2020-250-highwaystar-garage',
  'vezel-ru-2013-hybrid-x-vs-gas-x-ff-dct',
  'none-jg2-2012-g-l-vs-tourer-4wd-turbo-cost',
  'voxy-70-2011-kirameki2-vs-2013-kiramekiz-used',
  'noah-70-2012-x-g-edition-power-door-ff-4wd',
  'stepwgn-rp3-2020-modulox-seven-eight-seat-used',
  'jimny-nomade-2025-vs-2026-acc-mt-at-used',
  'spacia-mk42-2016-custom-z-turbo-vs-na-turning',
  'nbox-jf1-2015-modulox-vs-regular-parking-height',
  'noah-90-2026-hybrid-sx-ff-efour-parking-winter',
  'alphard-20-2011-hybrid-g-vs-350s-4wd-running',
  'forester-sg9-2004-vs-2005-sti-used-dimensions',
  'roomy-2016-vs-2020-welcome-slide-usb-family',
  'roox-b4-2020-vs-2023-comfort-pack-rear',
  'cx5-kf-2017-feb-vs-aug-safety-standard',
  'legacy-bn-bs-2014-b4-outback-cargo-use',
  'kicks-p15-2020-vs-2022-epower-motor-ff',
  'cx5-kf-2018-g25t-vs-d22-fuel-maintenance',
  'wagonr-smile-2021-vs-2024-brake-hold-grade',
  'forester-sk-2018-advance-vs-2020-sport-powertrain',
  'alphard-30-2015-vs-2018-v6-eight-speed-used',
  'harrier-60-2017-turbo-vs-hybrid-ff-awd',
  'vezel-ru-2019-touring-turbo-vs-hybrid-rs',
  'corollacross-2021-vs-2023-gas-engine-hybrid-update',
  'delica-d5-2019-adblue-used-running-check',
  'raize-2019-vs-2021-gas-ff-turbo-na',
  'legacy-outback-bs-2014-vs-bt-2021-turbo-eyesightx',
  'sienta-170-2015-vs-10-2022-rear-door-cycle',
  'insight-ze2-2009-ima-vs-ze4-2018-immd-used',
  'solio-ma36-2015-mild-vs-ma46-2016-hybrid-ags',
  'crv-rw-2018-turbo-vs-hybrid-awd-running',
  'stepwgn-rp-2015-turbo-vs-2017-spada-hybrid-used',
  'freed-gb7-2016-idcd-vs-gt-2024-ehev-used',
  'noah-80-2014-hev-ff-vs-90-2022-e-four-snow',
  'serena-c27-2018-vs-c28-2023-epower-engine',
  'delica-d5-2017-vs-2019-diesel-six-eight-at',
  'aqua-nhp10-2011-vs-mxpk-2021-battery-power',
  'none-jg1-2012-cvt-vs-jg3-2020-rs-six-mt',
  'rav4-50-2019-three-awd-systems-used-choice',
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
    ...phaseSToyotaFeatured.filter(([carSlug]) => carSlug === slug).map(([, guideSlug, label, description]) => ({
      href: `/${guideSlug}.html`, label, description, image: '',
    })),
    ...phaseRSubaruFeatured.filter(([carSlug]) => carSlug === slug).map(([, guideSlug, label, description]) => ({
      href: `/${guideSlug}.html`, label, description, image: '',
    })),
    ...phase32Featured.filter(([carSlug]) => carSlug === slug).map(([, guideSlug, label, description]) => ({
      href: `/${guideSlug}.html`, label, description, image: '',
    })),
    ...phase31Featured.filter(([carSlug]) => carSlug === slug).map(([, guideSlug, label, description]) => ({
      href: `/${guideSlug}.html`, label, description, image: '',
    })),
    ...phase30Featured.filter(([carSlug]) => carSlug === slug).map(([, guideSlug, label, description]) => ({
      href: `/${guideSlug}.html`, label, description, image: '',
    })),
    ...phase29Featured.filter(([carSlug]) => carSlug === slug).map(([, guideSlug, label, description]) => ({
      href: `/${guideSlug}.html`, label, description, image: '',
    })),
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
    ...phase19ParkingSeatGuides.filter(item => item.car === slug).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.lead,
      image: '',
    })),
    ...carCostRound3Guides.filter(item => item.left[0] === slug || item.right[0] === slug).map(item => ({
      href: `/${item.slug}.html`,
      label: item.title,
      description: item.description,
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
