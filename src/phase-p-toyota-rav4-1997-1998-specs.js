// Toyota U-Car individual launch/facelift grades. The 1997 FF 3-door is not
// the 1994 4WD launch car, and the wide 5-door is not the narrow SXA11G.
const row = (id, month, grade, code, length, width, height, weight, drive, engine, gearbox, source) => ({
  id: `toyota-${month}-rav4-${id}`,
  grade: `${month.slice(0, 4)}年${Number(month.slice(4))}月 ${grade}・${drive}・${gearbox}・${length < 4000 ? '3ドア4人' : '5ドア5人'}乗り`,
  code, length, width, height, wheelbase: length < 4000 ? 2200 : 2410,
  turningRadius: length < 4000 ? 5.0 : 5.4,
  seats: length < 4000 ? 4 : 5, weight, drive,
  powertrain: `${engine} 1.998L ガソリン・${gearbox}`,
  source,
  sourceCondition: 'トヨタ認定中古車の当該発売月・型式・ドア数・駆動・変速機別諸元。燃費欄は10モード／10・15モード複合表示で測定モードを特定できないため未採用。現車の型式と変速機を照合。',
})

export const phasePToyotaRav41997To1998Specs = {
  'rav4:2': [
    row('j-ff-3door-4at', '199709', 'RAV4 J', 'E-SXA15G', 3705, 1695, 1645, 1160, 'FF', '3S-FE', '4AT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199709/1010932/'),
    row('j-ff-3door-5mt', '199709', 'RAV4 J', 'E-SXA15G', 3705, 1695, 1645, 1140, 'FF', '3S-FE', '5MT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199709/1010931/'),
    row('j-v-type-x-wide-5mt', '199808', 'RAV4 J V タイプX エアロスポーツパッケージ', 'GF-SXA11W', 4115, 1760, 1640, 1300, '4WD', '3S-FE', '5MT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199808/1006298/'),
    row('l-v-aero-narrow-4at', '199808', 'RAV4 L V エアロスポーツパッケージ', 'GF-SXA11G', 4115, 1695, 1660, 1320, '4WD', '3S-FE', '4AT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/199808/1006439/'),
    row('l-v-type-x-wide-4at', '199801', 'RAV4 L V タイプX', 'E-SXA11W', 4115, 1760, 1640, 1330, '4WD', '3S-FE', '4AT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/199801/1010910/'),
    row('l-v-type-g-wide-5mt', '199709', 'RAV4 L V タイプG', 'E-SXA11W', 4115, 1760, 1640, 1320, '4WD', '3S-GE', '5MT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/199709/1010925/'),
    row('l-type-x-wide-3door-4at', '199801', 'RAV4 L タイプX', 'E-SXA10W', 3705, 1760, 1635, 1260, '4WD', '3S-FE', '4AT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/199801/1010908/'),
    row('j-softtop-3door-4at', '199712', 'RAV4 J ソフトトップ', 'E-SXA10C', 3705, 1695, 1660, 1260, '4WD', '3S-FE', '4AT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199712/1010956/'),
    row('l-v-type-x-wide-5mt', '199808', 'RAV4 L V タイプX', 'GF-SXA11W', 4115, 1760, 1640, 1300, '4WD', '3S-FE', '5MT', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/199808/1006389/'),
  ],
}
