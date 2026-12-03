// Mazda CX-5 November 2019 technical information, gasoline p.2 / diesel p.3.
// Each row denotes the base grade's stated tire, gearbox and drivetrain; no
// bracketed sunroof or i-ELOOP option weights are carried into this matrix.
const pdf = page => `https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_201911.pdf#page=${page}`
const row = (variant, grade, code, drive, gearbox, tire, weight, economy, engine) => ({
  id: `mazda-phase46-cx5-201911-${variant}`,
  grade: `2019年11月 ${grade}・${drive}・${gearbox}・${tire}インチタイヤ・5人乗り（同月版の標準仕様）`,
  code, length: 4545, width: 1840, height: 1690, wheelbase: 2700,
  turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: `${engine}・${gearbox}${grade.startsWith('XD') ? '（軽油）' : '（ガソリン）'}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: pdf(grade.startsWith('XD') ? 3 : 2),
  sourceTableColumn: `${grade} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / ${gearbox} / ${tire}インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
  sourceCondition: `2019年11月主要諸元。${tire}インチタイヤ装着車の車両重量、WLTC総合燃費。オプション装着時の括弧・角括弧内の値を除く。`,
})

export const phase46MazdaCx52019Specs = {
  'cx-5:0': [
    row('20s-ff-at-17', '20S', '6BA-KFEP', 'FF', '6EC-AT', 17, 1520, 14.6, 'PE-VPS 1.997L SKYACTIV-G 2.0'),
    row('20s-ff-at-19', '20S', '6BA-KFEP', 'FF', '6EC-AT', 19, 1530, 14.6, 'PE-VPS 1.997L SKYACTIV-G 2.0'),
    row('25s-awd-at-17', '25S', '6BA-KF5P', '4WD', '6EC-AT', 17, 1610, 13.0, 'PY-RPS 2.488L SKYACTIV-G 2.5'),
    row('25s-awd-at-19', '25S', '6BA-KF5P', '4WD', '6EC-AT', 19, 1620, 13.0, 'PY-RPS 2.488L SKYACTIV-G 2.5'),
    row('25s-l-ff-at-17', '25S L Package', '6BA-KF5P', 'FF', '6EC-AT', 17, 1550, 13.8, 'PY-RPS 2.488L SKYACTIV-G 2.5'),
    row('25s-l-ff-at-19', '25S L Package', '6BA-KF5P', 'FF', '6EC-AT', 19, 1560, 13.8, 'PY-RPS 2.488L SKYACTIV-G 2.5'),
    row('25t-l-ff-at-19', '25T L Package', '5BA-KF5P', 'FF', '6EC-AT', 19, 1620, 12.6, 'PY-VPTS 2.488L SKYACTIV-G 2.5T'),
    row('25t-l-awd-at-19', '25T L Package', '5BA-KF5P', '4WD', '6EC-AT', 19, 1680, 12.2, 'PY-VPTS 2.488L SKYACTIV-G 2.5T'),
    row('xd-ff-at-17', 'XD', '3DA-KF2P', 'FF', '6EC-AT', 17, 1610, 17.4, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-awd-at-17', 'XD', '3DA-KF2P', '4WD', '6EC-AT', 17, 1670, 16.6, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-ff-mt-17', 'XD', '3DA-KF2P', 'FF', '6MT', 17, 1600, 19.4, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-awd-mt-17', 'XD', '3DA-KF2P', '4WD', '6MT', 17, 1660, 18.6, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-ff-at-19', 'XD', '3DA-KF2P', 'FF', '6EC-AT', 19, 1630, 17.4, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-awd-at-19', 'XD', '3DA-KF2P', '4WD', '6EC-AT', 19, 1690, 16.6, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-ff-mt-19', 'XD', '3DA-KF2P', 'FF', '6MT', 19, 1620, 19.4, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
    row('xd-awd-mt-19', 'XD', '3DA-KF2P', '4WD', '6MT', 19, 1680, 18.6, 'SH-VPTS 2.188L SKYACTIV-D 2.2'),
  ],
}
