// Editorial calculations use illustrative amounts only. The dated contracts,
// estimates and manufacturer rows on the host pages remain the source of facts.
export const costDocumentDecisions = {
  'freed-gb5-used-check': ['年式差の支払総額を年額へ直す', '仮定：2016年車150万円、2022年車210万円、5年保有なら購入時の60万円差は年12万円。これは修理額の予測ではない。両車の5年後査定が違えば、実際の査定提示を差し引いて再計算する。', '二台の注文書の支払総額、点検記録、保証書、同日査定の有効期限。', '/used-car-estimate-compare.html'],
  'noah-70-used-check': ['7人で足りない日の代替費用', '仮定：8人で移動する日が年4日、別車両の手配が1日1.5万円なら年6万円。7人車の価格が安くても、5年では手配費30万円を別に見込む。実際の利用条件と見積りに置き換える。', '車検証の乗車定員、販売店の支払総額、実際に使える代替交通の見積り。', '/first-year-car-cash-calendar.html'],
  'stepwgn-rp-family-used-check': ['席数の変更を買い替え日に反映', '仮定：8人乗りが必要なのは2年間で、7人乗りの見積差が20万円、2年後の売却差が5万円なら残る差は15万円。2年後に買い替える費用・借入精算はこの15万円とは別に必要。', '車検証の定員と座席、2年後の一括返済予定額、現時点の査定書。', '/trade-in-vs-separate-sale.html'],
  'solio-family-used-check': ['装備差を月額だけで判断しない', '仮定：装備を使う候補の支払総額が18万円高く、3年保有なら単純差は月5,000円。ただし利息、整備、売却額を含まないため、月額返済との差額として扱わない。', '同じ補償・整備条件の注文書、装備の現車作動記録、ローン返済表。', '/used-car-estimate-compare.html'],
  'spacia-mk53s-used-check': ['交換が必要な費用は初月へ', '仮定：片方の支払総額が8万円安くても、購入後すぐにタイヤ6万円と電池2万円の交換見積りがあれば初年度の支出差はゼロ。双方の見積りに同じ費用が含まれる場合は重ねない。', 'タイヤの製造年と溝、点検書面、交換見積りと納車整備の内訳。', '/first-year-car-cash-calendar.html'],
  'n-box-jf3-used-check': ['保証の残り月と整備を別列に', '仮定：Aは保証残り6か月・支払総額120万円、Bは18か月・130万円なら10万円差。保証外の12か月に10万円の修理が必ず起こるという意味ではない。対象部品と免責を先に照合する。', '両車の保証書、車台番号、納車時走行距離、必要整備の個別見積り。', '/used-car-condition-checklist.html'],
  'n-box-jf5-used-check': ['冬の用品費と売却時期を分ける', '仮定：4WDの購入差20万円、冬タイヤ追加が両候補とも8万円なら差額は20万円のまま。FFに冬タイヤを付けない条件で比べず、3年後の査定を推測で上乗せしない。', '同じ年式・タイヤ条件の注文書、車検証の型式、実際の査定提示。', '/used-car-estimate-compare.html'],
  'noah-80-used-check': ['次回車検前の売却で残債を見る', '仮定：24か月後の査定100万円、ローン一括返済115万円なら売却時に15万円不足。年式が新しい方の査定を自動で高くせず、もう一台も同じ24か月時点で計算する。', '金融機関の24か月後返済予定額、同日時点の査定条件、車検満了日。', '/sale-loan-balance-purchase-cash.html'],
  'sienta-10-seats-used-check': ['動力差の燃料回収を実額で確認', '仮定：HEVの支払総額が25万円高く、年1万円だけ燃料を節約する見積りなら5年で5万円。残る20万円は売却額・整備・保険の実見積りがなければ回収したとみなさない。', '同じ走行距離と燃料単価の試算、支払総額、保証条件、個別査定。', '/choose-two-vehicles.html'],
  'prius-30-50-used-check': ['異なる測定方式を燃料差にしない', '仮定：価格差35万円、5年保有なら年7万円の購入時差。公表燃費の試験方式が異なる場合、この7万円から燃料差を引かず、個別の利用記録・同条件の燃料見積りを別に置く。', '販売見積書、測定方式が記載された各メーカー資料、点検記録。', '/used-car-estimate-compare.html'],
  'n-box-jf1-used-check': ['低価格車の初期整備を支払月で見る', '仮定：初期Gの支払総額80万円、2015年ターボLは105万円。前者で納車直後の確定整備15万円が必要なら差額は10万円。未確定の将来故障を同じ確定費用として足さない。', '二台の納車整備内訳、正式グレードが分かる書面、保証書。', '/first-year-car-cash-calendar.html'],
  'voxy-80-used-check': ['年式差の残債を同じ日に揃える', '仮定：3年後に2014年車の査定60万円・残債45万円、2019年車の査定90万円・残債110万円なら、売却時手取りは前者15万円、後者は20万円の不足。これは仮定で、現在の値札差だけでは判定できない。', '同日の査定書、有効期限、一括返済見積り、修復歴の表示。', '/sale-loan-balance-purchase-cash.html'],
  'noah-voxy-90-used-check': ['同じ90系でも付帯条件を揃える', '仮定：Aの支払総額300万円、Bは310万円。ただしAの必要な納車整備8万円が別契約なら実際の初期支出差は2万円。整備が購入に必須の費用なら価格表示の範囲も確認する。', '両車の支払総額と整備内訳、保証の有無、車検証と車台番号。', '/used-car-estimate-compare.html'],
  'repair-before-selling-car-as-is-replacement-cost': ['修理後査定の期限も費用差へ', '仮定：現状査定60万円、修理後65万円、修理代10万円なら修理案は5万円不利。さらに修理期間の代車が2万円なら差は7万円。査定が条件付きなら65万円は確定収入として扱わない。', '同一買取先の二条件の査定書と期限、修理見積り、代車料金、残債精算書。', '/sale-loan-balance-purchase-cash.html'],
  'used-car-delivery-cash-optional-insurance-loan': ['振込期限を月別に分ける', '仮定：総額220万円、借入180万円、頭金40万円のうち申込時10万円・納車前30万円なら、別契約の任意保険12万円を納車前に払う場合、納車前月の現金は42万円。申込時10万円を二度加算しない。', '注文書、申込金の充当記録、融資実行日、保険の初回払込通知。', '/first-year-car-cash-calendar.html'],
  'second-car-household-first-year-overlapping-cost': ['二台の駐車契約が重なる月', '仮定：追加駐車場が月1.2万円で初年度12か月必要なら14.4万円。旧車を4か月後に売り解約できる案では4.8万円、差は9.6万円。解約予告や日割り条件は契約書で置き換える。', '駐車場の契約開始日・解約予告、旧車引渡日、二台の返済予定表。', '/first-year-car-cash-calendar.html'],
  'inspection-before-replacement-repair-or-sell': ['車検と納車の空白期間を数える', '仮定：車検前売却後の代替交通が月3万円で2か月なら6万円。車検後6か月使う案の手取り差10万円と比較しても、保険・燃料・査定の変動は未計上。納車日がずれたら月数からやり直す。', '車検証の満了日、納車予定の確約書面、査定期限、代替交通の見積り。', '/first-year-car-cash-calendar.html'],
  'used-car-contract-cancellation-timing': ['申込金の処理を支払総額と分ける', '仮定：支払総額200万円、申込時に10万円を払い、契約成立後の残金が190万円なら総額は200万円のまま。取消し時に10万円が返るか、費用が発生するかは約款と進行状況によるため、サイトでは推定しない。', '注文書、約款、申込金の領収書、ローン審査結果、取消し通知の控え。', '/first-year-car-cash-calendar.html'],
  'used-car-recycling-fee-estimate-check': ['預託金相当額の二重計上を止める', '仮定：支払総額150万円の内訳に預託金相当額1.2万円が入るなら、購入時現金は150万円であり151.2万円ではない。売却時も査定額に含むか別に精算するか買取明細で確かめる。', '車両のリサイクル料金照会結果、販売注文書の内訳、売却時の精算書。', '/used-car-estimate-compare.html'],
  'used-car-recall-status-before-purchase': ['未実施対策の所要日を引渡日に反映', '仮定：対策作業まで14日、納車予定が7日後なら少なくとも7日の空白が生じる可能性がある。代替交通が1日2,000円なら7日で1.4万円。ただし実際の日程・費用負担は販売店と実施店に確認する。', '車台番号での公式照会結果、対策実施記録、予約日、注文書の納車条件。', '/first-year-car-cash-calendar.html'],
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])
const official = slug => {
  if (slug === 'used-car-recycling-fee-estimate-check') return ['https://www.jars.gr.jp/', '自動車リサイクル料金の公式照会']
  if (slug === 'used-car-recall-status-before-purchase') return ['https://renrakuda.mlit.go.jp/renrakuda/recall-search.html', '国土交通省のリコール検索']
  if (slug === 'used-car-contract-cancellation-timing') return ['https://www.kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf', '国民生活センターの中古車購入資料']
  if (/sell|sale|resale|inspection-before|noah-80|voxy-80/.test(slug)) return ['https://www.jpuc.or.jp/useful/article/loan/', '日本自動車購入協会の残債と売却の説明']
  return ['https://www.aftc.or.jp/contents/am/shiharai/index.html', '自動車公正取引協議会の支払総額の説明']
}

export function renderCostDocumentDecision(slug) {
  const item = costDocumentDecisions[slug]
  if (!item) return ''
  if (item.length !== 4 || !item[1].startsWith('仮定：') || item[2].length < 20) throw Error(`${slug}: missing calculation or document`)
  const [source, sourceLabel] = official(slug)
  return `<section data-phase-p-cost-document="${escape(slug)}"><h2>${escape(item[0])}</h2><p>${escape(item[1])}</p><p><strong>購入前に照合：</strong>${escape(item[2])}</p><p>例の金額と日程は仮定です。車両の公式諸元から見積額や査定額は算出していません。実額と条件を同じ日付の書面に置き換え、<a href="${escape(item[3])}">自分の費用・時期を試算</a>してください。</p><p><a href="${escape(source)}" rel="noopener noreferrer">${escape(sourceLabel)}</a>。公式資料の適用範囲と個別契約の条件は分けて確認します。</p></section>\n`
}
