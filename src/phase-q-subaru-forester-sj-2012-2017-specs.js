// SUBARU U-Car の個別グレード票。発売月・変速機・EyeSightの有無を固定して比較する。
// 旧JC08燃費はWLTCと直接比較しない。カタログ掲載画像はグレード違いの場合がある。
const catalog = (id) => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`

const row = ({ id, month, grade, code = 'DBA-SJ5', length, height, weight, gearbox, tire,
  economy, engine = 'FB20 1.995L 水平対向4気筒ガソリン（レギュラー）' }) => ({
  id: `subaru-phase-q-forester-sj-${id}`,
  grade: `${month} ${grade}・${gearbox}・フルタイム4WD・5人乗り`,
  code, length, width: 1795, height, wheelbase: 2640, turningRadius: 5.3,
  seats: 5, weight, drive: '4WD', powertrain: `${engine}・${gearbox}`,
  tireSize: tire, fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source: catalog(id),
  sourceCondition: 'SUBARU公式U-Car個別グレード票。2012/2017年、EyeSight、MT/CVTを混同しない。燃費はJC08でありWLTCではない。掲載写真は他グレードの可能性がある。',
})

const turbo = 'FA20 1.998L 水平対向4気筒直噴ターボ（プレミアム）'

export const phaseQSubaruForesterSj20122017Specs = {
  'forester:3': [
    // 2012年11月の発売型。既存の2.0i CVT、2.0i-L CVT、XT EyeSightとは重複させない。
    row({ id: 10079765, month: '2012年11月', grade: '2.0i-S EyeSight', length: 4595, height: 1695,
      weight: 1490, gearbox: 'CVT', tire: '225/55R18', economy: 15.2 }),
    row({ id: 10079764, month: '2012年11月', grade: '2.0i-L EyeSight', length: 4595, height: 1695,
      weight: 1480, gearbox: 'CVT', tire: '225/60R17', economy: 15.2 }),
    row({ id: 10079763, month: '2012年11月', grade: '2.0i-L（EyeSightなし）', length: 4595, height: 1695,
      weight: 1440, gearbox: '6MT', tire: '225/60R17', economy: 13.4 }),
    row({ id: 10079761, month: '2012年11月', grade: '2.0i（EyeSightなし）', length: 4595, height: 1695,
      weight: 1440, gearbox: '6MT', tire: '225/60R17', economy: 13.4 }),
    row({ id: 10079766, month: '2012年11月', grade: '2.0XT（EyeSightなし）', code: 'DBA-SJG',
      length: 4595, height: 1695, weight: 1590, gearbox: 'CVT', tire: '225/55R18',
      economy: 13.2, engine: turbo }),

    // 2017年4月の発売型。SJ内でも全長、全高、重量、装備とMTの残存を現車確認できる。
    row({ id: 10109083, month: '2017年4月', grade: 'X-BREAK カラーアクセント仕様',
      length: 4610, height: 1735, weight: 1510, gearbox: 'CVT', tire: '225/60R17', economy: 16.0 }),
    row({ id: 10109082, month: '2017年4月', grade: 'X-BREAK',
      length: 4610, height: 1735, weight: 1510, gearbox: 'CVT', tire: '225/60R17', economy: 16.0 }),
    row({ id: 10109084, month: '2017年4月', grade: 'S-Limited',
      length: 4595, height: 1715, weight: 1510, gearbox: 'CVT', tire: '225/55R18', economy: 16.0 }),
    row({ id: 10109079, month: '2017年4月', grade: '2.0i-L EyeSight',
      length: 4610, height: 1715, weight: 1510, gearbox: 'CVT', tire: '225/60R17', economy: 16.0 }),
    row({ id: 10109077, month: '2017年4月', grade: '2.0i-L（EyeSightなし）',
      length: 4610, height: 1715, weight: 1460, gearbox: '6MT', tire: '225/60R17', economy: 13.4 }),
    row({ id: 10109076, month: '2017年4月', grade: '2.0i EyeSight',
      length: 4610, height: 1715, weight: 1510, gearbox: 'CVT', tire: '225/60R17', economy: 16.0 }),
    row({ id: 10109080, month: '2017年4月', grade: '2.0XT EyeSight', code: 'DBA-SJG',
      length: 4595, height: 1715, weight: 1610, gearbox: 'CVT', tire: '225/55R18',
      economy: 13.2, engine: turbo }),
  ],
}
