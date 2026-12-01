// 2025-01 Toyota U-Car individual grade pages. Every row fixes model year,
// grade, seat count, drive and WLTC test cycle. Four-wheel-drive is kept as
// the manufacturer's catalog classification without inferring road capability.
const core = (height, code, weight, drive, seats, kmPerL, source) => ({
  code, length: 4995, width: 1850, height, wheelbase: 3000, turningRadius: 5.9,
  weight, drive, seats, powertrain: 'A25A-FXS 2.487L ハイブリッド',
  fuelEconomy: { cycle: 'WLTC', kmPerL }, source,
})
const alphard = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_HYBRID/202501/${id}/`
const vellfire = id => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202501/${id}/`

export const phase14LuxuryHevSpecs = {
  'alphard:3': [
    { id: 'toyota-202501-alphard-executive-hev-ff', grade: '2025年1月 ハイブリッド Executive Lounge FF・7人乗り', ...core(1935, '6AA-AAHH40W', 2230, 'FF', 7, 17.5, alphard('10155737')) },
    { id: 'toyota-202501-alphard-executive-hev-4wd', grade: '2025年1月 ハイブリッド Executive Lounge 4WD・7人乗り', ...core(1935, '6AA-AAHH45W', 2290, '4WD', 7, 16.5, alphard('10155738')) },
    { id: 'toyota-202501-alphard-z-hev-ff', grade: '2025年1月 ハイブリッド Z FF・7人乗り', ...core(1935, '6AA-AAHH40W', 2160, 'FF', 7, 17.7, alphard('10155739')) },
    { id: 'toyota-202501-alphard-z-hev-4wd', grade: '2025年1月 ハイブリッド Z 4WD・7人乗り', ...core(1935, '6AA-AAHH45W', 2220, '4WD', 7, 16.7, alphard('10155740')) },
    { id: 'toyota-202501-alphard-x-hev-ff-eight', grade: '2025年1月 ハイブリッド X FF・8人乗り', ...core(1935, '6AA-AAHH40W', 2130, 'FF', 8, 18.9, alphard('10155741')) },
    { id: 'toyota-202501-alphard-x-hev-4wd-eight', grade: '2025年1月 ハイブリッド X 4WD・8人乗り', ...core(1935, '6AA-AAHH45W', 2190, '4WD', 8, 17.5, alphard('10155742')) },
  ],
  'vellfire:2': [
    { id: 'toyota-202501-vellfire-executive-hev-ff', grade: '2025年1月 ハイブリッド Executive Lounge FF・7人乗り', ...core(1945, '6AA-AAHH40W', 2250, 'FF', 7, 17.5, vellfire('10155729')) },
    { id: 'toyota-202501-vellfire-executive-hev-4wd', grade: '2025年1月 ハイブリッド Executive Lounge 4WD・7人乗り', ...core(1945, '6AA-AAHH45W', 2310, '4WD', 7, 16.5, vellfire('10155731')) },
    { id: 'toyota-202501-vellfire-z-premier-hev-ff', grade: '2025年1月 ハイブリッド Z Premier FF・7人乗り', ...core(1945, '6AA-AAHH40W', 2190, 'FF', 7, 17.7, vellfire('10155732')) },
    { id: 'toyota-202501-vellfire-z-premier-hev-4wd', grade: '2025年1月 ハイブリッド Z Premier 4WD・7人乗り', ...core(1945, '6AA-AAHH45W', 2250, '4WD', 7, 16.7, vellfire('10155733')) },
  ],
}
