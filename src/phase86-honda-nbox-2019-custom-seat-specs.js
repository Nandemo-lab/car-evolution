// Honda 2019-10 N-BOX Custom G・L and G・EX Honda SENSING, natural aspiration.
// Standard mass rather than optional equipment maximum mass, with seat layout pinned.
const source = 'https://www.honda.co.jp/auto-archive/nbox/2020/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2019/4191003-n-box.html'
export const phase86HondaNbox2019CustomSeatSpecs = {
  'n-box:1': [
    ...[
      ['gl', 'N-BOX Custom G・L Honda SENSING', 'ff', 'FF', '6BA-JF3', 1790, 900, 21.8, 'ベンチシート'],
      ['gl', 'N-BOX Custom G・L Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 970, 20.4, 'ベンチシート'],
      // The FF Custom EX measurement matches ordinary-body EX FF already registered.
      // Keep that source-backed fact in the guide; do not duplicate the comparison row.
      ['ex', 'N-BOX Custom G・EX Honda SENSING', '4wd', '4WD', '6BA-JF4', 1815, 1000, 20.4, '助手席スーパースライド'],
    ].map(([seatSlug, name, driveSlug, drive, code, height, weight, economy, frontSeat]) => ({
      id: `honda-201910-nbox-custom-${seatSlug}-${driveSlug}-phase86`,
      grade: `2019年10月 ${name}・${drive}・CVT・4人乗り（${frontSeat}、SENSING装着車）`,
      code, length: 3395, width: 1475, height, wheelbase: 2520,
      seats: 4, weight, drive,
      powertrain: 'S07B 0.658L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
      sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / ${frontSeat} / ${weight}kg / WLTC ${economy.toFixed(1)}`,
    })),
  ],
}
