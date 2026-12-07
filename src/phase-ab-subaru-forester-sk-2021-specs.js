// 2021年大幅改良（SK系）の発売時グレード別諸元。旧型へ新世代アイサイトを遡及しない。
const release = 'https://www.subaru.co.jp/press/news/2021_08_19_10617/'
const catalog = catId => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catId}`

const row = ({ id, grade, catId, code, height, weight, powertrain, fuel, tireSize }) => ({
  id: `subaru-phase-ab-202109-forester-${id}`,
  grade: `2021年9月 フォレスター ${grade}・${code === '4BA-SK5' ? '1.8Lターボ' : '2.0L e-BOXER'}・AWD・CVT・5人乗り`,
  code, length: 4640, width: 1815, height,
  wheelbase: 2670, turningRadius: 5.4, seats: 5, weight,
  drive: 'AWD', powertrain, tireSize,
  fuelEconomy: { cycle: 'JC08', kmPerL: fuel },
  source: catalog(catId), releaseSource: release,
  sourceCondition: `SUBARU公式U-Car 2021年9月${grade}個別表と大幅改良発表。新世代アイサイトの適用年式を区別し、2020年以前には遡及しない。燃費はJC08でWLTCと直接比較しない。`,
})

const boxer = 'FB20 1.995L ガソリン＋モーター・e-BOXER・CVT'
const turbo = 'CB18 1.795L ガソリン直噴ターボ・CVT'

export const phaseABSubaruForesterSk2021Specs = {
  'forester:4': [
    row({ id: 'touring', grade: 'Touring', catId: 10139781, code: '5AA-SKE', height: 1715,
      weight: 1620, powertrain: boxer, fuel: 18.6, tireSize: '225/60R17' }),
    row({ id: 'xbreak', grade: 'X-BREAK', catId: 10139785, code: '5AA-SKE', height: 1730,
      weight: 1630, powertrain: boxer, fuel: 18.6, tireSize: '225/60R17' }),
    row({ id: 'advance', grade: 'Advance', catId: 10139786, code: '5AA-SKE', height: 1715,
      weight: 1640, powertrain: boxer, fuel: 18.6, tireSize: '225/55R18' }),
    row({ id: 'sport', grade: 'SPORT', catId: 10139787, code: '4BA-SK5', height: 1715,
      weight: 1570, powertrain: turbo, fuel: 16.5, tireSize: '225/55R18' }),
  ],
}
