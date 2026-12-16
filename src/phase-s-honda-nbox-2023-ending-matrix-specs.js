// Honda's 2021-12 announcement, archived at the 2023-09 model end.
// Each row is a standard mass column of the archived manufacturer table.
// Maximum mass with optional equipment must not be substituted here.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2021/4211216-n-box.html'

const columns = [
  ['N-BOX G', 'bench', 890, 950, false],
  ['N-BOX L', 'bench', 900, 960, false],
  ['N-BOX L・ターボ', 'bench', 920, 980, true],
  ['N-BOX EX', 'super-slide', 930, 1000, false],
  ['N-BOX EX・ターボ', 'super-slide', 950, 1010, true],
  ['N-BOX G・スロープ', 'slope 2060mm', 950, 1010, false],
  ['N-BOX L・スロープ', 'slope 2060mm', 960, 1020, false],
  ['N-BOX L・ターボ・スロープ', 'slope 2060mm', 980, 1030, true],
  ['N-BOX Custom L', 'bench', 910, 980, false],
  ['N-BOX Custom L・ターボ', 'bench', 930, 990, true],
  ['N-BOX Custom EX', 'super-slide', 940, 1000, false],
  ['N-BOX Custom EX・ターボ', 'super-slide', 960, 1020, true],
  ['N-BOX Custom L・スロープ', 'slope 2060mm', 970, 1030, false],
]

// Earlier verified rows already represent five columns of this same PDF.
// Custom EX 4WD has the same standard measured configuration as N-BOX EX
// 4WD; only one such physical specification is counted in this matrix.
const previouslyVerified = new Set([
  'N-BOX EX・ターボ|FF', 'N-BOX EX・ターボ|4WD',
  'N-BOX Custom L・スロープ|FF', 'N-BOX Custom L・スロープ|4WD',
  'N-BOX Custom L|4WD', 'N-BOX Custom EX|4WD',
  // The following older-model entries already share the same standard
  // measured configuration. New year labels are not new specifications.
  'N-BOX L|FF', 'N-BOX L|4WD', 'N-BOX L・ターボ|4WD',
  'N-BOX EX|FF', 'N-BOX EX|4WD',
  'N-BOX G・スロープ|FF', 'N-BOX G・スロープ|4WD',
  'N-BOX L・スロープ|FF', 'N-BOX L・スロープ|4WD',
  'N-BOX L・ターボ・スロープ|FF', 'N-BOX L・ターボ・スロープ|4WD',
  'N-BOX Custom L|FF', 'N-BOX Custom L・ターボ|FF',
  'N-BOX Custom L・ターボ|4WD', 'N-BOX Custom EX|FF',
  'N-BOX Custom EX・ターボ|FF', 'N-BOX Custom EX・ターボ|4WD',
])

const columnKeys = [
  'g', 'l', 'l-turbo', 'ex', 'ex-turbo', 'g-slope', 'l-slope',
  'l-turbo-slope', 'custom-l', 'custom-l-turbo', 'custom-ex',
  'custom-ex-turbo', 'custom-l-slope',
]

export const phaseSHondaNbox2023EndingMatrixSpecs = {
  'n-box:1': columns.flatMap(([name, seatType, ffMass, awdMass, turbo], column) =>
    ['FF', '4WD'].filter(drive => !previouslyVerified.has(`${name}|${drive}`)).map(drive => {
      const ff = drive === 'FF'
      const code = ff ? '6BA-JF3' : '6BA-JF4'
      const weight = ff ? ffMass : awdMass
      const economy = turbo ? (ff ? 20.2 : 19.0) : (ff ? 21.2 : 19.8)
      const powertrain = turbo ? 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト' : 'S07B 0.658L ガソリン・CVT'
      return {
        id: `honda-202112-nbox-${columnKeys[column]}-${ff ? 'ff' : '4wd'}-phase-s`,
        grade: `2021年12月 ${name}・${drive}・${turbo ? 'CVT＋パドルシフト' : 'CVT'}・4人乗り（2023年9月終了モデル、${seatType}）`,
        code, length: 3395, width: 1475, height: ff ? 1790 : 1815,
        wheelbase: 2520, turningRadius: ff ? 4.5 : 4.7,
        seats: 4, weight, drive, powertrain,
        fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
        source, releaseSource,
        sourceTableColumn: `${name} / ${ff ? '2WD' : '4WD'} / ${code} / 4 / 2023年9月終了モデル ${column + 1}列 / ${seatType} / standard ${weight}kg / WLTC ${economy.toFixed(1)}`,
        sourceCondition: `Honda保存版主要諸元表の${column + 1}列。標準車両重量で比較。${seatType.startsWith('slope') ? 'スロープ仕様は室内長2060mm、一般仕様は2240mm。' : seatType === 'super-slide' ? '助手席スーパースライドシート仕様。' : 'ベンチシート仕様。'}2023年9月は保存版の終了時点であり新発売日ではない。`,
      }
    })),
}
