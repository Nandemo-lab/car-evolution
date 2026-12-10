// GT型XVの1.6LとSK型Foresterのターボ特別仕様を個別グレードで比較。
export const phaseWSubaruXvForesterGradeSpecs = {
  'crosstrek:1': [{
    id: 'subaru-phase-w-201810-xv-16il-eyesight',
    grade: '2018年10月 SUBARU XV 1.6i-L EyeSight・AWD・CVT・5人乗り',
    code: 'DBA-GT3', length: 4465, width: 1800, height: 1550,
    wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1410,
    drive: 'AWD', powertrain: 'FB16 1.599L ガソリン・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: 16.2 }, tireSize: '225/60R17',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10118118',
    sourceCondition: 'SUBARU公式U-Car 2018年10月の1.6i-L EyeSight。2.0i-Lと同型GT系でもFB16/GT3のため排気量・燃費・重量を転用しない。',
  }],
  'forester:4': [{
    id: 'subaru-phase-w-202208-forester-sti-sport',
    grade: '2022年8月 フォレスター STI Sport・1.8Lターボ・AWD・CVT・5人乗り',
    code: '4BA-SK5', length: 4640, width: 1815, height: 1715,
    wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1570,
    drive: 'AWD', powertrain: 'CB18 1.795L ガソリン直噴ターボ・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: 16.5 }, tireSize: '225/55R18',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10144816',
    releaseSource: 'https://www.subaru.co.jp/news/2022_08_25_142111/',
    sourceCondition: 'SUBARU公式U-Car 2022年8月STI Sport個別表。STI専用チューニングダンパーはメーカー発表に限る。通常SPORTと同重量でも足回り装備を混同しない。',
  }, {
    id: 'subaru-phase-w-202308-forester-xt-edition',
    grade: '2023年8月 フォレスター XT-EDITION・1.8Lターボ・AWD・CVT・5人乗り',
    code: '4BA-SK5', length: 4640, width: 1815, height: 1730,
    wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1570,
    drive: 'AWD', powertrain: 'CB18 1.795L ガソリン直噴ターボ・CVT',
    fuelEconomy: { cycle: 'JC08', kmPerL: 16.5 }, tireSize: '225/55R18',
    source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10150216',
    releaseSource: 'https://www.subaru.co.jp/news/2022_12_22_114506/',
    sourceCondition: 'SUBARU公式U-Car 2023年8月XT-EDITION個別表。ルーフレール・撥水シートを備える特別仕様は発売時メーカー発表を参照。STI Sportより全高15mm高い。',
  }],
}
