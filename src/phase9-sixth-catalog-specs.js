// One dated manufacturer catalog column for each formerly unrepresented Elgrand generation.
// Optional equipment can alter E53 height/weight; these rows use the standard, unoptioned values.
export const phase9SixthCatalogSpecs = {
  'elgrand:2': [
    { id: 'nissan-202010-elgrand-350-highway-star-premium-urban-chrome-ff', grade: '2020年10月 350 Highway STAR Premium Urban CHROME 2WD・7人乗り', code: '5BA-PE52', length: 4975, width: 1850, height: 1815, wheelbase: 3000, turningRadius: 5.7, seats: 7, weight: 2020, drive: 'FF', powertrain: 'VQ35DE 3.498L ガソリン', source: 'https://history.nissan.co.jp/ARCHIVES/PDF/ELGRAND/E52/20201012/elgrand_specsheet.pdf#page=3' },
  ],
  'elgrand:3': [
    { id: 'nissan-202607-elgrand-x-e4orce-4wd', grade: '2026年7月 X e-4ORCE 4WD・7人乗り（メーカーオプションなし）', code: '6AA-NE53', length: 4995, width: 1895, height: 1975, wheelbase: 3000, turningRadius: 5.8, seats: 7, weight: 2430, drive: '4WD', powertrain: 'ZR15DDTe 発電用ガソリンエンジン＋e-POWER/e-4ORCE', fuelEconomy: { cycle: 'WLTC', kmPerL: 16.8 }, source: 'https://www-asia.nissan-cdn.net/content/dam/Nissan/jp/vehicles/elgrand/2607/pdf/elgrand_2607_specsheet_01_v1.pdf#page=2' },
  ],
}
