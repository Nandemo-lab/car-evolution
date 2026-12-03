// MMC Environmental Report 2000, printed p.21, PDF p.22, distinct model
// columns for the 1999 short diesel and long GDI. Body dimensions and grade
// trim were not specified in this table, so neither is inferred here.
const source = 'https://www.mitsubishi-motors.com/en/corporate/social/pdf/2000e_all.pdf#page=22'

export const phase25Pajero1999Specs = {
  'pajero:2': [
    { id: 'mitsubishi-199909-pajero-short-v68w',
      grade: '1999年9月 ショートホイールベース・3.2Lディーゼル・4WD・4AT・5人乗り（環境報告書の代表型式）',
      code: 'KH-V68W', seats: 5, weight: 1940, drive: '4WD',
      powertrain: '4M41 3.200L 直噴ディーゼルターボ・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 10.8 }, source,
      sourceColumn: 'Pajero short wheelbase / 1999 September / KH-V68W / 5 / 4M41 / 4WD / 4AT' },
    { id: 'mitsubishi-199910-pajero-long-v75w',
      grade: '1999年10月 ロングホイールベース・3.5L GDI・4WD・4AT・7人乗り（環境報告書の代表型式）',
      code: 'GH-V75W', seats: 7, weight: 2020, drive: '4WD',
      powertrain: '6G74 3.496L GDI ガソリン・4AT',
      fuelEconomy: { cycle: '10・15', kmPerL: 8.7 }, source,
      sourceColumn: 'Pajero long wheelbase / 1999 October / GH-V75W / 7 / 6G74 / 4WD / 4AT' },
  ],
}
