// Fixed manufacturer grade or show-car PDFs identify one distinct generation
// each. The show-car PDFs explicitly identify dimensions/weight as the stock
// base vehicle before accessory fitment, not the illustrated custom exterior.
export const phase9FourthCatalogSpecs = {
  'move:1': [
    { id: 'daihatsu-202506-move-l-ff', grade: '2025年6月 L 0.66L 2WD・CVT・4人乗り', code: '5BA-LA850S', length: 3395, width: 1475, height: 1655, wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 860, drive: 'FF', powertrain: 'KF 0.658L ガソリン・CVT', fuelEconomy: { cycle: 'WLTC', kmPerL: 22.6 }, source: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158399/' },
  ],
  'delica-mini:0': [
    { id: 'mitsubishi-202401-delica-mini-t-premium-4wd', grade: '2024年1月 T Premium 0.66L 4WD・4人乗り（展示車ベース諸元）', code: '4AA-B38A', length: 3395, width: 1475, height: 1830, wheelbase: 2495, seats: 4, weight: 1060, drive: '4WD', powertrain: 'BR06 0.659L ガソリンターボ＋SM21モーター', source: 'https://www.mitsubishi-motors.co.jp/carlife/autosalon/tas2024/assets/pdf/delicamini_chamonix_snowgear.pdf#page=1' },
  ],
  'delica-mini:1': [
    { id: 'mitsubishi-202601-delica-mini-t-premium-delimaru-4wd-rail', grade: '2026年1月 T Premium DELIMARU Package 0.66L 4WD・4人乗り・ルーフレール装着車（展示車ベース諸元）', code: '4BA-BA6A', length: 3395, width: 1475, height: 1830, wheelbase: 2495, seats: 4, weight: 1060, drive: '4WD', powertrain: 'BR06 0.659L ガソリンターボ・CVT', source: 'https://www.mitsubishi-motors.co.jp/lineup/delica_custom/assets/pdf/customCar/spec03.pdf#page=1' },
  ],
}
