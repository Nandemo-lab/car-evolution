// Honda's current welfare-specification PDF lists separate gasoline slope and
// passenger lift columns. The lift's WLTC field is blank; leave it unknown.
const source = 'https://www.honda.co.jp/welfare/freed/pdf/FREED_welfare_spec.pdf#page=1'
const catalog = 'https://www.honda.co.jp/welfare/freed/wheelchair/catalog/'

export const phaseOHondaFreedWelfare2026Specs = {
  'freed:2': [
    {
      id: 'honda-202607-freed-crosstar-gas-slope-ff-phase-o',
      grade: '2026年7月 FREED CROSSTAR スロープ・FF・CVT・6人（通常時5人／車いす乗車時6人）',
      code: '5BA-GT2', length: 4310, width: 1720, height: 1755,
      wheelbase: 2740, turningRadius: 5.2, seats: 6, weight: 1440, drive: 'FF',
      powertrain: 'L15D 1.496L ガソリン・CVT',
      fuelEconomy: { cycle: 'WLTC', kmPerL: 16.1 }, source, releaseSource: catalog,
      sourceTableColumn: 'CROSSTAR スロープ / 2WD / 5BA-GT2 / 6 / 通常時5・車いす乗車時6 / 1440kg / WLTC16.1',
      sourceCondition: '2026年7月掲載Honda福祉車両のガソリンFFスロープ列。e:HEVの1530kg・WLTC25.0と混同しない',
    },
    {
      id: 'honda-202607-freed-crosstar-lift-seat-ff-phase-o',
      grade: '2026年7月 FREED CROSSTAR 助手席リフトアップシート・FF・CVT・6人',
      code: '5BA-GT2', length: 4310, width: 1720, height: 1755,
      wheelbase: 2740, turningRadius: 5.2, seats: 6, weight: 1470, drive: 'FF',
      powertrain: 'L15D 1.496L ガソリン・CVT', source, releaseSource: catalog,
      sourceTableColumn: 'CROSSTAR 助手席リフトアップシート / 2WD / 5BA-GT2 / 6 / 1470kg / WLTC掲載なし',
      sourceCondition: '2026年7月掲載Honda福祉車両の助手席リフトアップシート列。メーカー設計参考値で、持ち込み登録時の実測値を確認。燃費は掲載なしとして空欄',
    },
  ],
}
