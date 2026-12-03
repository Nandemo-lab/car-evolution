// Nissan's July 2026 table gives standard, unoptioned G and VIP columns.
// VIP is NMC-registered: its stated mass is a design value, while the
// registered vehicle uses the measured mass. Its WLTC is not published.
const source = 'https://www-asia.nissan-cdn.net/content/dam/Nissan/jp/vehicles/elgrand/2607/pdf/elgrand_2607_specsheet_01_v1.pdf#page=2'
const base = { code: '6AA-NE53', length: 4995, width: 1895, height: 1975,
  wheelbase: 3000, turningRadius: 5.8, seats: 7, drive: '4WD',
  powertrain: 'ZR15DDTe 発電用ガソリン＋YM52/MM45 駆動モーター・e-POWER/e-4ORCE', source }

export const phase70NissanElgrandE53GVipSpecs = {
  'elgrand:3': [
    { ...base, id: 'nissan-202607-elgrand-g-e4orce-standard',
      grade: '2026年7月 G e-4ORCE 4WD・7人乗り（プロパイロット 2.0等のメーカーオプション非装着）',
      weight: 2440, fuelEconomy: { cycle: 'WLTC', kmPerL: 16.8 },
      sourceTableColumn: 'G e-4ORCE / 4WD / 6AA-NE53 / 7 / standard 1975mm 2440kg 16.8km/L',
      sourceCondition: '2026年7月メーカー主要諸元表のG標準車。プロパイロット 2.0装備時の全高1970mmやオプション装着後重量を転用しない。' },
    { ...base, id: 'nissan-202607-elgrand-vip-e4orce-design-value',
      grade: '2026年7月 VIP e-4ORCE 4WD・7人乗り（NMC持込み登録、車重は設計値）',
      sourceTableColumn: 'VIP e-4ORCE / 4WD / 6AA-NE53 / 7 / base chassis, 1975mm 2510kg design value, WLTC unpublished',
      sourceCondition: 'VIPの2510kgはメーカー表の設計値であり登録重量として検索・駐車判定に使わない。NMC持込み登録時の重量は実測値を適用。WLTC燃費は「ー」のため表示しない。プロパイロット 2.0装備時の全高は1970mm。' },
  ],
}
