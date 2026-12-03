// 2019-10 N-BOX update (2020-11 ending archive), Honda SENSING-equipped cars.
// Exclude optional maximum masses and the selectable non-SENSING specifications.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2019/4191003-n-box.html'
export const phase81HondaNbox2019SensingSpecs = {
  'n-box:1': [
    ...[
      ['g', 'N-BOX G Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 890, 21.8, '自然吸気・ベンチシート'],
      ['g', 'N-BOX G Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 950, 20.4, '自然吸気・ベンチシート'],
      ['custom-ex-turbo', 'N-BOX Custom G・EXターボ Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 960, 20.2, 'ターボ・助手席スーパースライド'],
      ['custom-ex-turbo', 'N-BOX Custom G・EXターボ Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 1020, 19.0, 'ターボ・助手席スーパースライド'],
    ].map(([trim, name, driveSlug, drive, code, height, weight, economy, seatCondition]) => ({
      id: `honda-201910-nbox-${trim}-${driveSlug}-phase81`,
      grade: `2019年10月 ${name}・${drive}・CVT・4人乗り（${seatCondition}、SENSING装着車）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: `S07B 0.658L ガソリン${trim === 'g' ? '' : 'ターボ'}・CVT${trim === 'g' ? '' : '＋パドルシフト'}`,
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${seatCondition} / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
