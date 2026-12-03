// 2019-10 N-BOX G・L Turbo and Custom G・L Turbo, bench seat and SENSING.
// Honda 2020-11 ending archive, standard mass and WLTC cycle per column.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2019/4191003-n-box.html'
export const phase84HondaNbox2019BenchTurboSpecs = {
  'n-box:1': [
    ...[
      ['normal', 'N-BOX G・Lターボ Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 910, 20.4, '14インチ'],
      ['normal', 'N-BOX G・Lターボ Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 980, 19.4, '14インチ'],
      ['custom', 'N-BOX Custom G・Lターボ Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 930, 20.2, '15インチ'],
      ['custom', 'N-BOX Custom G・Lターボ Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 990, 19.0, '15インチ'],
    ].map(([variant, name, driveSlug, drive, code, height, weight, economy, wheels]) => ({
      id: `honda-201910-nbox-bench-turbo-${variant}-${driveSlug}-phase84`,
      grade: `2019年10月 ${name}・${drive}・CVT＋パドルシフト・4人乗り（ベンチシート、SENSING装着車）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / bench ${wheels} / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
