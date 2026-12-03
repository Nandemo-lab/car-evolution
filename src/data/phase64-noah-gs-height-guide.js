// Toyota individual April/June 2010 grade records: standard Si, Si G's and
// Si G's version EDGE. Grade, tyre and height must match the exact car.
export const phase64NoahGsHeightGuide = {
  slug: 'noah-70-2010-si-gs-edge-height-tires', car: 'noah',
  title: '2010年ノアSiとG’s／EDGE｜全高30mmと18インチ交換費',
  intro: '同じ70系ノアSiのFF・7人乗りでも、2010年4月の標準車と6月のG’s、EDGEでは車高とタイヤが異なります。車庫の高さ制限と中古車の交換費用を購入前に確認します。',
  answer: 'トヨタ個別諸元で2010年4月Siは全高1850mm・1600kg、6月Si G’sは1820mm・1610kg、G’sバージョンEDGEは1820mm・1620kgです。全車DBA-ZRR70W、4635×1720mm、FF・7人乗りでJC08モード13.6km/L。G’sは205/60R16、EDGEは215/45R18なので、同じG’s名やカタログ燃費を理由に交換タイヤ費用を同一扱いしません。車高30mm差は公表標準値であり、設備適合を保証しません。',
  imageOmittedReason: '2010年4月Siと6月G’s／EDGEを正確に描き分けた照合済み制作画像はありません。外装部品とタイヤはトヨタ個別諸元および現車で照合してください。',
  facts: [
    ['Si 標準・2010年4月', 'DBA-ZRR70W、4635×1720×1850mm、1600kg、FF・7人、205/60R16、JC08 13.6km/L'],
    ['Si G’s・2010年6月', '同型式・長さ幅、全高1820mm、1610kg、205/60R16、JC08 13.6km/L'],
    ['Si G’s EDGE・2010年6月', '同型式・長さ幅、全高1820mm、1620kg、215/45R18、JC08 13.6km/L'],
    ['車庫の全高', 'G’s/EDGEの公表1820mmは標準Siより30mm低い。仮に設備上限1830mmなら標準Siは20mm超過、G’sは10mm下回るが入庫可否を保証しない'],
    ['交換用品', 'EDGEの215/45R18と通常G’sの205/60R16はサイズが異なる。現車タイヤ4本の摩耗と見積もり、指定サイズ・ホイールを確認'],
    ['価格と燃費', '発売時新車価格は標準Si252万円、G’s283.5万円、EDGE315万円。中古販売価格ではない。同じJC08 13.6km/Lは実燃費を保証しない'],
  ],
  inspection: '型式DBA-ZRR70Wのみでは標準Si、G’s、EDGEを区別できません。車検証の定員と販売書面の正式グレード・年次を合わせ、タイヤ側面のサイズ、足回り、バンパーや後付け用品の状態を現車で確認します。2011年発売の同名G’sを2010年6月EDGEと混同しません。',
  fieldCheck: '駐車設備の高さ制限は測定方法、入口と停止位置、重量、幅も管理者に確認します。1820mmの公表車高に10mmの差があっても、装着用品や路面・タイヤの条件で通過できるとは判断しません。車高だけで選ばず、指定タイヤの調達可能性と交換費、整備履歴も確認してください。',
  decision: '車庫の全高制限が厳しいなら管理者の登録条件と現車で判定します。EDGEの見た目を重視する場合は18インチの摩耗、銘柄、交換見積もりを別行に置き、通常G’sの16インチ費用と混ぜません。すべて同じJC08燃費のため燃料差を創作せず、中古の支払総額、修復歴、保証と足回り状態で比較します。',
  checkSteps: ['2010年4月Si／6月G’s・EDGEの正式グレード、FF、7人乗りを販売書面と車検証で合わせる。', '設備管理者の車高・幅・重量条件と用品込み現車の入庫、タイヤ指定サイズを確認する。', 'タイヤ4本の残量と交換見積もり、足回り整備、保証を支払総額に加えて比べる。'],
  sources: [
    ['トヨタ：2010年4月ノアSi FF・7人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061840/'],
    ['トヨタ：2010年6月ノアSi G’s個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201006/10061883/'],
    ['トヨタ：2010年6月ノアSi G’sバージョンEDGE個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201006/10061881/'],
  ],
  related: '/noah-70-2010-si-seven-eight-4wd-parking.html',
  actionHref: '/choose-two-vehicles.html?left=noah%3A1', actionLabel: '同年SiとG’sの仕様を比較する',
}
