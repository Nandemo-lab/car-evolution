// 2021年11月現在のメーカー主要諸元表、12月上旬発売予定の大幅改良。
// 17/19インチ列・2WD/4WD列を交差させず、無装着時の重量を記録。
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202110.pdf#page=1'
const releaseSource = 'https://newsroom.mazda.com/ja/publicity/release/2021/202111/211108a.html'

const row = (id, name, engine, drive, weight, economy, tire, condition) => ({
  id: `mazda-phase-s-202112-cx5-${id}`,
  grade: `2021年12月 CX-5 ${name}・${drive === 'FF' ? '2WD' : '4WD'}・6EC-AT・5人乗り（${tire}インチ）`,
  code: engine === '20S' ? '6BA-KFEP' : engine === '25S' ? '6BA-KF5P' : '3DA-KF2P',
  length: 4575, width: 1845, height: 1690, wheelbase: 2700,
  turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: engine === '20S' ? 'PE-VPS 1.997L SKYACTIV-G 2.0・6EC-AT' : engine === '25S' ? 'PY-RPS 2.488L SKYACTIV-G 2.5・6EC-AT' : 'SH-VPTS 2.188L SKYACTIV-D 2.2・6EC-AT（軽油）',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: engine === 'XD' ? source.replace('#page=1', '#page=2') : source, releaseSource,
  sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${engine === '20S' ? '6BA-KFEP' : engine === '25S' ? '6BA-KF5P' : '3DA-KF2P'} / 5 / 2021年12月`,
  sourceCondition: `2021年11月版メーカー諸元表の${tire}インチタイヤ装着車列。サンルーフ等の追加装着時重量は含まない。${condition}`,
})

export const phaseSMazdaCx52021FaceliftSpecs = {
  'cx-5:0': [
    row('20s-smart-ff', '20S Smart Edition', '20S', 'FF', 1540, 14.6, 17, '同じ2WDでもProactiveの19インチ1550kgと分ける。'),
    row('20s-smart-4wd', '20S Smart Edition', '20S', '4WD', 1600, 14.0, 17, '2WDの1540kgと同じ車両重量にしない。'),
    row('25s-lpackage-ff', '25S L Package', '25S', 'FF', 1590, 13.8, 19, '2.0L 20Sと2.5L 25Sの燃料条件を分ける。'),
    row('25s-lpackage-4wd', '25S L Package', '25S', '4WD', 1650, 13.0, 19, '2WDと4WDのWLTC値を混同しない。'),
    row('xd-smart-ff-at', 'XD Smart Edition', 'XD', 'FF', 1630, 17.4, 17, 'XDの6MTは異なる重量・燃費列。6EC-ATと軽油の条件を固定する。'),
    row('xd-smart-4wd-at', 'XD Smart Edition', 'XD', '4WD', 1690, 16.6, 17, '同グレード2WDの1630kg・WLTC17.4km/Lとは分ける。'),
  ],
}
