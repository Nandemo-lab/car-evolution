// One named manufacturer table column per record. Dates identify the official
// table's release/snapshot, not an inferred first registration year.
// Omit any field whose grade-specific column is not unambiguous.
const sources = {
  nboxOld: 'https://www.honda.co.jp/auto-archive/nbox/2017/common/pdf/nbox_spec_list.pdf',
  nbox: 'https://www.honda.co.jp/auto-archive/nbox/2023/common/pdf/nbox_spec_list.pdf',
  freedOld: 'https://www.honda.co.jp/auto-archive/freed/2024/common/pdf/freed_spec_list.pdf',
  freedFirst: 'https://www.honda.co.jp/auto-archive/freed/2016/webcatalog/performance/pdf/freed-spec-list.pdf',
  freed: 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf',
  stepwgn: 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2025/common/pdf/stepwgn_spec_list.pdf',
  stepwgnOld: 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2022/common/pdf/stepwgn_spec_list.pdf',
  vezel: 'https://www.honda.co.jp/VEZEL/common/pdf/vezel_spec_list.pdf',
  vezelOld: 'https://www.honda.co.jp/auto-archive/vezel/2021/common/pdf/vezel_spec_list.pdf',
  crv: 'https://www.honda.co.jp/CR-V/webcatalog/type/compare/',
  crvOld: 'https://www.honda.co.jp/auto-archive/cr-v/2022/common/pdf/crv_spec_list.pdf',
  cx5: 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202110.pdf',
  solio: 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/171.pdf',
  spacia: 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/86.pdf',
  hustlerOld: 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/hustler/90.pdf',
}

const snapshotMonths = new Set(['2016年8月', '2017年8月', '2021年3月', '2022年4月', '2022年12月', '2023年9月', '2024年5月', '2025年5月', '2026年11月'])
const exact = (month, source, rows) => rows.map(([id, trim, code, drive, seats, data]) => ({
  id: `phase6-${id}`,
  grade: `${month} ${trim}${snapshotMonths.has(month) ? '（諸元表時点）' : ''} ${drive === 'FF' ? '2WD' : drive}・${seats}人乗り`,
  code, drive, seats, source,
  sourceColumn: `${trim} / ${drive === 'FF' ? '2WD' : drive} / ${seats}名`,
  ...data,
}))
const wltc = kmPerL => ({ cycle: 'WLTC', kmPerL })
const jc08 = kmPerL => ({ cycle: 'JC08', kmPerL })

export const phase6CatalogSpecs = {
  // 2015年11月発表・2017年8月終了時点。装備違いの〈 〉内重量は採らない。
  'n-box:0': exact('2017年8月', sources.nboxOld, [
    ['nbox1-c-ff', 'N-BOX C', 'DBA-JF1', 'FF', 4, { length: 3395, width: 1475, height: 1780, wheelbase: 2520, weight: 950, turningRadius: 4.5, powertrain: '0.658L ガソリン', fuelEconomy: jc08(25.6) }],
    ['nbox1-c-4wd', 'N-BOX C', 'DBA-JF2', '4WD', 4, { length: 3395, width: 1475, height: 1800, wheelbase: 2520, weight: 1000, turningRadius: 4.7, powertrain: '0.658L ガソリン', fuelEconomy: jc08(23.6) }],
    ['nbox1-g-turbo-ff', 'N-BOX G・ターボLパッケージ', 'DBA-JF1', 'FF', 4, { length: 3395, width: 1475, height: 1780, wheelbase: 2520, weight: 960, turningRadius: 4.5, powertrain: '0.658L ターボガソリン', fuelEconomy: jc08(23.8) }],
    ['nbox1-g-turbo-4wd', 'N-BOX G・ターボLパッケージ', 'DBA-JF2', '4WD', 4, { length: 3395, width: 1475, height: 1800, wheelbase: 2520, weight: 1010, turningRadius: 4.7, powertrain: '0.658L ターボガソリン' }],
    ['nbox1-custom-turbo-ff', 'N-BOX Custom G・ターボLパッケージ', 'DBA-JF1', 'FF', 4, { length: 3395, width: 1475, height: 1780, wheelbase: 2520, weight: 980, turningRadius: 4.7, powertrain: '0.658L ターボガソリン', fuelEconomy: jc08(22.0) }],
    ['nbox1-custom-turbo-4wd', 'N-BOX Custom G・ターボLパッケージ', 'DBA-JF2', '4WD', 4, { length: 3395, width: 1475, height: 1800, wheelbase: 2520, weight: 1030, powertrain: '0.658L ターボガソリン', fuelEconomy: jc08(20.8) }],
  ]),
  'n-box:1': exact('2023年9月', sources.nbox, [
    ['nbox-g-ff', 'N-BOX G', '6BA-JF3', 'FF', 4, { length: 3395, width: 1475, height: 1790, wheelbase: 2520, weight: 890, powertrain: '0.658L ガソリン', fuelEconomy: wltc(21.2) }],
    ['nbox-g-4wd', 'N-BOX G', '6BA-JF4', '4WD', 4, { length: 3395, width: 1475, height: 1815, wheelbase: 2520, weight: 950, powertrain: '0.658L ガソリン', fuelEconomy: wltc(19.8) }],
    ['nbox-l-ff', 'N-BOX L', '6BA-JF3', 'FF', 4, { length: 3395, width: 1475, height: 1790, wheelbase: 2520, weight: 900, powertrain: '0.658L ガソリン' }],
    ['nbox-l-turbo-ff', 'N-BOX L・ターボ', '6BA-JF3', 'FF', 4, { length: 3395, width: 1475, height: 1790, wheelbase: 2520, weight: 920, powertrain: '0.658L ターボガソリン' }],
    ['nbox-custom-l-ff', 'N-BOX Custom L', '6BA-JF3', 'FF', 4, { length: 3395, width: 1475, height: 1790, wheelbase: 2520, weight: 910, powertrain: '0.658L ガソリン' }],
    ['nbox-custom-turbo-ff', 'N-BOX Custom L・ターボ', '6BA-JF3', 'FF', 4, { length: 3395, width: 1475, height: 1790, wheelbase: 2520, weight: 930, powertrain: '0.658L ターボガソリン' }],
  ]),
  // 2014年改良版のメーカー諸元表。旧型IMAと現行e:HEVを混同しない。
  'freed:0': exact('2016年8月', sources.freedFirst, [
    ['freed1-g-ff-6', 'FREED G', 'DBA-GB3', 'FF', 6, { length: 4215, width: 1695, height: 1715, wheelbase: 2740, powertrain: '1.5L ガソリン' }],
    ['freed1-g-4wd-6', 'FREED G', 'DBA-GB4', '4WD', 6, { length: 4215, width: 1695, height: 1745, wheelbase: 2740, powertrain: '1.5L ガソリン' }],
    ['freed1-gaero-ff-7', 'FREED Gエアロ', 'DBA-GB3', 'FF', 7, { length: 4215, width: 1695, height: 1715, wheelbase: 2740, powertrain: '1.5L ガソリン' }],
    ['freed1-hybrid-ff-6', 'FREED Hybrid ジャストセレクション', 'DAA-GP3', 'FF', 6, { length: 4215, width: 1695, height: 1715, wheelbase: 2740, powertrain: '1.5L IMAハイブリッド', fuelEconomy: jc08(21.6) }],
    ['freed1-hybrid-ff-7', 'FREED Hybrid ジャストセレクション', 'DAA-GP3', 'FF', 7, { length: 4215, width: 1695, height: 1715, wheelbase: 2740, powertrain: '1.5L IMAハイブリッド' }],
  ]),
  'freed:1': exact('2024年5月', sources.freedOld, [
    ['freed-g-ff-6', 'FREED G', '5BA-GB5', 'FF', 6, { length: 4265, width: 1695, height: 1710, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
    ['freed-g-ff-7', 'FREED G', '5BA-GB5', 'FF', 7, { length: 4265, width: 1695, height: 1710, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
    ['freed-g-4wd-6', 'FREED G', '5BA-GB6', '4WD', 6, { length: 4265, width: 1695, height: 1735, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
    ['freed-hybrid-g-ff-6', 'FREED HYBRID G', '6AA-GB7', 'FF', 6, { length: 4265, width: 1695, height: 1710, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ハイブリッド' }],
    ['freed-hybrid-g-4wd-6', 'FREED HYBRID G', '6AA-GB8', '4WD', 6, { length: 4265, width: 1695, height: 1735, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ハイブリッド' }],
    ['freed-crosstar-ff-6', 'FREED CROSSTAR', '5BA-GB5', 'FF', 6, { length: 4265, width: 1695, height: 1710, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
  ]),
  'freed:2': exact('2024年6月', sources.freed, [
    ['freed-ehev-air-ff-6', 'FREED e:HEV AIR', '6AA-GT5', 'FF', 6, { length: 4310, width: 1695, height: 1755, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ハイブリッド（e:HEV）' }],
    ['freed-ehev-airex-ff-7', 'FREED e:HEV AIR EX', '6AA-GT6', 'FF', 7, { length: 4310, width: 1695, height: 1755, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ハイブリッド（e:HEV）' }],
    ['freed-ehev-crosstar-ff-5', 'FREED e:HEV CROSSTAR', '6AA-GT7', 'FF', 5, { length: 4310, width: 1720, height: 1755, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ハイブリッド（e:HEV）' }],
    ['freed-ehev-crosstar-4wd-6', 'FREED e:HEV CROSSTAR', '6AA-GT7', '4WD', 6, { length: 4310, width: 1720, height: 1780, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ハイブリッド（e:HEV）' }],
    ['freed-air-ff-6', 'FREED AIR', '5BA-GT1', 'FF', 6, { length: 4310, width: 1695, height: 1755, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
    ['freed-airex-ff-7', 'FREED AIR EX', '5BA-GT2', 'FF', 7, { length: 4310, width: 1695, height: 1755, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
    ['freed-crosstar-ff-5', 'FREED CROSSTAR', '5BA-GT3', 'FF', 5, { length: 4310, width: 1720, height: 1755, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
    ['freed-crosstar-4wd-6', 'FREED CROSSTAR', '5BA-GT3', '4WD', 6, { length: 4310, width: 1720, height: 1780, wheelbase: 2740, turningRadius: 5.2, powertrain: '1.5L ガソリン' }],
  ]),
  // 2020年1月発表・2022年4月終了版。7人乗り、メーカーオプション非装着車。
  'stepwgn:4': exact('2022年4月', sources.stepwgnOld, [
    ['stepwgn5-g-ff', 'STEP WGN G Honda SENSING', '6BA-RP1', 'FF', 7, { length: 4690, width: 1695, height: 1840, wheelbase: 2890, weight: 1660, turningRadius: 5.4, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(13.6) }],
    ['stepwgn5-g-4wd', 'STEP WGN G Honda SENSING', '6BA-RP2', '4WD', 7, { length: 4690, width: 1695, height: 1855, wheelbase: 2890, weight: 1740, turningRadius: 5.4, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(13.0) }],
    ['stepwgn5-spada-ff', 'STEP WGN SPADA Honda SENSING', '6BA-RP3', 'FF', 7, { length: 4760, width: 1695, height: 1840, wheelbase: 2890, weight: 1680, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(13.6) }],
    ['stepwgn5-spada-4wd', 'STEP WGN SPADA Honda SENSING', '6BA-RP4', '4WD', 7, { length: 4760, width: 1695, height: 1855, wheelbase: 2890, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(13.0) }],
    ['stepwgn5-ehev-spada-ff', 'STEP WGN e:HEV SPADA G Honda SENSING', '6AA-RP5', 'FF', 7, { length: 4760, width: 1695, height: 1840, wheelbase: 2890, weight: 1790, turningRadius: 5.4, powertrain: '2.0L ハイブリッド（e:HEV）', fuelEconomy: wltc(20.0) }],
  ]),
  'stepwgn:5': exact('2025年5月', sources.stepwgn, [
    ['stepwgn-ehev-air-ff', 'STEP WGN e:HEV AIR', '6AA-RP8', 'FF', 7, { length: 4800, width: 1750, height: 1840, wheelbase: 2890, powertrain: '2.0L ハイブリッド（e:HEV）' }],
    ['stepwgn-ehev-spada-ff', 'STEP WGN e:HEV SPADA', '6AA-RP8', 'FF', 7, { length: 4830, width: 1750, height: 1840, wheelbase: 2890, powertrain: '2.0L ハイブリッド（e:HEV）' }],
    ['stepwgn-air-ff', 'STEP WGN AIR', '5BA-RP6', 'FF', 7, { length: 4800, width: 1750, height: 1840, wheelbase: 2890, powertrain: '1.5L ターボガソリン' }],
    ['stepwgn-spada-4wd', 'STEP WGN SPADA', '5BA-RP7', '4WD', 7, { length: 4830, width: 1750, height: 1855, wheelbase: 2890, powertrain: '1.5L ターボガソリン' }],
  ]),
  'vezel:0': exact('2021年3月', sources.vezelOld, [
    ['vezel1-g-ff', 'VEZEL G Honda SENSING', '6BA-RU1', 'FF', 5, { length: 4330, width: 1770, height: 1605, wheelbase: 2610, powertrain: '1.5L ガソリン' }],
    ['vezel1-g-4wd', 'VEZEL G Honda SENSING', '6BA-RU2', '4WD', 5, { length: 4330, width: 1770, height: 1605, wheelbase: 2610, powertrain: '1.5L ガソリン' }],
    ['vezel1-hybrid-ff', 'VEZEL HYBRID Honda SENSING', '6AA-RU3', 'FF', 5, { length: 4330, width: 1770, height: 1605, wheelbase: 2610, powertrain: '1.5L ハイブリッド（i-DCD）' }],
    ['vezel1-hybrid-4wd', 'VEZEL HYBRID Honda SENSING', '6AA-RU4', '4WD', 5, { length: 4330, width: 1770, height: 1605, wheelbase: 2610, powertrain: '1.5L ハイブリッド（i-DCD）' }],
    ['vezel1-touring-ff', 'VEZEL TOURING Honda SENSING', '6BA-RU1', 'FF', 5, { length: 4340, width: 1790, height: 1605, wheelbase: 2610, powertrain: '1.5L ターボガソリン' }],
  ]),
  'vezel:1': exact('2026年11月', sources.vezel, [
    ['vezel-ehev-x-ff', 'VEZEL e:HEV X', '6AA-RV5', 'FF', 5, { length: 4340, width: 1790, height: 1580, wheelbase: 2610, weight: 1350, powertrain: '1.5L ハイブリッド（e:HEV）', fuelEconomy: wltc(26.0) }],
    ['vezel-ehev-x-4wd', 'VEZEL e:HEV X', '6AA-RV6', '4WD', 5, { length: 4340, width: 1790, height: 1590, wheelbase: 2610, weight: 1430, powertrain: '1.5L ハイブリッド（e:HEV）', fuelEconomy: wltc(21.5) }],
    ['vezel-ehev-z-ff', 'VEZEL e:HEV Z', '6AA-RV5', 'FF', 5, { length: 4340, width: 1790, height: 1590, wheelbase: 2610, weight: 1380, powertrain: '1.5L ハイブリッド（e:HEV）', fuelEconomy: wltc(25.3) }],
    ['vezel-ehev-z-4wd', 'VEZEL e:HEV Z', '6AA-RV6', '4WD', 5, { length: 4340, width: 1790, height: 1590, wheelbase: 2610, weight: 1450, powertrain: '1.5L ハイブリッド（e:HEV）', fuelEconomy: wltc(21.3) }],
    ['vezel-g-4wd', 'VEZEL G', '5BA-RV4', '4WD', 5, { length: 4340, width: 1790, height: 1580, wheelbase: 2610, weight: 1320, powertrain: '1.5L ガソリン', fuelEconomy: wltc(15.0) }],
  ]),
  'cr-v:4': exact('2022年12月', sources.crvOld, [
    ['crv5-ex-ff-5', 'CR-V EX', '6BA-RW1', 'FF', 5, { length: 4605, width: 1855, height: 1680, wheelbase: 2660, weight: 1520, turningRadius: 5.5, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(14.2) }],
    ['crv5-ex-4wd-5', 'CR-V EX', '6BA-RW2', '4WD', 5, { length: 4605, width: 1855, height: 1690, wheelbase: 2660, weight: 1590, turningRadius: 5.5, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(13.6) }],
    ['crv5-ex-ff-7', 'CR-V EX', '6BA-RW1', 'FF', 7, { length: 4605, width: 1855, height: 1680, wheelbase: 2660, weight: 1570, turningRadius: 5.5, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(14.2) }],
    ['crv5-ex-4wd-7', 'CR-V EX', '6BA-RW2', '4WD', 7, { length: 4605, width: 1855, height: 1690, wheelbase: 2660, weight: 1640, turningRadius: 5.5, powertrain: '1.5L ターボガソリン', fuelEconomy: wltc(13.6) }],
    ['crv5-ehev-ex-ff-5', 'CR-V e:HEV EX', '6AA-RT5', 'FF', 5, { length: 4605, width: 1855, height: 1680, wheelbase: 2660, weight: 1610, turningRadius: 5.5, powertrain: '2.0L ハイブリッド（e:HEV）', fuelEconomy: wltc(21.2) }],
    ['crv5-ehev-ex-4wd-5', 'CR-V e:HEV EX', '6AA-RT6', '4WD', 5, { length: 4605, width: 1855, height: 1690, wheelbase: 2660, weight: 1660, turningRadius: 5.5, powertrain: '2.0L ハイブリッド（e:HEV）', fuelEconomy: wltc(20.2) }],
  ]),
  'cr-v:5': exact('2026年2月', sources.crv, [
    ['crv-ehev-rs-ff', 'CR-V e:HEV RS', '6AA-RS5', 'FF', 5, { length: 4700, width: 1865, height: 1680, weight: 1750, turningRadius: 5.5, powertrain: '2.0L ハイブリッド（e:HEV）', fuelEconomy: wltc(19.8) }],
    ['crv-ehev-rs-4wd', 'CR-V e:HEV RS', '6AA-RS6', '4WD', 5, { length: 4700, width: 1865, height: 1690, weight: 1800, turningRadius: 5.5, powertrain: '2.0L ハイブリッド（e:HEV）', fuelEconomy: wltc(18.2) }],
    ['crv-ehev-black-4wd', 'CR-V e:HEV RS BLACK EDITION', '6AA-RS6', '4WD', 5, { length: 4700, width: 1865, height: 1690, weight: 1830, turningRadius: 5.5, powertrain: '2.0L ハイブリッド（e:HEV）', fuelEconomy: wltc(18.0) }],
  ]),
  // MR31Sの2014年1月初期仕様。CVT車のみ、セットオプション非装着。
  'hustler:0': exact('2014年1月', sources.hustlerOld, [
    ['hustler1-g-cvt-ff', 'HUSTLER G CVT', 'DBA-MR31S', 'FF', 4, { length: 3395, width: 1475, height: 1665, wheelbase: 2425, turningRadius: 4.6, weight: 790, powertrain: '0.658L ガソリン', fuelEconomy: jc08(29.2) }],
    ['hustler1-g-cvt-4wd', 'HUSTLER G CVT', 'DBA-MR31S', '4WD', 4, { length: 3395, width: 1475, height: 1665, wheelbase: 2425, turningRadius: 4.6, weight: 840, powertrain: '0.658L ガソリン', fuelEconomy: jc08(28.0) }],
    ['hustler1-gturbo-cvt-ff', 'HUSTLER Gターボ CVT', 'DBA-MR31S', 'FF', 4, { length: 3395, width: 1475, height: 1665, wheelbase: 2425, turningRadius: 4.6, weight: 810, powertrain: '0.658L ターボガソリン', fuelEconomy: jc08(26.8) }],
    ['hustler1-gturbo-cvt-4wd', 'HUSTLER Gターボ CVT', 'DBA-MR31S', '4WD', 4, { length: 3395, width: 1475, height: 1665, wheelbase: 2425, turningRadius: 4.6, weight: 860, powertrain: '0.658L ターボガソリン', fuelEconomy: jc08(25.0) }],
  ]),
  'cx-5:0': exact('2021年11月', sources.cx5, [
    ['cx5-20s-smart-ff', 'CX-5 20S Smart Edition 17インチ', '6BA-KFEP', 'FF', 5, { length: 4575, width: 1845, height: 1690, wheelbase: 2700, turningRadius: 5.5, weight: 1540, powertrain: '2.0L ガソリン', fuelEconomy: wltc(14.6) }],
    ['cx5-20s-proactive-ff', 'CX-5 20S Proactive 19インチ', '6BA-KFEP', 'FF', 5, { length: 4575, width: 1845, height: 1690, wheelbase: 2700, turningRadius: 5.5, weight: 1550, powertrain: '2.0L ガソリン', fuelEconomy: wltc(14.6) }],
    ['cx5-20s-fieldjourney-4wd', 'CX-5 20S Field Journey', '6BA-KFEP', '4WD', 5, { length: 4575, width: 1845, height: 1690, wheelbase: 2700, turningRadius: 5.5, powertrain: '2.0L ガソリン' }],
    ['cx5-25s-black-ff', 'CX-5 25S Black Tone Edition', '6BA-KF5P', 'FF', 5, { length: 4575, width: 1845, height: 1690, wheelbase: 2700, turningRadius: 5.5, powertrain: '2.5L ガソリン' }],
    ['cx5-25s-lpackage-4wd', 'CX-5 25S L Package', '6BA-KF5P', '4WD', 5, { length: 4575, width: 1845, height: 1690, wheelbase: 2700, turningRadius: 5.5, powertrain: '2.5L ガソリン' }],
  ]),
  'solio:1': exact('2011年1月', sources.solio, [
    ['solio-g-ff', 'SOLIO G', 'DBA-MA15S', 'FF', 5, { length: 3710, width: 1620, height: 1765, wheelbase: 2450, turningRadius: 5.0, weight: 1000, powertrain: '1.242L ガソリン', fuelEconomy: jc08(20.0) }],
    ['solio-x-ff', 'SOLIO X', 'DBA-MA15S', 'FF', 5, { length: 3710, width: 1620, height: 1765, wheelbase: 2450, turningRadius: 5.0, weight: 1030, powertrain: '1.242L ガソリン', fuelEconomy: jc08(20.0) }],
    ['solio-x-4wd', 'SOLIO X', 'DBA-MA15S', '4WD', 5, { length: 3710, width: 1620, height: 1765, wheelbase: 2450, turningRadius: 5.0, weight: 1080, powertrain: '1.242L ガソリン', fuelEconomy: jc08(18.8) }],
    ['solio-s-ff', 'SOLIO S', 'DBA-MA15S', 'FF', 5, { length: 3710, width: 1620, height: 1765, wheelbase: 2450, turningRadius: 5.0, weight: 1040, powertrain: '1.242L ガソリン', fuelEconomy: jc08(20.0) }],
    ['solio-s-4wd', 'SOLIO S', 'DBA-MA15S', '4WD', 5, { length: 3710, width: 1620, height: 1765, wheelbase: 2450, turningRadius: 5.0, weight: 1090, powertrain: '1.242L ガソリン', fuelEconomy: jc08(18.0) }],
  ]),
  'spacia:1': exact('2017年12月', sources.spacia, [
    ['spacia-x-ff', 'SPACIA HYBRID X 標準装備', 'DAA-MK53S', 'FF', 4, { length: 3395, width: 1475, height: 1785, wheelbase: 2460, weight: 870, powertrain: '0.658L マイルドハイブリッド', fuelEconomy: jc08(28.2) }],
    ['spacia-x-4wd', 'SPACIA HYBRID X 標準装備', 'DAA-MK53S', '4WD', 4, { length: 3395, width: 1475, height: 1785, wheelbase: 2460, weight: 920, powertrain: '0.658L マイルドハイブリッド', fuelEconomy: jc08(26.4) }],
    ['spacia-g-ff', 'SPACIA HYBRID G 標準装備', 'DAA-MK53S', 'FF', 4, { length: 3395, width: 1475, height: 1785, wheelbase: 2460, weight: 850, powertrain: '0.658L マイルドハイブリッド', fuelEconomy: jc08(30.0) }],
    ['spacia-g-4wd', 'SPACIA HYBRID G 標準装備', 'DAA-MK53S', '4WD', 4, { length: 3395, width: 1475, height: 1785, wheelbase: 2460, weight: 900, powertrain: '0.658L マイルドハイブリッド', fuelEconomy: jc08(26.4) }],
  ]),
}

export const phase6SourceTables = sources
