// Fifteen distinct generation-shopping questions. Each side resolves to an
// individual official catalog row; unknown values remain unknown.
export const phase13GenerationDecisions = {
  'NOAH:70-vs-80': {
    left: ['noah', 1, 'toyota-201004-noah-g-ff-seven'], right: ['noah', 2, 'representative'],
    title: '7人乗りから8人乗りへ変える必要があるか',
    decision: '2010年Gの7人と2014年Xの8人を比べるなら、祖父母を乗せる日だけで8人が必要か数えます。後席ベンチと3列目を使う日は荷物置き場が減るため、乗員と荷物を同時に現車で試し、年式差の保証と整備費を見積書で分けてください。グレードも異なるため装備差を世代差だけに帰しません。',
  },
  'NOAH:80-vs-90': {
    left: ['noah', 2, 'representative'], right: ['noah', 3, '2022-gas-x-ff'],
    title: '80系Xの8人から90系Xの7人へ乗り換える条件',
    decision: '同じX・ガソリン・2WDでも2014年80系代表は8人、2022年90系Xは7人。8人同時乗車が必要な家庭は同じ車名だけで置き換えず、定員のある別グレードを探します。幅と高さの公表値が変わるため、1800mm級の車庫は用品込みで管理者に確認。JC08と未確認欄の燃費から実費差を推測しません。',
  },
  'PRIUS:30-vs-50': {
    left: ['prius', 2, 'representative'], right: ['prius', 3, 'representative'],
    title: '同じS・FFを選んでも車庫と電池状態は別判断',
    decision: '2009年30系Sと2015年50系SはともにFF・5人ですが、長さが80mm、幅が15mm変わり高さは20mm下がります。入口の旋回・乗降余裕を実車で試し、JC08の試験値の差を中古車の実燃費差と扱わないでください。年式差が大きいので駆動用電池診断と保証、修復歴を見積書で比較します。',
  },
  'PRIUS:50-vs-60': {
    left: ['prius', 3, 'representative'], right: ['prius', 4, 'representative'],
    title: 'SからZへの世代とグレードの同時変更',
    decision: '2015年50系Sから2023年60系Zへ替えると幅20mm・長さ60mm増え、高さ40mm下がります。Zの旋回半径5.4mを50系Sの5.1mと同じだと考えず、車庫入口を現車で試します。前者はJC08、後者はWLTCなので数値を引き算して燃料費差を作らず、対象グレードの同方式資料が必要です。',
  },
  'ALPHARD:20-vs-30': {
    left: ['alphard', 1, 'representative'], right: ['alphard', 2, 'representative'],
    title: '7人のガソリン同士でも車庫の高さが変わる',
    decision: '2008年240Sと2018年2.5S Aパッケージはどちらも2WD・7人ですが、全高が1900mmから1935mm、全長が4865mmから4950mmに変わります。1900mm制限の設備では旧型側も公表値が上限と同値で余裕ゼロです。装着用品と駐車場の重量制限を確認し、後席の動線とタイヤ・保証を同じ費用表で見ます。',
  },
  'ALPHARD:30-vs-40': {
    left: ['alphard', 2, 'representative'], right: ['alphard', 3, 'representative'],
    title: '同じ全幅でも全長と旋回を確認する',
    decision: '2018年2.5S Aパッケージと2023年Zは2WD・7人、全幅1850mm・全高1935mmが共通でも、40系は全長45mm増え最小回転半径が5.8mから5.9mになります。壁際の奥行きとバックドア開閉を現車で試します。JC08とWLTC、価格の異なるグレードを一つの性能差として扱わず、装備と保証を同じ見積条件へ戻してください。',
  },
  'VELLFIRE:20-vs-30': {
    left: ['vellfire', 0, 'toyota-200805-vellfire-24v-ff-seven'], right: ['vellfire', 1, 'representative'],
    title: '7人乗りを維持しても車幅と全長が増す',
    decision: '2008年2.4V・FFの7人から2015年2.5Z Aエディション・2WDの7人へ移る場合、全幅は1830mmから1850mm、全長は4850mmから4935mmです。車庫の壁とスライドドアの乗降余裕、三列目に人が座る日の荷室を現車で確認。燃費は旧10・15とJC08の測定方式が異なるため直接比較しません。異なるグレードの装備と整備状態は別の見積項目です。',
  },
  'VELLFIRE:30-vs-40': {
    left: ['vellfire', 1, 'representative'], right: ['vellfire', 2, 'representative'],
    title: '駐車枠の高さは40系でさらに確認する',
    decision: '2015年2.5Z Aエディションと2023年Z Premierはともに2WD・7人・幅1850mmですが、高さ1880mmから1945mm、長さ4935mmから4995mmへ変わります。立体駐車場の上限と車両重量、後端ゲートの開閉空間を先に確かめます。旧車JC08と新車WLTCは測定法が違うため費用差を数値だけで決めず、ターボ有無も別に確認します。',
  },
  'SIENTA:gen1-vs-gen2': {
    left: ['sienta', 0, 'representative'], right: ['sienta', 1, 'representative'],
    title: '7人のFF同士でも全長135mm差',
    decision: '2003年Xと2015年Gは両方ガソリン・2WD・7人、幅1695mmで、全長は4100mmから4235mmへ伸びます。狭い車庫の奥行きと後部ゲート、三列目を使った日の荷物を実車で試します。個別諸元の2003年Xは10・15モード19.0km/L、2015年GはJC08 20.2km/Lで測定方式が異なります。数値を直接引き算せず、整備と保証を別に見積もります。',
  },
  'SIENTA:gen2-vs-gen3': {
    left: ['sienta', 1, 'representative'], right: ['sienta', 2, 'representative'],
    title: '7人・2WDのガソリンで車高と燃費方式を分ける',
    decision: '2015年Gと2022年Zはともに7人・2WD・幅1695mmですが、長さ25mm、高さ20mm増えます。三列目を起こした日の荷物、駐車場の上限とスライドドアを現車で確認。前者のJC08 20.2km/Lと後者のWLTC 18.3km/Lを単純比較して旧車の方が省燃料とは判断しません。グレード装備と年式差を見積書で区別します。',
  },
  'SOLIO:ma15s-vs-ma36s': {
    left: ['solio', 1, 'suzuki-201101-solio-grade-1'], right: ['solio', 2, 'suzuki-201508-solio-hybrid-mx-ff'],
    title: '同じFF・5人でも幅と旋回は変化する',
    decision: '2011年Xと2015年HYBRID MXはどちらもFF・CVT・5人。全幅は1620mmから1625mmへ5mm増す一方、最小回転半径は5.0mから4.8mへ変わります。古い狭い駐車枠で車幅の公表値だけを見ずドアの開閉を実車で確認。JC08の二数値は同じ測定方式ですが、マイルドハイブリッドの整備と中古車の状態を含めて総費用を見ます。',
  },
  'SOLIO:ma36s-vs-ma37s': {
    left: ['solio', 2, 'suzuki-201508-solio-hybrid-mx-ff'], right: ['solio', 3, '2020-hybrid-mx-ff'],
    title: '同じHYBRID MXでも車体と測定方式が変わる',
    decision: '2015年MA36系と2020年MA37系のHYBRID MX・2WDは、長さ3710mmから3790mm、幅1625mmから1645mmに変わります。駐車枠の幅とスライドドアの開閉、後席を使った荷物を両車で試します。2015年JC08 27.8km/Lと2020年WLTC 19.6km/Lを直接引いて燃料費を作らず、保証・タイヤ交換費も別々に確認してください。',
  },
  'ROOX:b4-vs-bb': {
    left: ['roox', 0, 'nissan-202002-roox-s-ff'], right: ['roox', 1, 'nissan-202509-roox-s-ff'],
    title: '標準S・2WDで新旧の高さを測る',
    decision: '2020年B4系Sと2025年BB系Sは4人・3395×1475mmで、全高は1780mmから1785mmになります。1800mm制限なら新車の公表余裕は15mmで、用品や管理者の適合条件を含みません。新型SのWLTC 21.0km/Lを旧型Sの未確認値と比較せず、後席のドア操作と安全装備を発売時資料・現車で照合してください。',
  },
  'SERENA:c26-vs-c27': {
    left: ['serena', 3, 'nissan-201208-serena-20x-shybrid-ff-eight'], right: ['serena', 4, 'nissan-202111-serena-x-shybrid-ff-eight'],
    title: '8人乗りS-HYBRID同士でも測定方式を分ける',
    decision: '2012年C26 20Xと2021年C27 XはどちらもS-HYBRID・FF・8人、4685×1695×1865mmです。外寸が同じでも発売時期が9年違い、C26のJC08 15.2km/LとC27のWLTC 13.2km/Lは直接差額計算できません。プロパイロット等の支援装備も年次別の設定です。乗降・三列目と整備保証を実車で確認してください。',
  },
  'VOXY:60-vs-70': {
    left: ['voxy', 0, 'toyota-200408-voxy-trans-x-ff-five'], right: ['voxy', 1, 'toyota-201004-voxy-10061873'],
    title: '荷物優先のTRANS-Xを60系と70系で比べる',
    decision: '2004年初代と2010年2代目のTRANS-XをFF・5人で固定すると、幅1695mm・高さ1850mmは同じでも長さが4580mmから4595mmに変わります。5人を乗せたまま積む荷物の床長とバックドアの開閉は公表外寸から分からないため、実車に同じ荷物を積みます。初代側の燃費は本比較台帳で未確認。年式差の修理・保証と三列目不要の利用頻度を先に確認します。',
  },
}
