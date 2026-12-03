// The three April 2010 Toyota individual pages, with the same release month,
// separate G FF, G 4WD and Si 4WD by width, height and curb weight.
export const phase61NoahGSiWidthGuide = {
  slug: 'noah-70-2010-g-vs-si-4wd-garage-width', car: 'noah',
  title: '2010年ノアGとSiの4WD｜1695mm・1720mmの車庫幅判断',
  intro: '同じ70系ノア、2010年4月型でもGとSiは全幅が異なります。FF・4WDを固定した公式諸元で、機械式駐車場や購入候補の条件を整理します。',
  answer: 'トヨタの2010年4月個別諸元では、7人乗りG 4WDは4595×1695×1875mm、1670kg。Si 4WD・7人乗りは4635×1720×1875mm、1680kgです。Siは全幅25mm、全長40mm大きい一方、両者のJC08公表燃費は12.4km/L。G FF・7人乗りは4595×1695×1850mm、1590kg、同13.6km/Lです。幅1700mmを上限とする設備ではGの公表車体幅だけなら5mm下回りますが、適合や開閉余地は意味しません。',
  imageOmittedReason: '2010年型G・Siの前後形状を正しく描き分けた照合済み制作画像はありません。公式個別諸元と現車を合わせて確認してください。',
  facts: [
    ['G FF・7人', 'DBA-ZRR70G、4595×1695×1850mm、1590kg、JC08モード13.6km/L'],
    ['G 4WD・7人', 'DBA-ZRR75G、4595×1695×1875mm、1670kg、JC08モード12.4km/L'],
    ['Si 4WD・7人', 'DBA-ZRR75W、4635×1720×1875mm、1680kg、JC08モード12.4km/L'],
    ['幅と長さの差', '同年4WDのGからSiにすると公表全幅は25mm、全長は40mm増える。全高は両方1875mm'],
    ['幅1700mmという仮の上限', 'Gは公表車体幅で5mm下回り、Siは20mm上回る。5mmは車庫への出入りやドア開閉の安全余裕を示さない'],
    ['燃費と駆動', 'JC08欄の値で同年G FFは13.6、G/Si 4WDは12.4km/L。実走燃費や別モードの値とは直接比較しない'],
  ],
  inspection: '中古広告の「70系ノア」のみでは1695mmを採用できません。GはDBA-ZRR75G、SiはDBA-ZRR75Wを車検証と販売書面で照合し、乗車定員7人も確認します。エアロや後付け用品、交換タイヤ、車両状態は標準諸元から判断せず現車を確かめます。',
  fieldCheck: '設備管理者に「幅1700mm」の測定対象と例外規定、全長・全高・重量制限を確認します。公表幅にはミラーやドアを開ける空間は含まれず、Gの5mm差だけで登録できると判断しません。上限を1項目でも超えるSiを見込みで契約せず、登録可否を先に確定します。',
  decision: '車庫が幅で厳しい場合、まずGとSiそれぞれの現車が規約に適合するか判断します。どちらも入るなら必要な後席配置、整備履歴、タイヤ、保証、支払総額で選びます。FFと4WDの公表燃費差は購入個体の年間燃料費を保証しないので、距離と利用路面を別に検討します。',
  checkSteps: ['管理者から全幅・全長・全高・重量の制限と測定方法を確認する。', '車検証の型式・定員と2010年4月のG/Si・FF/4WD個別諸元を照合する。', '装着用品を含む現車の入庫可否と、支払総額・整備・保証をそれぞれ確認する。'],
  sources: [
    ['トヨタ：2010年4月ノアG FF・7人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061857/'],
    ['トヨタ：同G 4WD・7人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061860/'],
    ['トヨタ：同Si 4WD・7人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061842/'],
  ],
  related: '/noah-70-2010-si-seven-eight-4wd-parking.html',
  actionHref: '/choose-two-vehicles.html?left=noah%3A1', actionLabel: 'GとSiの公式諸元を比較する',
}
