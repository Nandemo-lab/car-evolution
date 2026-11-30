// Each row corresponds to one column of a Suzuki archived grade table.
// Source columns are explicit because a single official PDF covers several
// grades and both drive configurations. Optional equipment is not assumed.
const smile = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonr/77.pdf'
const hustler = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/hustler/206.pdf'
const spacia = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf'
const solio = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/207.pdf'
const economy = kmPerL => ({ cycle: 'WLTC', kmPerL })
const column = (name, drive, symbol) => `${name} / ${drive === 'FF' ? '2WD' : drive} / ${symbol}`

// All rows use the sales launch month, while PDFs supply the exact grade
// column. The 2023 Spacia HYBRID G 2WD 850 kg is the base, without its
// separately footnoted optional package (the 4WD value is 910 kg).
export const suzukiCatalogSpecs = {
  'wagon-r-smile:0': [
    { id: '2021-hybrid-x-ff', grade: '2021年8月 HYBRID X 2WD', code: '5AA-MX91S', length: 3395, width: 1475, height: 1695, wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 870, drive: 'FF', powertrain: '0.657L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(25.1), source: smile, doorSource: smile, sourceColumn: column('HYBRID X', 'FF', 'SBXB') },
    { id: '2021-hybrid-x-4wd', grade: '2021年8月 HYBRID X 4WD', code: '5AA-MX91S', length: 3395, width: 1475, height: 1695, wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 920, drive: '4WD', powertrain: '0.657L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(23.6), source: smile, doorSource: smile, sourceColumn: column('HYBRID X', '4WD', 'SBXP') },
    { id: '2021-g-ff', grade: '2021年8月 G 2WD', code: '5BA-MX81S', length: 3395, width: 1475, height: 1695, wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 840, drive: 'FF', powertrain: '0.657L ガソリン', slidingDoors: true, fuelEconomy: economy(23.9), source: smile, doorSource: smile, sourceColumn: column('G', 'FF', 'SBGE') },
    { id: '2021-g-4wd', grade: '2021年8月 G 4WD', code: '5BA-MX81S', length: 3395, width: 1475, height: 1695, wheelbase: 2460, turningRadius: 4.4, seats: 4, weight: 890, drive: '4WD', powertrain: '0.657L ガソリン', slidingDoors: true, fuelEconomy: economy(22.5), source: smile, doorSource: smile, sourceColumn: column('G', '4WD', 'SBGQ') },
  ],
  'hustler:1': [
    { id: '2020-x-turbo-ff', grade: '2020年1月 HYBRID Xターボ 2WD', code: '4AA-MR52S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 830, drive: 'FF', powertrain: '0.658L ターボ マイルドハイブリッド', fuelEconomy: economy(22.6), source: hustler, sourceColumn: column('HYBRID Xターボ', 'FF', 'HTXB-J') },
    { id: '2020-x-turbo-4wd', grade: '2020年1月 HYBRID Xターボ 4WD', code: '4AA-MR52S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 880, drive: '4WD', powertrain: '0.658L ターボ マイルドハイブリッド', fuelEconomy: economy(20.8), source: hustler, sourceColumn: column('HYBRID Xターボ', '4WD', 'HTXP-J') },
    { id: '2020-x-ff', grade: '2020年1月 HYBRID X 2WD', code: '5AA-MR92S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 820, drive: 'FF', powertrain: '0.657L マイルドハイブリッド', fuelEconomy: economy(25), source: hustler, sourceColumn: column('HYBRID X', 'FF', 'HBXB-J') },
    { id: '2020-x-4wd', grade: '2020年1月 HYBRID X 4WD', code: '5AA-MR92S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 870, drive: '4WD', powertrain: '0.657L マイルドハイブリッド', fuelEconomy: economy(23.4), source: hustler, sourceColumn: column('HYBRID X', '4WD', 'HBXP-J') },
    { id: '2020-g-turbo-ff', grade: '2020年1月 HYBRID Gターボ 2WD', code: '4AA-MR52S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 820, drive: 'FF', powertrain: '0.658L ターボ マイルドハイブリッド', fuelEconomy: economy(22.6), source: hustler, sourceColumn: column('HYBRID Gターボ', 'FF', 'HTGB-J') },
    { id: '2020-g-turbo-4wd', grade: '2020年1月 HYBRID Gターボ 4WD', code: '4AA-MR52S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 870, drive: '4WD', powertrain: '0.658L ターボ マイルドハイブリッド', fuelEconomy: economy(20.8), source: hustler, sourceColumn: column('HYBRID Gターボ', '4WD', 'HTGP-J') },
    { id: '2020-g-ff', grade: '2020年1月 HYBRID G 2WD', code: '5AA-MR92S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 810, drive: 'FF', powertrain: '0.657L マイルドハイブリッド', fuelEconomy: economy(25), source: hustler, sourceColumn: column('HYBRID G', 'FF', 'HBGB-J') },
    { id: '2020-g-4wd', grade: '2020年1月 HYBRID G 4WD', code: '5AA-MR92S', length: 3395, width: 1475, height: 1680, wheelbase: 2460, turningRadius: 4.6, seats: 4, weight: 860, drive: '4WD', powertrain: '0.657L マイルドハイブリッド', fuelEconomy: economy(23.4), source: hustler, sourceColumn: column('HYBRID G', '4WD', 'HBGP-J') },
  ],
  'spacia:2': [
    { id: '2023-hybrid-x-ff', grade: '2023年11月 HYBRID X 2WD', code: '5AA-MK94S', length: 3395, width: 1475, height: 1785, wheelbase: 2460, seats: 4, weight: 880, drive: 'FF', powertrain: '0.657L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(23.9), source: spacia, doorSource: spacia, sourceColumn: column('HYBRID X', 'FF', 'ZXB') },
    { id: '2023-hybrid-x-4wd', grade: '2023年11月 HYBRID X 4WD', code: '5AA-MK94S', length: 3395, width: 1475, height: 1785, wheelbase: 2460, seats: 4, weight: 930, drive: '4WD', powertrain: '0.657L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(22.4), source: spacia, doorSource: spacia, sourceColumn: column('HYBRID X', '4WD', 'ZXBP') },
    { id: '2023-hybrid-g-ff', grade: '2023年11月 HYBRID G 2WD', code: '5AA-MK94S', length: 3395, width: 1475, height: 1785, wheelbase: 2460, seats: 4, weight: 850, drive: 'FF', powertrain: '0.657L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(25.1), source: spacia, doorSource: spacia, sourceColumn: column('HYBRID G', 'FF', 'ZBGB') },
    { id: '2023-hybrid-g-4wd', grade: '2023年11月 HYBRID G 4WD', code: '5AA-MK94S', length: 3395, width: 1475, height: 1785, wheelbase: 2460, seats: 4, weight: 910, drive: '4WD', powertrain: '0.657L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(22.4), source: spacia, doorSource: spacia, sourceColumn: column('HYBRID G', '4WD', 'ZBGP') },
  ],
  'solio:3': [
    { id: '2020-hybrid-mz-ff', grade: '2020年12月 HYBRID MZ 2WD', code: '5AA-MA37S', length: 3790, width: 1645, height: 1745, wheelbase: 2480, seats: 5, weight: 1000, drive: 'FF', powertrain: '1.242L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(19.6), source: solio, doorSource: solio, sourceColumn: column('HYBRID MZ', 'FF', 'FBZB-J') },
    { id: '2020-hybrid-mz-4wd', grade: '2020年12月 HYBRID MZ 4WD', code: '5AA-MA37S', length: 3790, width: 1645, height: 1745, wheelbase: 2480, seats: 5, weight: 1040, drive: '4WD', powertrain: '1.242L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(18.4), source: solio, doorSource: solio, sourceColumn: column('HYBRID MZ', '4WD', 'FBZP-J') },
    { id: '2020-hybrid-mx-ff', grade: '2020年12月 HYBRID MX 2WD', code: '5AA-MA37S', length: 3790, width: 1645, height: 1745, wheelbase: 2480, seats: 5, weight: 1000, drive: 'FF', powertrain: '1.242L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(19.6), source: solio, doorSource: solio, sourceColumn: column('HYBRID MX', 'FF', 'FBXB') },
    { id: '2020-hybrid-mx-4wd', grade: '2020年12月 HYBRID MX 4WD', code: '5AA-MA37S', length: 3790, width: 1645, height: 1745, wheelbase: 2480, seats: 5, weight: 1040, drive: '4WD', powertrain: '1.242L マイルドハイブリッド', slidingDoors: true, fuelEconomy: economy(18.4), source: solio, doorSource: solio, sourceColumn: column('HYBRID MX', '4WD', 'FBXP') },
    { id: '2020-g-ff', grade: '2020年12月 G 2WD', code: '5BA-MA27S', length: 3790, width: 1645, height: 1745, wheelbase: 2480, seats: 5, weight: 960, drive: 'FF', powertrain: '1.242L ガソリン', slidingDoors: true, fuelEconomy: economy(19.0), source: solio, doorSource: solio, sourceColumn: column('G', 'FF', 'FBGE') },
    { id: '2020-g-4wd', grade: '2020年12月 G 4WD', code: '5BA-MA27S', length: 3790, width: 1645, height: 1745, wheelbase: 2480, seats: 5, weight: 1000, drive: '4WD', powertrain: '1.242L ガソリン', slidingDoors: true, fuelEconomy: economy(17.8), source: solio, doorSource: solio, sourceColumn: column('G', '4WD', 'FBGQ') },
  ],
}
