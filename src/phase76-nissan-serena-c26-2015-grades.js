// Nissan's November 2015 C26 catalogue and individual grade details.
// 2013 introduction, 2015 safety revision, and 2016 C27 are distinct dates.
const source = 'https://history.nissan.co.jp/SERENA/C26/1312/PDF/serena_specification.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/151125-01-j'

const row = ({ trim, drive, code, length, width, height, weight, radius, economy, engine, gradeId, suffix, condition }) => ({
  id: `nissan-201511-serena-c26-${suffix}`,
  grade: `2015年11月 ${trim} ${drive}・8人乗り（改良後、メーカーオプション非装着）`,
  code, length, width, height, wheelbase: 2860, turningRadius: radius,
  seats: 8, weight, drive, powertrain: engine === 'mild'
    ? 'MR20DD 1.997L ガソリン＋SM23モーター・S-HYBRID・CVT'
    : 'MR20DD 1.997L ガソリン・CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
  ...(gradeId ? { gradeSource: `https://history.nissan.co.jp/SERENA/C26/1312/c261011g${gradeId}.html?gradeID=G${gradeId}&model=SERENA` } : {}),
  sourceTableColumn: `${trim} / ${drive} / ${code} / 8 / November 2015 no options`,
  sourceCondition: `2015年11月版の標準重量とJC08。${condition}`,
})

export const phase76NissanSerenaC262015Grades = {
  'serena:3': [
    row({ trim: 'ハイウェイスター S エディション', drive: '2WD', code: 'DBA-FPC26', length: 4770, width: 1735, height: 1865, weight: 1630, radius: 5.5, economy: 13.8, engine: 'gas', suffix: 'hs-s-edition-ff', condition: '2015年11月追加、20Sベース。20Sとは車体幅が40mm大きい。' }),
    row({ trim: 'ハイウェイスター S エディション', drive: '4WD', code: 'DBA-FNPC26', length: 4770, width: 1735, height: 1875, weight: 1720, radius: 5.5, economy: 12.6, engine: 'gas', suffix: 'hs-s-edition-4wd', condition: '2015年11月追加、20Sベース。2WDより全高10mm高い。' }),
    row({ trim: 'ハイウェイスター S-HYBRID', drive: '2WD', code: 'DAA-HFC26', length: 4770, width: 1735, height: 1865, weight: 1650, radius: 5.5, economy: 16.0, engine: 'mild', gradeId: '25', suffix: 'hs-shybrid-ff', condition: '標準諸元5.5m／JC08 16.0km/L。195/60R16タイヤ＆16インチアルミ装着時は5.7m、メーカーオプションで1660kg以上ならJC08 15.4km/L。' }),
    row({ trim: '20G', drive: '4WD', code: 'DBA-NC26', length: 4685, width: 1695, height: 1875, weight: 1730, radius: 5.5, economy: 13.6, engine: 'gas', gradeId: '07', suffix: '20g-4wd', condition: '標準195/65R15。1770kg以上のオプション装着時はJC08 12.8km/L。' }),
  ],
}
