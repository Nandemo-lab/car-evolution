// Subaru U-Car's individual grade sheets distinguish the X-BREAK roof height
// and the tS body/weight. Economy is deliberately absent for tS: its official
// individual sheet displays a dash in both fuel-economy cycles.
export const phase41SubaruForesterSpecs = {
  'forester:3': [
    {
      id: 'subaru-phase41-forester-sj-10094333',
      grade: '2014年11月 X-BREAK・2.0L自然吸気・CVT・4WD・5人乗り',
      code: 'DBA-SJ5', length: 4595, width: 1795, height: 1735,
      wheelbase: 2640, turningRadius: 5.3, seats: 5, weight: 1480, drive: '4WD',
      powertrain: 'FB20 1.995L ガソリン・CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 15.2 },
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10094333',
    },
    {
      id: 'subaru-phase41-forester-sj-10094337',
      grade: '2014年11月 tS・2.0Lターボ・CVT・4WD・5人乗り',
      code: 'DBA-SJG', length: 4595, width: 1795, height: 1700,
      wheelbase: 2640, turningRadius: 5.3, seats: 5, weight: 1620, drive: '4WD',
      powertrain: 'FA20 1.998L ガソリンターボ・CVT',
      source: 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10094337',
      sourceCondition: 'SUBARU U-Car個別グレード表の燃費欄は10・15/JC08とも「-」。未確認の数値を補完しない。',
    },
  ],
}
