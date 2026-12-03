// Honda's 2023 press table fixes five types and FF/4WD in separate columns.
// N-BOX's maker-option maximum weights and the JC08 rows are intentionally
// excluded: these records use the standard weight and WLTC values only.
const hondaSource = 'https://www.honda.co.jp/factbook/auto/nbox/202310/4231005-n-box.pdf#page=37'
const honda = (trim, drive, weight, economy, radius, turbo, column) => ({
  id: `honda-202310-nbox-phase30-${column}-${drive.toLowerCase()}`,
  grade: `2023年10月 ${trim}・${drive}・CVT・4人乗り（発売時標準装備）`,
  code: drive === 'FF' ? '6BA-JF5' : '6BA-JF6',
  length: 3395, width: 1475, height: drive === 'FF' ? 1790 : 1815,
  wheelbase: 2520, ...(radius === undefined ? {} : { turningRadius: radius }),
  seats: 4, weight, drive,
  powertrain: `S07B 0.658L ガソリン${turbo ? 'ターボ' : ''}・CVT`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: hondaSource,
  sourceColumn: `${trim} / ${drive} / ${drive === 'FF' ? '6BA-JF5' : '6BA-JF6'} / 4 / ${column} / standard`,
})

// Mazda's seven launch columns are individually named. The registration
// prefixes are from Mazda's official recall type table, not guessed from the
// drivetrain. The 2012 release has no turning-radius column.
const mazdaSource = 'https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html'
const mazdaCodeSource = 'https://www2.mazda.co.jp/service/recall/ima/20151203113/'
const mazda = (trim, drive, weight, economy, engine, column) => ({
  id: `mazda-201202-cx5-phase30-${column}`,
  grade: `2012年2月 ${trim} SKYACTIV-${engine === 'PE-VPS' ? 'G 2.0' : 'D 2.2'}・${drive}・6EC-AT・5人乗り（発売時標準装備）`,
  code: engine === 'PE-VPS' ? (drive === 'FF' ? 'DBA-KEEFW' : 'DBA-KEEAW') :
    (drive === 'FF' ? 'LDA-KE2FW' : 'LDA-KE2AW'),
  length: 4540, width: 1840, height: 1705, wheelbase: 2700,
  seats: 5, weight, drive,
  powertrain: engine === 'PE-VPS' ? 'PE-VPS 1.997L ガソリン・SKYACTIV-DRIVE 6EC-AT' :
    'SH-VPTS 2.188L ディーゼルターボ・SKYACTIV-DRIVE 6EC-AT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: mazdaSource, codeSource: mazdaCodeSource,
  sourceColumn: `${trim} / ${drive === 'FF' ? '2WD（FF）' : drive} / 6EC-AT / ${weight}kg / JC08 ${economy.toFixed(1)}`,
})

export const phase30HondaMazdaContrastSpecs = {
  'n-box:2': [
    honda('N-BOX スロープ', '4WD', 1020, 19.1, 4.8, false, 'slope'),
    honda('N-BOX CUSTOM', 'FF', 920, 21.5, 4.5, false, 'custom'),
    honda('N-BOX CUSTOM', '4WD', 980, 19.4, 4.8, false, 'custom'),
    honda('N-BOX CUSTOM スロープ', '4WD', 1030, 19.0, undefined, false, 'custom-slope'),
  ],
  'cx-5:2': [
    mazda('20C', 'FF', 1460, 16.0, 'PE-VPS', '20c-ff'),
    mazda('XD L Package', 'FF', 1530, 18.6, 'SH-VPTS', 'xd-l-ff'),
    mazda('XD L Package', '4WD', 1620, 18.0, 'SH-VPTS', 'xd-l-4wd'),
  ],
}
