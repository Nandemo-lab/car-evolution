// P15発売時の第1世代e-POWER。2022年改良RP15との型式・全高・燃費を分ける。
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20190624/kicks_2008_specsheet.pdf#page=2'
const equipmentSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20190624/kicks_2008_specsheet.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/release-580121f8a8c845590611b2e24300f56b-200624-01-j'

const row = (name, special) => ({
  id: `nissan-phase-v-202006-kicks-${special ? 'x-twotone' : 'x'}`,
  grade: `2020年6月 X${special ? ' ツートーン インテリアエディション' : ''}・第1世代e-POWER・2WD・5人乗り`,
  code: '6AA-P15', length: 4290, width: 1760, height: 1610,
  wheelbase: 2620, turningRadius: 5.1, seats: 5, weight: 1350,
  drive: 'FF', powertrain: 'HR12DE 1.198L 発電用ガソリン＋EM57駆動モーター・e-POWER',
  fuelEconomy: { cycle: 'WLTC', kmPerL: 21.6 }, tireSize: '205/55R17 91V',
  source, equipmentSource, releaseSource,
  sourceTableColumn: `${name} / 2WD / 6AA-P15 / 5 / 2020年6月発売・2020年8月版`,
  sourceCondition: `日産2020年8月版諸元の${name}列。2020年6月発売時の第1世代e-POWER。2022年改良型RP15の全高1605mm・EM47・WLTC23.0とは分ける。${special ? 'ツートーン内装装備を通常Xに転記しない。' : '内装色とシートは現車の装備表で確認。'}`,
})

export const phaseVNissanKicksP15LaunchSpecs = {
  'kicks:0': [row('X', false), row('X ツートーン インテリアエディション', true)],
}
