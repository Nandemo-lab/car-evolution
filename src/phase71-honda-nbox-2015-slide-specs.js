// Honda February 2015 N-BOX catalog, archived October 2015.
// Angle brackets in the official weight table mean factory sliding rear seat.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2015/4150205-n-box.html'
export const phase71HondaNbox2015SlideSpecs = {
  'n-box:0': [
    ...[
      ['nbox-turbo-l-ff', 'N-BOX G・ターボLパッケージ', 'FF', 'DBA-JF1', 1780, 970, 23.8, 4.5],
      ['nbox-turbo-l-4wd', 'N-BOX G・ターボLパッケージ', '4WD', 'DBA-JF2', 1800, 1020, 21.4, 4.7],
      ['custom-turbo-l-ff', 'N-BOX Custom G・ターボLパッケージ', 'FF', 'DBA-JF1', 1780, 1000, 22.0, 4.7],
      ['custom-turbo-l-4wd', 'N-BOX Custom G・ターボLパッケージ', '4WD', 'DBA-JF2', 1800, 1050, 20.8, 4.7],
    ].map(([variant, trim, drive, code, height, weight, economy, radius]) => ({
      id: `honda-201502-${variant}-slide-phase71`,
      grade: `2015年2月 ${trim}・${drive}・CVT・4人乗り（スライドリアシート装着）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      turningRadius: radius, seats: 4, weight, drive,
      powertrain: 'S07A 0.658L ガソリンターボ・CVT＋パドルシフト',
      fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / slide seat ${weight}kg / JC08 ${economy.toFixed(1)}`,
    })),
  ],
}
