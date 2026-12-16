// 2025年SL型のEX運転支援・ターボ/ストロングHEV・装着タイヤ差を固定。
const releaseSource = 'https://www.subaru.co.jp/news/2025_04_17_164724/'
const hybrid = (id, grade, sourceId, weight, economy, tire, condition) => ({
  id: `subaru-phase-z-202504-forester-${id}`,
  grade: `2025年4月 フォレスター ${grade}・2.5L S:HEV・AWD・CVT・5人乗り`,
  code: '5AA-SLG', length: 4655, width: 1830, height: 1730,
  wheelbase: 2670, turningRadius: 5.4, seats: 5, weight,
  drive: 'AWD', powertrain: 'FB25 2.498L ガソリン＋2モーター・ストロングハイブリッド・CVT',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${sourceId}`,
  fuelEconomySource: releaseSource, releaseSource,
  sourceCondition: `SUBARU公式U-Car 2025年4月個別グレード表の標準装備重量とタイヤ、発売時メーカー発表の系統別WLTC。${condition} サンルーフ等オプション最大重量は別条件。`,
})

export const phaseZSubaruForesterSl2025Specs = {
  'forester:5': [
    hybrid('premium-shev-ex', 'Premium S:HEV EX', 10157606, 1750, 18.4, '235/50R19',
      'EXにはアイサイトX。非EX Premiumも同じ標準重量だが運転支援装備を型式だけで判定しない。'),
    hybrid('xbreak-shev', 'X-BREAK S:HEV', 10157607, 1730, 18.8, '225/55R18',
      'EXとは10kgの差。アイサイトXを非EXへ転記しない。'),
    hybrid('xbreak-shev-ex', 'X-BREAK S:HEV EX', 10157608, 1740, 18.8, '225/55R18',
      'EXにはアイサイトX。非EXと重量・運転支援装備を区別する。'),
    {
      id: 'subaru-phase-z-202504-forester-sport-ex',
      grade: '2025年4月 フォレスター SPORT EX・1.8Lターボ・AWD・CVT・5人乗り',
      code: '3BA-SL5', length: 4655, width: 1830, height: 1730,
      wheelbase: 2670, turningRadius: 5.4, seats: 5, weight: 1640,
      drive: 'AWD', powertrain: 'CB18 1.795L ガソリン直噴ターボ・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 13.6 }, tireSize: '225/55R18',
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10157610',
      fuelEconomySource: releaseSource, releaseSource,
      sourceCondition: 'SUBARU公式U-Car 2025年4月SPORT EX個別表と発売時メーカー発表。EXのアイサイトXを非EX SPORTへ転記しない。WLTC13.6はサンルーフなしの標準仕様（装着時13.5）。',
    },
  ],
}
