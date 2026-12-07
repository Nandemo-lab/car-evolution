// 2020 May Mazda manufacturer diesel matrix: the 140 kW/190 PS revision.
// December 2020 and November 2021 changed the power/fuel figures, so this
// period is intentionally separate from their rows. No optional sunroof or
// i-ELOOP values are mixed into the standard specification.
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202004.pdf'
const smartRelease = 'https://newsroom.mazda.com/ja/publicity/release/2020/202005/200528a.html'
const earlierRelease = 'https://newsroom.mazda.com/ja/publicity/release/2019/201912/191212a.html'

const row = ({ trim, drive, transmission, tire, weight, economy }) => ({
  id: `mazda-phase-r-202005-cx5-xd-${trim.toLowerCase().replace(/[^a-z]+/g, '-')}-${drive.toLowerCase()}-${transmission === '6MT' ? 'mt' : 'at'}`,
  grade: `2020年5月 CX-5 XD${trim === 'Base' ? '' : ` ${trim}`}・${drive === 'FF' ? '2WD' : '4WD'}・${transmission}・${tire}インチ・5人乗り（2020年5月諸元）`,
  code: '3DA-KF2P', length: 4545, width: 1840, height: 1690,
  wheelbase: 2700, turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: `SH-VPTS 2.188L SKYACTIV-D 2.2 ディーゼルターボ（軽油）・140kW/190PS・${transmission}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  tireSize: tire === 17 ? '225/65R17' : '225/55R19',
  source: `${source}#page=2`, equipmentSource: `${source}#page=3`,
  ...(trim === 'Smart Edition' ? { releaseSource: smartRelease } :
    trim === 'Silk Beige Selection' ? { releaseSource: earlierRelease } : {}),
  sourceTableColumn: `XD${trim === 'Base' ? '' : ` ${trim}`} / ${drive === 'FF' ? '2WD' : '4WD'} / 3DA-KF2P / 5 / ${transmission} / ${tire}インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
  sourceCondition: `マツダ2020年5月版主要諸元・装備列。${trim === 'Silk Beige Selection' ? 'Silk Beige SelectionはProactiveベースの特別仕様車で19インチATのみ。' : trim === 'Exclusive Mode' ? 'Exclusive ModeはL Packageベースで同じ機械諸元だが装備は異なる。' : trim === 'Smart Edition' ? 'Smart Editionは5月28日に追加販売、ベースXDと装備を分ける。' : ''}サンルーフやi-ELOOP等のメーカーオプション装着時重量は除外。12月改良後の200PS車と区別する。`,
})

const matrix = [
  // 17-inch standard: XD and Smart Edition each have 2WD/4WD AT and MT.
  ['Base', 17, true],
  ['Smart Edition', 17, true],
  // 19-inch standard: Proactive and L Package each have AT and MT.
  ['Proactive', 19, true],
  ['L Package', 19, true],
  // Official equipment matrix distinguishes these special editions.
  ['Silk Beige Selection', 19, false],
  ['Exclusive Mode', 19, true],
]

export const phaseRMazdaCx52020XdMatrixSpecs = {
  'cx-5:0': matrix.flatMap(([trim, tire, hasMt]) => (hasMt ? ['6EC-AT', '6MT'] : ['6EC-AT']).flatMap(transmission =>
    ['FF', '4WD'].map(drive => {
      const mt = transmission === '6MT'
      const ff = drive === 'FF'
      return row({ trim, tire, transmission, drive,
        weight: (tire === 17 ? 1610 : 1630) + (ff ? 0 : 60) - (mt ? 10 : 0),
        economy: mt ? (ff ? 19.4 : 18.6) : (ff ? 17.4 : 16.6),
      })
    }))),
}
