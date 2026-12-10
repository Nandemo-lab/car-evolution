// 2020年改良でTouring/X-BREAKが2.5Lから2.0L e-BOXERへ変更。
// SUBARU公式の発売資料と日付つきU-Carグレード票を併用する。
const catalog = catId => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catId}`
const release2018 = 'https://www.subaru.co.jp/press/news/2018_06_20_5987/'
const release2020 = 'https://www.subaru.co.jp/press/news/2020_10_22_9106/'

const row = ({ catId, month, grade, code, height, weight, powertrain, fuel, tank }) => ({
  id: `subaru-phase-r-forester-sk-${catId}`,
  grade: `${month} ${grade}・CVT・フルタイム4WD・5人乗り`,
  code, length: 4625, width: 1815, height, wheelbase: 2670,
  turningRadius: 5.4, seats: 5, weight, drive: '4WD', powertrain,
  tireSize: '225/60R17', fuelEconomy: { cycle: 'JC08', kmPerL: fuel },
  source: catalog(catId), releaseSource: month.startsWith('2018') ? release2018 : release2020,
  sourceCondition: `SUBARU公式U-Carの${month}発売グレード票。燃料タンク${tank}L。燃費はJC08で現行WLTCと直接比較しない。掲載画像は他グレードの可能性がある。`,
})

export const phaseRSubaruForesterSk20182020Specs = {
  'forester:4': [
    row({ catId: 10116363, month: '2018年7月', grade: 'Touring 2.5L', code: '5BA-SK9',
      height: 1715, weight: 1520, powertrain: 'FB25 2.498L 水平対向4気筒レギュラーガソリン・CVT', fuel: 14.6, tank: 63 }),
    row({ catId: 10116369, month: '2018年7月', grade: 'X-BREAK 2.5L', code: '5BA-SK9',
      height: 1730, weight: 1530, powertrain: 'FB25 2.498L 水平対向4気筒レギュラーガソリン・CVT', fuel: 14.6, tank: 63 }),
    row({ catId: 10132241, month: '2020年10月', grade: 'Touring e-BOXER 2.0L', code: '5AA-SKE',
      height: 1715, weight: 1620, powertrain: 'FB20 1.995L 水平対向4気筒レギュラーガソリン＋モーター・e-BOXER・CVT', fuel: 18.6, tank: 48 }),
    row({ catId: 10132244, month: '2020年10月', grade: 'X-BREAK e-BOXER 2.0L', code: '5AA-SKE',
      height: 1730, weight: 1630, powertrain: 'FB20 1.995L 水平対向4気筒レギュラーガソリン＋モーター・e-BOXER・CVT', fuel: 18.6, tank: 48 }),
  ],
}
