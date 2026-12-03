// Page 3 of the October 2024 Nissan sheet: standard tires, no maker options.
// Gasoline eight-seat and e-4ORCE seven-seat trims occupy separate columns.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20241003/serena_specsheet.pdf#page=3'
const epowerRelease = 'https://global.nissannews.com/ja-JP/releases/241101-01-j'

export const phase91NissanSerenaC2820244wdSpecs = {
  'serena:5': [
    {
      id: 'nissan-202410-serena-xv-gas-4wd-eight',
      grade: '2024年10月 XV MR20DDガソリン・4WD・8人乗り（同月標準諸元）',
      code: '5BA-NC28', length: 4690, width: 1695, height: 1895,
      wheelbase: 2870, turningRadius: 5.7, seats: 8, weight: 1790,
      drive: '4WD', powertrain: 'MR20DD 1.997L ガソリン・CVT（オートコントロール4WD）',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 11.6 },
      source, sourceColumn: 'XV / 4WD（オートコントロール4WD） / 5BA-NC28 / 8',
    },
    {
      id: 'nissan-202411-serena-e4orce-xv-4wd-seven',
      grade: '2024年11月 e-4ORCE XV e-POWER・4WD・7人乗り（同年標準諸元）',
      code: '6AA-SNC28', length: 4690, width: 1695, height: 1885,
      wheelbase: 2870, turningRadius: 5.7, seats: 7, weight: 1920,
      drive: '4WD', powertrain: 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪／MM48後輪モーター・e-4ORCE',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 16.2 },
      source, sourceColumn: 'e-4ORCE XV / 4WD / 6AA-SNC28 / 7', releaseSource: epowerRelease,
    },
  ],
}
