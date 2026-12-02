// The exact 2008 Style/X grade pages in Toyota's U-Car catalog are the
// evidence for this parking decision. No model-year inference is used.
export const phase58Rav4StyleGuide = {
  slug: 'rav4-2008-style-x-parking-drive', car: 'rav4',
  title: '2008年RAV4スタイルとX｜全長30mmとFF・4WDを見分ける',
  intro: '同じ2008年9月発売型でもスタイルとXでは公表全長が異なります。駐車枠に余裕が少ない中古車選びで、グレードと駆動方式を同時に固定します。',
  answer: '2008年9月のトヨタ個別諸元ではスタイルは全長4335mm、Xは4365mmです。両方とも全幅1815mm・全高1685mmで、スタイルとXの全長差は30mm。例えば車体全長4350mmを上限とする設備なら、数値上はスタイルに15mmの余り、Xは15mm超過です。ただし装着用品、設備規約、前後の安全な余裕を含む適合を保証しません。',
  imageOmittedReason: '2008年9月型のスタイルとXを正確に描き分けた制作画像はありません。現車の後部形状と装着用品をトヨタ公式資料に照合してください。',
  facts: [
    ['スタイルFF', 'DBA-ACA36W、4335×1815×1685mm、車両重量1460kg、10・15モード燃費13.4km/L'],
    ['スタイル4WD', 'DBA-ACA31W、4335×1815×1685mm、車両重量1520kg、10・15モード燃費12.6km/L'],
    ['Xの比較', '同年次のXは全長4365mm。FFはACA36W・1470kg、4WDはACA31W・1530kg。スタイルとの差は同じ駆動方式でも30mm'],
    ['幅と高さ', '上記のスタイル/X個別諸元は全幅1815mm・全高1685mm。全長だけで車庫への登録可否は決まらない'],
    ['燃費の方式', '上記は10モード／10・15モード欄の値。現行車のWLTC燃費とは直接差分を計算しない'],
  ],
  inspection: '中古広告の「RAV4」だけでは全長4335mmを採用しません。車検証の型式とグレード書面を照らし、2008年9月改良型のスタイルかXかを確認します。同じACA31W/ACA36Wでもグレードにより車長が異なるため、型式単独では判断しません。後方の用品や外装修理も現車で確かめます。',
  fieldCheck: '全長4350mmの仮の設備上限なら、スタイルの15mmはゲート開閉や人の通路として使える余裕ではありません。設備管理者へグレード、型式、実車寸法と装着用品を伝えて登録可否を聞き、許された条件で停止位置を確認します。冬用タイヤ、後付け用品、駆動方式と整備記録は個体別に確認してください。',
  decision: '自宅設備が全長に厳格な制限を持つなら、まず管理者が許容する個体か判定します。FFと4WDの違いは同年次の車両重量と10・15燃費を条件付きで比べ、購入総額、整備、使用する道とタイヤを別に評価します。Xの装備が必要ならスタイルの車長だけを理由に代替できるとは決めず、実車の装備表と見積書を確認します。',
  checkSteps: ['駐車設備の全長・全幅・全高・重量の制限と測り方を管理者へ確認する。', '2008年9月型のスタイル／X、FF／4WDの個別諸元と販売書面を一致させる。', '装着用品込みの現車と停止位置を確認し、購入総額と整備・保証を別に比較する。'],
  sources: [
    ['トヨタ：2008年9月RAV4スタイルFF個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200809/10050287/'],
    ['トヨタ：同スタイル4WD個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200809/10050282/'],
    ['トヨタ：同X FF個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200809/10050292/'],
    ['トヨタ：同X 4WD個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200809/10050289/'],
  ],
  related: '/cars/rav4.html',
  actionHref: '/choose-two-vehicles.html?left=rav4%3A4', actionLabel: '2008年型の仕様を選んで比較する',
}
