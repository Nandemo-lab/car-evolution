// Honda's 2026-07 welfare specification table, four separate standard columns.
// The parenthesized WLTC figures are for the optional 9-inch navigation unit;
// they are not additional grades or alternative vehicle weights.
const source = 'https://www.honda.co.jp/welfare/nbox/pdf/NBOX_welfare_spec.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2026/4260716-n-box.html'
const variants = [
  ['normal', 'N-BOX スロープ', 'ff', 'FF', '5BA-JF5', 1790, 960, 21.1, 4.5],
  ['normal', 'N-BOX スロープ', '4wd', '4WD', '5BA-JF6', 1815, 1020, 19.1, 4.8],
  ['custom', 'N-BOX CUSTOM スロープ', 'ff', 'FF', '5BA-JF5', 1790, 980, 20.7, 4.5],
  ['custom', 'N-BOX CUSTOM スロープ', '4wd', '4WD', '5BA-JF6', 1815, 1030, 18.8, 4.8],
]

export const phase112HondaNbox2026SlopeSpecs = {
  'n-box:2': variants.map(([body, name, driveSlug, drive, code, height, weight, economy, turningRadius]) => ({
    id: `honda-202607-nbox-${body}-slope-${driveSlug}-phase112`,
    grade: `2026年7月 ${name}・${drive}・CVT・4人乗り（標準重量、車いす乗車時3人）`,
    code, length: 3395, width: 1475, height, turningRadius,
    seats: 4, weight, drive, powertrain: 'S07B 0.658L ガソリン・CVT',
    fuelEconomy: { cycle: 'WLTC', kmPerL: economy }, source, releaseSource,
    sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : drive} / ${code} / 4 / 車いす時3 / 標準${weight}kg / WLTC ${economy.toFixed(1)} / ${height}mm / ${turningRadius.toFixed(1)}m`,
    sourceCondition: '2026年7月改良のHonda福祉車両諸元。通常/CUSTOM・FF/4WDの標準重量列を個別照合。9インチナビ装着車の括弧注記は別仕様として追加しない',
  })),
}
