// Suzuki's August 2020 Custom price/fuel table distinguishes GS, XS and
// XS Turbo by drive. Toyota's official used-car catalog confirms type codes.
const source = 'https://www.suzuki.co.jp/release/a/2020/0820/pdf/0820.pdf#page=1'
const catalog = id => `https://toyota.jp/ucar/catalog/brand-SUZUKI/car-SPACIA_CUSTOM/202008/${id}/`

const grade = (trim, drive, wltc, jc08, catalogId, turbo = false) => {
  const code = turbo ? '4AA-MK53S' : '5AA-MK53S'
  return {
    id: `suzuki-202008-spacia-custom-mk53s-${turbo ? 'xs-turbo' : trim.toLowerCase()}-${drive.toLowerCase()}`,
    grade: `2020年8月 スペーシア カスタム HYBRID ${trim}・${drive}・CVT・4人乗り（標準仕様）`,
    code, seats: 4, drive,
    powertrain: `0.66L DOHC ${turbo ? '吸気VVTターボ' : '吸排気VVT'}ガソリン＋マイルドハイブリッド・CVT`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: wltc }, source,
    sourceTableColumn: `HYBRID ${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / WLTC ${wltc} / JC08 ${jc08}`,
    sourceCatalog: catalog(catalogId),
    sourceCondition: `2020年8月改良時のカスタム HYBRID ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・CVT標準車。スズキ発売時表の燃費に対し、型式はトヨタ認定中古車の同年個別グレード資料を二次照合。JC08の${jc08}km/LはWLTC値と直接差し引かない。発売時のカスタムは全車速追従ACCを標準採用。メーカーの同年グレード別資料で外寸・重量・回転半径を固定できず未登録。`,
  }
}

export const phaseQSuzukiSpaciaCustomMk53s2020Specs = {
  'spacia:1': [
    grade('GS', 'FF', 21.2, 28.2, '10130924'),
    grade('GS', '4WD', 20.2, 26.4, '10130925'),
    grade('XS', 'FF', 21.2, 28.2, '10130922'),
    grade('XS', '4WD', 20.2, 26.4, '10130923'),
    grade('XSターボ', 'FF', 19.8, 24.8, '10130920', true),
    grade('XSターボ', '4WD', 19.2, 23.2, '10130921', true),
  ],
}
