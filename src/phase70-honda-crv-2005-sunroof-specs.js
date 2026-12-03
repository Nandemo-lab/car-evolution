// Honda October 2005 CR-V iL-D sunroof-option rows. Official archive
// separates the +20kg sunroof configurations and 1.210m cabin height.
const source = 'https://www.honda.co.jp/auto-archive/cr-v/2006/grade-data/'
const releaseSource = 'https://global.honda/jp/news/2005/4051028-cr-v.html'
export const phase70HondaCrv2005SunroofSpecs = {
  'cr-v:1': [
    {
      id: 'honda-200510-crv-il-d-ff-sunroof-phase70',
      grade: '2005年10月 iL-D・FF・5AT・5人乗り（電動サンルーフ装着・背面スペアタイヤなし）',
      code: 'CBA-RD6', length: 4420, width: 1785, height: 1710,
      wheelbase: 2620, turningRadius: 5.5, seats: 5, weight: 1470, drive: 'FF',
      powertrain: 'K24A 2.354L ガソリン・5AT',
      sourceCondition: '2005年10月 iL-D電動サンルーフ装着、背面スペアタイヤ非装着。装着車重量と室内高の別欄を採用。',
      fuelEconomy: { cycle: '10・15', kmPerL: 12.0 }, source, releaseSource,
      sourceColumn: 'iL-D / FF / CBA-RD6 / 5 / sunroof 1470kg / no rear spare / cabin 1210mm',
    },
    {
      id: 'honda-200510-crv-il-d-4wd-sunroof-phase70',
      grade: '2005年10月 iL-D・4WD・5AT・5人乗り（電動サンルーフ装着・背面スペアタイヤなし）',
      code: 'CBA-RD7', length: 4420, width: 1785, height: 1710,
      wheelbase: 2620, turningRadius: 5.5, seats: 5, weight: 1540, drive: '4WD',
      powertrain: 'K24A 2.354L ガソリン・5AT',
      sourceCondition: '2005年10月 iL-D電動サンルーフ装着、背面スペアタイヤ非装着。装着車重量と室内高の別欄を採用。',
      fuelEconomy: { cycle: '10・15', kmPerL: 11.0 }, source, releaseSource,
      sourceColumn: 'iL-D / 4WD / CBA-RD7 / 5 / sunroof 1540kg / no rear spare / cabin 1210mm',
    },
  ],
}
