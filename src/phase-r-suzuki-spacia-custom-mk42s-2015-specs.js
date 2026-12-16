// Suzuki's May NA and August turbo launch tables distinguish eight Custom
// trim/drive columns; safety support was a separate manufacturer option.
const may = 'https://www.suzuki.co.jp/release/a/2015/0519/pdf/0519.pdf#page=2'
const august = 'https://www.suzuki.co.jp/release/a/2015/0818b/pdf/0818b.pdf#page=2'
const typeSource = 'https://toyota.jp/ucar/catalog/brand-SUZUKI/car-SPACIA_CUSTOM/'

const grade = (trim, month, drive, jc08, turbo = false) => ({
  id: `suzuki-2015${month.toString().padStart(2, '0')}-spacia-custom-mk42s-${trim.toLowerCase().replace('ターボ', '-turbo')}-${drive.toLowerCase()}`,
  grade: `2015年${month}月 スペーシア カスタム ${trim} S-エネチャージ・${drive}・CVT・4人乗り（標準仕様）`,
  code: 'DAA-MK42S', seats: 4, drive,
  powertrain: `0.66L DOHC ${turbo ? '吸気VVTターボ' : '吸排気VVT'}ガソリン＋S-エネチャージ・CVT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: jc08 }, source: turbo ? august : may,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / DAA-MK42S / 4 / CVT / 2015年${month}月 JC08 ${jc08}`,
  sourceTypeSecondary: typeSource,
  sourceCondition: `2015年${month}月発売時のカスタム${trim}・${drive === 'FF' ? '2WD' : '4WD'}・CVTの標準車。スズキ発売時価格表のJC08を使用。型式DAA-MK42Sはトヨタ認定中古車の同年グレード資料でも二次照合。デュアルカメラブレーキサポートは当時メーカーオプション。重量・外寸はメーカー発売時のこの列で固定できないため登録しない。`,
})

export const phaseRSuzukiSpaciaCustomMk42s2015Specs = {
  'spacia:0': [
    grade('GS', 5, 'FF', 30.6), grade('GS', 5, '4WD', 29.0),
    grade('XS', 5, 'FF', 30.6), grade('XS', 5, '4WD', 29.0),
    grade('GSターボ', 8, 'FF', 26.8, true), grade('GSターボ', 8, '4WD', 25.6, true),
    grade('XSターボ', 8, 'FF', 26.8, true), grade('XSターボ', 8, '4WD', 25.6, true),
  ],
}
