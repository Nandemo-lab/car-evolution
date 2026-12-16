// SUBARUの2017年5月XV 2.0i-S EyeSight。既存2.0i-Lと同じ型式でも
// 車両重量・18インチタイヤ・パワーシート・JC08燃費の条件を分ける。
export const phaseSSubaruXv2017Specs = {
  'crosstrek:1': [{
    id: 'subaru-phase-s-201705-xv-20is-awd',
    grade: '2017年5月 SUBARU XV 2.0i-S EyeSight・AWD・CVT・5人乗り',
    code: 'DBA-GT7', length: 4465, width: 1800, height: 1550,
    wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1440,
    drive: 'AWD', powertrain: 'FB20 1.995L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: 16.0 },
    tireSize: '225/55R18',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10109296',
    sourceCondition: 'メーカー中古車カタログ。2.0i-Lと同型式でも車両重量1440kg、18インチタイヤ、運転席パワーシート標準。JC08モード16.0km/LでWLTCとは比較しない。',
  }],
}
