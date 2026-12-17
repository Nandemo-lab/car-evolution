// An offline editorial/commerce review registry. Sources here substantiate the
// vehicle or decision guide, NOT the compatibility of any aftermarket product.
// No product, tracking link, price, contract, or placement is activated here.
const define = (path, category, context, sources, checks) => Object.freeze({
  path, category, context, vehicleSources: Object.freeze(sources),
  requiredChecks: Object.freeze(checks),
})
const corollaManual = [
  'https://manual.toyota.jp/toyota/corolla_cross/corolla_cross/2109/vhcv/ja/html/vhch01se010401.html',
  'https://manual.toyota.jp/pdf/corollacross/COROLLA-CROSS-HEV_OM_JP_M16554_1_2505.pdf#page=26',
]
const tire = ['vehicle-designated-size', 'load-speed-rating', 'wheel-clearance', 'actual-sidewall', 'installation-total']
const childSeat = ['child-size-and-direction', 'exact-seat-position', 'vehicle-and-seat-manuals', 'anchor-and-support-leg', 'front-seat-clearance']
const familySources = [
  'https://global.honda/jp/news/2024/4240627-freed.html',
  'https://global.toyota/jp/newsroom/toyota/37542166.html',
]
const joySource = ['https://www.honda.co.jp/ACCESS/press/2024/hac2024092601.html']
export const accessoryReviewRegistry = Object.freeze([
  define('/cars/corolla-cross.html', 'floor-mat', '10系カローラクロス：2021年仕様と2025年改良を区別',
    corollaManual, ['driver-mat-shape', 'manufacturer-fasteners', 'pedal-clearance', 'no-stacking']),
  define('/cars/corolla-cross.html', 'luggage-mat', '10系カローラクロス：駆動・荷室仕様を照合',
    corollaManual, ['cargo-floor-shape', 'deck-board-position', 'actual-fasteners', 'seat-fold-clearance']),
  define('/cars/corolla-cross.html', 'dashcam', '10系カローラクロス：メーカー装備と電源・配線を照合',
    corollaManual, ['approved-mount-position', 'camera-sensor-clearance', 'power-wiring', 'parking-mode-battery', 'installation-total']),
  define('/cars/voxy.html', 'floor-mat', '90系ヴォクシー：2023年12月版取扱説明書、座席仕様・駆動・製造年月を別々に確認',
    ['https://manual.toyota.jp/voxy/2312/cv/ja_JP/contents/vhch01se010401.php'], ['driver-mat-shape', 'manufacturer-fasteners', 'pedal-clearance', 'no-stacking']),
  define('/cars/n-box.html', 'floor-mat', 'JF5/JF6 N-BOX：対象年式の製品別取扱条件、標準／Custom／JOYと前後席を個別照合',
    ['https://www.honda.co.jp/ACCESS/nbox/interior/floorcarpetmat/'], ['exact-model-and-trim', 'front-rear-specific-fitment', 'manufacturer-approved-combination-only', 'manufacturer-fasteners', 'pedal-clearance']),
  define('/cars/spacia.html', 'floor-mat', 'スペーシア：型式、製造月、標準／カスタム／ギア、年式別用品表を照合',
    ['https://www.suzuki.co.jp/accessory_car/spacia.html','https://www.suzuki.co.jp/accessory_car/catalog_library.html'], ['exact-model-and-trim', 'year-specific-fitment', 'manufacturer-fasteners', 'pedal-clearance', 'combination-conditions']),
  define('/corollacross-2026-z-adventure-accessory-cost.html', 'car-wash', '2026年7月 Z Adventure：メテオコート装着の有無を確認',
    ['https://toyota.jp/info/corollacross/special/'], ['exact-finish', 'manufacturer-cleaning-method', 'no-abrasives-or-wax']),
  define('/rav4-50-2019-x-vs-gz-tire-replacement-cost.html', 'tire', '2019年4月 RAV4 X・ガソリン4WD／G Z package・ガソリン4WD等を別々に照合',
    ['https://toyota.jp/pages/contents/carlineup/archive/rav4/2019-04/pdf/rav4_main_s_201904.pdf#page=9'], tire),
  define('/cx5-kf-2023-25s-sports-ff-vs-4wd-tire-budget.html', 'tire', '2023年5月 CX-5 25S Sports Appearance：FF・4WD、実装着を別々に照合',
    ['https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=1'], tire),
  define('/forester-sl-2025-premium-ex-vs-xbreak-ex-tire-cost.html', 'tire', '2025年4月 フォレスター Premium S:HEV EX／X-BREAK S:HEV EXを区別',
    ['https://www.subaru.co.jp/news/2025_04_17_164724/'], tire),
  define('/nbox-joy-2024-accessory-face-vs-cargo-budget.html', 'storage', '2024年 N-BOX JOY：用品・取付位置ごとの荷重制限と固定',
    joySource, ['trim-and-equipment', 'mounting-points', 'load-limit', 'seat-and-airbag-clearance']),
  define('/nbox-joy-2024-accessory-face-vs-cargo-budget.html', 'luggage-mat', '2024年 N-BOX JOY：カーゴライナー／ラゲッジトレーの形状・固定',
    joySource, ['cargo-floor-shape', 'actual-fasteners', 'seat-fold-clearance']),
  define('/two-child-seats-family-car.html', 'child-seat', '2024年フリード／2022年シエンタ：定員・着座位置・個別のシート型番を照合',
    familySources, childSeat),
  define('/rear-facing-child-seat-front-seat-space.html', 'child-seat', '2024年フリード／2022年シエンタ：後ろ向き取付と前席空間を別々に確認',
    familySources, childSeat),
])

// The existing editorial report is based on a specific supplied sitemap.
// A route absent from that sitemap is not counted as a publication candidate.
export function accessoryReviewReport(paths) {
  if (!Array.isArray(paths) || new Set(paths).size !== paths.length) throw new Error('Expected unique sitemap paths')
  const publishedScope = new Set(paths)
  const rows = accessoryReviewRegistry.filter(row => publishedScope.has(row.path))
  const categoryCounts = {}
  for (const row of rows) categoryCounts[row.category] = (categoryCounts[row.category] ?? 0) + 1
  return {
    basis: 'editorial-source-review-only',
    reviewedPageCount: new Set(rows.map(row => row.path)).size,
    reviewedCategoryCount: Object.keys(categoryCounts).length,
    categoryCounts, rows,
    verifiedProductCount: 0,
    providerAccountStatus: { amazon: 'unverified', rakuten: 'unverified' },
    blockers: ['exact-vehicle-and-product-fitment', 'registered-site-and-program-terms', 'approved-creative-and-placement'],
    publicationAllowed: false, outboundRequests: 0,
  }
}

const nonempty = value => typeof value === 'string' && value.trim().length > 0
const isoMonth = value => typeof value === 'string' && /^(?:19|20)\d{2}-(0[1-9]|1[0-2])$/.test(value)
const identityFields = ['model', 'modelCode', 'productionMonth', 'grade', 'drivetrain', 'equipment']
const isExactVehicle = vehicle => !!vehicle &&
  identityFields.every(key => nonempty(vehicle[key])) && isoMonth(vehicle.productionMonth)
const sameVehicle = (a, b) => isExactVehicle(a) && isExactVehicle(b) &&
  identityFields.every(key => a[key] === b[key])
const presentSource = value => {
  try {
    if (typeof value !== 'string') return false
    const url = new URL(value)
    // A source must be a non-tracking HTTPS reference. This is a structure
    // check only; an editor still has to establish that it is authoritative.
    return url.protocol === 'https:' && !url.username && !url.password &&
      !url.port && !url.search && !/(?:^|\.)(?:a8\.net|amazon\.(?:co\.jp|com)|amzn\.(?:to|asia)|rakuten\.co\.jp|r10\.to)$/.test(url.hostname)
  } catch { return false }
}
const dayMs = 24*60*60*1000
function recent(verifiedAt, now) {
  if (typeof verifiedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(verifiedAt)) return false
  const time = Date.parse(verifiedAt)
  return Number.isFinite(time) && new Date(time).toISOString() === verifiedAt.replace('Z', '.000Z') &&
    Number.isFinite(now) && time <= now && now - time < 14*dayMs
}

// Validation of a future editor-supplied record only. Even a structurally
// complete candidate is not an approval, and is never handed to an ad renderer.
// No provider identifiers, affiliate URLs, or sensitive vehicle IDs are required.
export function reviewAccessoryCandidate(candidate, options) {
  const {path, category, vehicle, fitment, account} = candidate ?? {}
  const {now=Date.now()} = options ?? {}
  const row = accessoryReviewRegistry.find(row => row.path === path && row.category === category)
  const blockers = []
  if (!row) blockers.push('unreviewed-page-category')
  if (!isExactVehicle(vehicle)) blockers.push('incomplete-vehicle-identity')
  const validFitment = row && fitment &&
    nonempty(fitment.manufacturer) && nonempty(fitment.partNumber) &&
    sameVehicle(vehicle, fitment.vehicle) &&
    fitment.scopeReview === 'editor-confirmed-exact-page-context' &&
    ['manufacturer-fitment-table', 'manufacturer-installation-manual', 'manufacturer-compatibility-notice'].includes(fitment.sourceKind) &&
    presentSource(fitment.sourceUrl) && nonempty(fitment.evidenceId) && recent(fitment.reviewedAt, now) &&
    fitment.checks && row.requiredChecks.every(check => Object.hasOwn(fitment.checks, check) && fitment.checks[check] === 'reviewed')
  if (!validFitment) blockers.push('missing-or-stale-product-fitment-evidence')
  const validAccount = account &&
    ['amazon','rakuten'].includes(account.provider) &&
    account.site === 'https://carvista.jp/' &&
    account.status === 'registered-active' &&
    account.termsReviewed === true &&
    Array.isArray(account.allowedCategories) && account.allowedCategories.includes(category) &&
    nonempty(account.evidenceId) && recent(account.reviewedAt, now)
  if (!validAccount) blockers.push('missing-or-stale-provider-account-evidence')
  return {
    status: blockers.length ? 'blocked' : 'ready-for-manual-creative-review',
    basis: 'record-structure-only-not-fitment-or-contract-approval',
    blockers, publicationAllowed: false, outboundRequests: 0,
  }
}
