// Honda December 2013 revision. The Custom turbo grade was renamed A;
// the standard N-BOX remained turbo L. Original archive ended January 2015.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2015/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2013/4131225-n-box.html'
export const phase75HondaNbox2013TurboStyleSpecs = {
  'n-box:0': [
    ...[
      ['nbox-turbo-l-ff', 'N-BOX G・ターボLパッケージ', 'FF', 'DBA-JF1', 1780, 970, 23.4, 4.5],
      ['nbox-turbo-l-4wd', 'N-BOX G・ターボLパッケージ', '4WD', 'DBA-JF2', 1800, 1010, 21.2, 4.7],
      ['custom-turbo-a-ff', 'N-BOX Custom G・ターボAパッケージ', 'FF', 'DBA-JF1', 1780, 980, 21.6, 4.7],
      ['custom-turbo-a-4wd', 'N-BOX Custom G・ターボAパッケージ', '4WD', 'DBA-JF2', 1800, 1030, 20.6, 4.7],
    ].map(([variant, trim, drive, code, height, weight, economy, radius]) => ({
      id: `honda-201312-${variant}-phase75`,
      grade: `2013年12月 ${trim}・${drive}・CVT・4人乗り（2015年1月終売時標準仕様）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
