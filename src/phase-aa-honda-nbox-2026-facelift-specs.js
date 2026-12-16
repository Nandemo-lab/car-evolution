// The July 2026 minor change adds distinct JOY BLACK STYLE trims and revises
// CUSTOM's face. Honda's current specification PDF lists each type in FF and
// 4WD, while its dated release states the actual July grade/drive availability.
// Only the leftmost standard N-BOX FF/4WD columns have independently matched
// grade records. Other type columns remain unassigned because PDF extraction
// merges option and type columns.
const source = 'https://www.honda.co.jp/Nbox/common/pdf/nbox_spec_list.pdf#page=1'
const releaseSource = 'https://global.honda/jp/news/2026/4260716-n-box.html'
const standardCatalog = drive => `https://toyota.jp/ucar/catalog/brand-HONDA/car-NBOX/202607/${drive === 'FF' ? '10164249' : '10164250'}/`

const types = [
  ['standard', 'N-BOX', false, 1768800, 1914000, 'メッキ加飾を追加したフロントロアグリルとリアガーニッシュ。'],
  ['fashion', 'N-BOX ファッションスタイル', false, 1867800, 2013000, '2026年改良でホワイトの2トーンルーフを設定。'],
  ['joy', 'N-BOX JOY', false, 1981100, 2126300, '丸型フォグライトを標準装備。アクティブフェイスはこの通常JOYでは標準と断定しない。'],
  ['joy-black', 'N-BOX JOY 特別仕様車 BLACK STYLE', false, 2385900, 2531100, '2026年新設の黒加飾とブラックのチェック柄内装。'],
  ['joy-turbo', 'N-BOX JOY ターボ', true, 2456300, 2601500, 'S07Bターボとパドルシフト。アクティブフェイスパッケージ標準対象。'],
  ['joy-turbo-black', 'N-BOX JOY ターボ 特別仕様車 BLACK STYLE', true, 2592700, 2737900, '2026年新設の黒加飾、ターボ、アクティブフェイスパッケージ。'],
  ['custom', 'N-BOX CUSTOM', false, 1994300, 2139500, '2026年変更のフロントグリルとリアコンビランプ。'],
  ['custom-coordinate', 'N-BOX CUSTOM コーディネートスタイル', false, 2481600, 2626800, 'ダーククロームメッキ加飾。2トーンは選択仕様で全車標準と断定しない。'],
  ['custom-turbo', 'N-BOX CUSTOM ターボ', true, 2436500, 2581700, '2026年変更のCUSTOM外観とS07Bターボ。'],
  ['custom-turbo-coordinate', 'N-BOX CUSTOM ターボ コーディネートスタイル', true, 2598200, 2743400, 'ダーククロームメッキ加飾とターボ。2トーンは選択仕様。'],
]

const row = ([slug, name, turbo, ffPrice, awdPrice, feature], drive) => {
  const awd = drive === '4WD'
  const standard = slug === 'standard'
  const code = awd ? '5BA-JF6' : '5BA-JF5'
  return {
    id: `honda-202607-nbox-${slug}-${drive.toLowerCase()}-aa`,
    grade: `2026年7月 ${name}・${drive}・CVT・4人乗り`,
    code, length: 3395, width: 1475, height: awd ? 1815 : 1790,
    wheelbase: 2520, seats: 4, drive,
    ...(standard ? { weight: awd ? 970 : 910,
      fuelEconomy: { cycle: 'WLTC', kmPerL: awd ? 19.5 : 21.6 },
      sourceCatalog: standardCatalog(drive) } : {}),
    powertrain: `S07B 0.658L ガソリン${turbo ? 'ターボ・パドルシフト付' : ''}・CVT`,
    priceAtReleaseYen: awd ? awdPrice : ffPrice,
    source, releaseSource,
    sourceTableColumn: `${name} / ${awd ? '4WD' : '2WD'} / ${code} / 4 / 2026年7月改良${standard ? ` / Honda主要諸元表の先頭N-BOX標準車列 / ${awd ? 970 : 910}kg / WLTC ${awd ? 19.5 : 21.6}` : ''}`,
    sourceCondition: `${feature} 価格は2026年7月発表時の全国メーカー希望小売価格で、保険・登録諸費用を含まない。${standard ? `Honda現行主要諸元表の先頭N-BOX ${drive}標準車列の車重とWLTC。2026年7月改良の発売資料・価格に対応し、トヨタ認定中古車の同月個別票（${standardCatalog(drive)}）で型式・重量・WLTCを二次照合。9インチナビ装着時の括弧内燃費と混同しない。` : '公式PDFの車重・WLTCはオプション列の対応を確定できないため未登録。'}中古車では年式、改良前後の外観・装備、修復歴、整備履歴を現車で確認。`,
  }
}

export const phaseAAHondaNbox2026FaceliftSpecs = {
  'n-box:2': types.flatMap(type => [row(type, 'FF'), row(type, '4WD')]),
}
