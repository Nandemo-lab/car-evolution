// Six distinct paperwork decisions on existing buyer pages. Monetary examples
// are hypotheses, not used-car market prices or manufacturer specifications.
export const purchaseDocumentChoices = {
  'trade-in-vs-separate-sale': {
    title: '高い査定でも購入日に使えないとき',
    example: '仮定：下取りは70万円を購入代金から当日控除し、別売却は75万円を引渡しから14日後に振り込む。別売却は5万円高くても、購入日に現金70万円を一時的に用意できなければ同じ資金計画にならない。立替に金利や手数料が必要なら実額を5万円差から控除する。',
    rows: [
      ['下取り', '注文書の下取り控除額、残債精算の担当、購入代金の支払日を同じ明細で確認。'],
      ['別売却', '買取契約の減額条件、引渡日、振込日、旧車残債の一括返済日を確認。'],
      ['比較の結論', '両案の同じ日付の最終手取りと、購入日に実際に使える額を別列にする。'],
    ],
    href: '/first-year-car-cash-calendar.html', source: 'https://www.jpuc.or.jp/useful/article/loan/', label: 'JPUCの残債と売却の説明',
  },
  'sale-loan-balance-purchase-cash': {
    title: '残債が査定を超える日の現金',
    example: '仮定：確定査定90万円、一括返済見積り105万円、精算に別途必要な手数料が1万円なら、旧車を売る日に16万円の現金不足。査定90万円を次車の頭金に加える計算はできない。次の車の申込金10万円が同日なら当日必要な現金は26万円。',
    rows: [
      ['売却前', '金融会社の一括返済見積りに有効期限と振込先、所有者名義の解除条件があるか確認。'],
      ['引渡日', '買取契約の支払予定日と残債精算の担当を確認。自分の不足額をいつ払うか記録。'],
      ['次車の契約', '申込金の充当と納車前残金を分け、旧車の未確定査定を頭金に含めない。'],
    ],
    href: '/first-year-car-cash-calendar.html', source: 'https://www.jpuc.or.jp/useful/article/loan/', label: 'JPUCの残債と売却の説明',
  },
  'used-car-mileage-meter-replacement-check': {
    title: '交換前の記録が欠けたときの見積り',
    example: '仮定：交換後メーターの表示が2万kmでも、交換前の最終記録がないなら総走行距離は2万kmと確定できない。販売店が「5万km走行相当」と説明しても、裏付けの整備記録・交換記録と展示表示を確認できなければ、その数字を購入比較の確定条件に使わない。',
    rows: [
      ['記録あり', '交換前後の表示値と交換日の整備記録を注文書に添付し、計算過程を残す。'],
      ['記録なし', '走行距離不明として表示・保証・買取条件への影響を販売店に書面確認。'],
      ['価格の判断', '同じ車種の距離差だけで将来査定を推定せず、現車の整備状態と支払総額で比較。'],
    ],
    href: '/used-car-estimate-compare.html', source: 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hinshitsu.html', label: '自動車公正取引協議会の中古車品質表示',
  },
  'used-car-condition-checklist': {
    title: '発見した不具合を購入条件に変える',
    example: '仮定：候補Aは総額180万円でドア修理見積り8万円が別、候補Bは総額190万円で作動確認済み。Aの修理が購入後に自費なら初期支出は188万円で差は2万円。修理を販売店が納車前に負担する契約なら、8万円をAへ二重加算しない。',
    rows: [
      ['その場', '不具合の再現条件、写真、整備記録と車台番号を販売店と共有。'],
      ['注文前', '納車前修理の範囲と完了確認日、保証で対応する場合の免責を書面に残す。'],
      ['比較時', '販売店負担・自己負担・未確定を分け、未確定の修理額を0円にしない。'],
    ],
    href: '/used-car-estimate-compare.html', source: 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html', label: '自動車公正取引協議会の必要表示',
  },
  'used-car-registration-year-facelift-check': {
    title: '改良後の装備がない個体の契約前対応',
    example: '仮定：安全装備を条件に選んだ候補の支払総額が200万円。初度登録年だけで改良後と判断し、現車で装着を確認できないなら、「改良後相当」の値付けを理由に契約しない。装着証拠と販売書面が一致するまで購入比較の候補を保留する。',
    rows: [
      ['メーカー側', '発表日、適用開始日、対象グレードと装備の条件を当該年次資料で確認。'],
      ['個体側', '車台番号、初度登録年月、メーカー照会、装着状態を販売書面と現車で照合。'],
      ['不一致', '書面訂正または別候補の見積りを求め、年式から装備を推測しない。'],
    ],
    href: '/used-car-condition-checklist.html', source: 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html', label: '自動車公正取引協議会の必要表示',
  },
  'used-car-model-code-grade-verification': {
    title: '同型式の表示違いを見積りに残す',
    example: '仮定：7人乗りを条件に、支払総額230万円の在庫を候補にしたが、現車と車検証は8人乗り。座席を改造して7人として使えると仮定せず、希望条件を満たさない候補から外す。販売表示・注文書の訂正を受けても、230万円を別個体の価格へ転用しない。',
    rows: [
      ['仕様識別', '型式だけでなく車台番号、車検証の定員、グレードを個体の書面で照合。'],
      ['現車確認', '2列目と3列目の席・シートベルト、装着用品を販売員と一緒に確認。'],
      ['比較復帰', '訂正後の個体別支払総額、保証、整備条件を改めて取り、比較画面へ入力。'],
    ],
    href: '/used-car-condition-checklist.html', source: 'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html', label: '自動車公正取引協議会の必要表示',
  },
}
