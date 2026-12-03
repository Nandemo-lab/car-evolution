// Honda's archived twelve-column 2018 matrix and post-June-2020 6BA matrix.
// Each column has its own type, seating, vehicle weight and measured cycle.
const before = 'https://www.honda.co.jp/auto-archive/cr-v/2020/common/pdf/crv_spec_list.pdf#page=1'
const after = 'https://www.honda.co.jp/auto-archive/cr-v/2022/common/pdf/crv_spec_list.pdf#page=1'
const release = 'https://global.honda/jp/news/2020/4200618-cr-v.html'
const row = (era, trim, drive, seats, weight, economy, hybrid = false) => {
  const revised = era === '202006'
  const name = hybrid ? 'HYBRID EX・Masterpiece' : trim
  const code = hybrid ? `6AA-RT${drive === 'FF' ? '5' : '6'}` : `${revised ? '6BA' : 'DBA'}-RW${drive === 'FF' ? '1' : '2'}`
  const label = revised ? '2020年6月 改良型' : `${hybrid ? '2018年11月' : '2018年8月'}`
  const cycle = revised || hybrid ? 'WLTC' : 'JC08'
  const result = {
    id: `honda-phase47-crv-${era}-${trim.toLowerCase().replaceAll('・', '-').replaceAll(' ', '-')}-${drive.toLowerCase()}-${seats}`,
    grade: `${label} ${name}・${drive}・${seats}人乗り・${hybrid ? '電気式CVT' : 'CVT'}（標準仕様）`,
    code, length: 4605, width: 1855, height: drive === 'FF' ? 1680 : 1690,
    wheelbase: 2660, turningRadius: 5.5, seats, weight, drive,
    powertrain: hybrid ? 'LFB 1.993L i-MMD ハイブリッド・電気式CVT' : 'L15B 1.496L ガソリンターボ・CVT',
    source: revised ? after : before,
    sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / ${weight}kg / ${cycle}${economy === null ? ' 記載なし' : ` ${economy.toFixed(1)}`}`,
    sourceCondition: `${revised ? '2020年6月改良型・2022年12月終了時' : '2018年発売型・2020年5月終了時'}の主要諸元表。標準装備重量を採用し、JC08とWLTCは混同しない。`,
  }
  if (revised) result.releaseSource = release
  if (economy !== null) result.fuelEconomy = { cycle, kmPerL: economy }
  return result
}

export const phase47HondaCrv20182020Specs = {
  'cr-v:4': [
    row('201811', 'HYBRID EX・Masterpiece', 'FF', 5, 1650, 21.2, true),
    row('201811', 'HYBRID EX・Masterpiece', '4WD', 5, 1700, 20.2, true),
    row('201808', 'EX・Masterpiece', 'FF', 5, 1560, 15.4),
    row('201808', 'EX・Masterpiece', 'FF', 7, 1630, null),
    row('201808', 'EX・Masterpiece', '4WD', 5, 1610, 15.0),
    row('201808', 'EX・Masterpiece', '4WD', 7, 1680, 14.6),
    row('202006', 'EX', 'FF', 5, 1520, 14.2),
    row('202006', 'EX', 'FF', 7, 1590, 14.2),
    row('202006', 'EX', '4WD', 5, 1570, 13.6),
    row('202006', 'EX', '4WD', 7, 1640, 13.6),
    row('202006', 'EX・Masterpiece', 'FF', 5, 1560, 14.2),
    row('202006', 'EX・Masterpiece', 'FF', 7, 1630, 14.2),
    row('202006', 'EX・Masterpiece', '4WD', 5, 1610, 13.6),
    row('202006', 'EX・Masterpiece', '4WD', 7, 1680, 13.6),
  ],
}
