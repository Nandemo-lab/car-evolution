// Mazda May 2023 CX-5 specification pages 1–2. Tire-size rows are separate
// measured configurations. Shared grade/drive/weight rows already in the
// catalog are intentionally omitted.
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf'
const row = ({ trim, drive, weight, economy, gearbox = '6EC-AT', engine, tire, page, column }) => ({
  id: `mazda-202305-cx5-phase41-${column}`,
  grade: `2023年5月 ${trim}・${drive}・${gearbox}・${tire}インチタイヤ装着車・5人乗り（同月時点の仕様）`,
  code: engine === 'diesel' ? '3DA-KF2P' : '6BA-KFEP',
  length: 4575, width: 1845, height: 1690, wheelbase: 2700,
  turningRadius: 5.5, seats: 5, weight, drive,
  powertrain: engine === 'diesel'
    ? `SH-VPTS 2.188L SKYACTIV-D 2.2 ディーゼルターボ・${gearbox}`
    : `PE-VPS 1.997L SKYACTIV-G 2.0 ガソリン・${gearbox}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source: `${source}#page=${page}`,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${engine === 'diesel' ? '3DA-KF2P' : '6BA-KFEP'} / 5 / ${gearbox} / ${tire}インチ / ${weight}kg / WLTC ${economy.toFixed(1)}`,
  sourceCondition: '2023年5月現在のマツダ主要諸元。標準タイヤまたは表に明記されたタイヤ装着時の車両重量とWLTC総合値。',
})

export const phase41MazdaCx5Specs = {
  'cx-5:0': [
    row({ trim: '20S Proactive', drive: 'FF', weight: 1550, economy: 14.6, engine: 'gas', tire: 19, page: 1, column: '20s-proactive-ff-19' }),
    row({ trim: '20S Proactive', drive: '4WD', weight: 1610, economy: 14.0, engine: 'gas', tire: 19, page: 1, column: '20s-proactive-4wd-19' }),
    row({ trim: 'XD Smart Edition', drive: 'FF', weight: 1620, economy: 19.5, gearbox: '6MT', engine: 'diesel', tire: 17, page: 2, column: 'xd-smart-ff-mt-17' }),
    row({ trim: 'XD Smart Edition', drive: '4WD', weight: 1680, economy: 18.7, gearbox: '6MT', engine: 'diesel', tire: 17, page: 2, column: 'xd-smart-4wd-mt-17' }),
    row({ trim: 'XD Proactive', drive: 'FF', weight: 1650, economy: 17.4, engine: 'diesel', tire: 19, page: 2, column: 'xd-proactive-ff-at-19' }),
    row({ trim: 'XD Proactive', drive: '4WD', weight: 1710, economy: 16.6, engine: 'diesel', tire: 19, page: 2, column: 'xd-proactive-4wd-at-19' }),
    row({ trim: 'XD Proactive', drive: 'FF', weight: 1640, economy: 19.5, gearbox: '6MT', engine: 'diesel', tire: 19, page: 2, column: 'xd-proactive-ff-mt-19' }),
    row({ trim: 'XD Proactive', drive: '4WD', weight: 1700, economy: 18.7, gearbox: '6MT', engine: 'diesel', tire: 19, page: 2, column: 'xd-proactive-4wd-mt-19' }),
  ],
}
