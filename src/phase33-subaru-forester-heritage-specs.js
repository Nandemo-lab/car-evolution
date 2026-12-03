// Each Subaru U-Car page fixes one actual grade, transmission and release
// month. Its common illustration is not used as evidence for the exterior.
// U-Car combines the 10-mode / 10・15-mode economy labels, so no fuel
// consumption cycle is inferred from that value.
const source = id => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`
const condition = '公式U-Car個別グレード。燃費欄が10モード／10・15モード複合表示のためサイクル未確定、燃費値は未掲載。'

export const phase33SubaruForesterHeritageSpecs = {
  'forester:0': [
    {
      id: 'subaru-phase33-199702-forester-c-tb-4at', grade: '1997年2月 C/tb・2.0Lターボ・4AT・4WD・5人乗り',
      code: 'E-SF5', length: 4450, width: 1735, height: 1580, wheelbase: 2525,
      turningRadius: 5.4, seats: 5, weight: 1370, drive: '4WD',
      powertrain: 'EJ20 1.994L ガソリンICターボ・4AT', source: source(4501797), sourceCondition: condition,
    },
    {
      id: 'subaru-phase33-199804-forester-s-tb-5mt', grade: '1998年4月 S/tb・2.0Lターボ・5MT・4WD・5人乗り',
      code: 'E-SF5', length: 4450, width: 1735, height: 1580, wheelbase: 2525,
      turningRadius: 5.4, seats: 5, weight: 1350, drive: '4WD',
      powertrain: 'EJ20 1.994L ガソリンICターボ・5MT', source: source(4502347), sourceCondition: condition,
    },
  ],
  'forester:1': [
    {
      id: 'subaru-phase33-200501-forester-20xt-5mt', grade: '2005年1月 2.0XT・2.0Lターボ・5MT・4WD・5人乗り',
      code: 'TA-SG5', length: 4485, width: 1735, height: 1585, wheelbase: 2525,
      turningRadius: 5.4, seats: 5, weight: 1430, drive: '4WD',
      powertrain: 'EJ20 1.994L ガソリンICターボ・5MT', source: source(10026047), sourceCondition: condition,
    },
    {
      id: 'subaru-phase33-200512-forester-20xs-4at', grade: '2005年12月 2.0XS・2.0L自然吸気・4AT・4WD・5人乗り',
      code: 'CBA-SG5', length: 4485, width: 1735, height: 1590, wheelbase: 2525,
      turningRadius: 5.4, seats: 5, weight: 1390, drive: '4WD',
      powertrain: 'EJ20 1.994L ガソリン・4AT', source: source(10031547), sourceCondition: condition,
    },
  ],
  'forester:2': [
    {
      id: 'subaru-phase33-200712-forester-20xs-5mt', grade: '2007年12月 2.0XS・2.0L自然吸気・5MT・4WD・5人乗り',
      code: 'DBA-SH5', length: 4560, width: 1780, height: 1675, wheelbase: 2615,
      turningRadius: 5.3, seats: 5, weight: 1430, drive: '4WD',
      powertrain: 'EJ20 1.994L ガソリン・5MT', source: source(10045172), sourceCondition: condition,
    },
    {
      id: 'subaru-phase33-200712-forester-20xt-4at', grade: '2007年12月 2.0XT・2.0Lターボ・4AT・4WD・5人乗り',
      code: 'CBA-SH5', length: 4560, width: 1780, height: 1675, wheelbase: 2615,
      turningRadius: 5.3, seats: 5, weight: 1480, drive: '4WD',
      powertrain: 'EJ20 1.994L ガソリンICターボ・4AT', source: source(10045171), sourceCondition: condition,
    },
  ],
}
