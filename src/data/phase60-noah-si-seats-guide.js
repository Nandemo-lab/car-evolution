// Toyota's April 2010 grade-specific pages identify the FF seven-seat,
// 4WD seven-seat and 4WD eight-seat Si as distinct configurations.
export const phase60NoahSiSeatsGuide = {
  slug: 'noah-70-2010-si-seven-eight-4wd-parking', car: 'noah',
  title: '2010年ノアSiの7人・8人乗り｜4WDと車庫幅を同時に確認',
  intro: '70系ノアの同年Siでも、座席数と駆動方式で型式・重量・燃費の行が分かれます。中古広告の「Si」だけでは決まらない条件をトヨタ個別諸元で照合します。',
  answer: '2010年4月Siの4WDは、7人乗りが1680kg、8人乗りが1690kgです。両方DBA-ZRR75W、4635×1720×1875mm、JC08モード12.4km/Lなので、型式・車体寸法・公表燃費だけでは座席数を判定できません。一方SiのFF・7人乗りはDBA-ZRR70W、1600kg、全高1850mm、JC08モード13.6km/L。同年の個別諸元値であり、現在の実燃費や装備を保証しません。',
  imageOmittedReason: '2010年4月Siの7人乗り・8人乗りを個別に正確に描き分けた照合済み制作画像はありません。販売車の後席とトヨタ個別諸元を照合してください。',
  facts: [
    ['Si FF・7人', 'DBA-ZRR70W、4635×1720×1850mm、1600kg、JC08モード13.6km/L'],
    ['Si 4WD・7人', 'DBA-ZRR75W、4635×1720×1875mm、1680kg、JC08モード12.4km/L'],
    ['Si 4WD・8人', 'DBA-ZRR75W、4635×1720×1875mm、1690kg、JC08モード12.4km/L'],
    ['車庫の制限', 'Siの幅1720mm・全長4635mmにミラー、ドア開閉、用品の余裕は含まれない。設備の登録条件を個別に確認'],
    ['燃費の条件', '上記はすべて同じ2010年4月型のJC08公表値。10・15モード燃費や実燃費を同じ列へ混ぜない'],
  ],
  inspection: '4WDの7人／8人は型式DBA-ZRR75Wが共通です。車検証の乗車定員と販売書面、現車の2列目座席構成を合わせて確認します。メーカーオプションや後付け用品、座席交換の有無も販売店へ確認し、カタログの標準値を中古個体に無条件で転用しません。',
  fieldCheck: '駐車設備の全幅・全長・全高・重量制限は管理者の規定で確認します。1720mmは車体幅で、サイドミラーや人の通路幅を含みません。FFと4WDの全高差25mmも公表標準値なので、装着用品と実車の設備適合は現車で確かめてください。 高さ1,860mm制限を例にすると掲載FF・7人の1,850mmは数値上10mm余裕、4WD・7人／8人の1,875mmは15mm超過します。8人が必須なら掲載3仕様では4WD・8人を検討することになるため、駐車制限と定員を別々に通過できるか先に確認し、通れなければ別グレードを探します。',
  decision: '8人分の乗車定員が必要なら4WD・8人の現車座席と車検証を優先します。7人でよいならFF・7人と4WD・7人を駐車条件、路面、タイヤ、整備状態と支払総額で比較します。公表燃費差だけで年間費用や4WDの必要性を断定しません。',
  checkSteps: ['車検証で2010年4月型Siの型式、駆動方式、乗車定員を照合する。', '車庫の幅・高さ・重量制限とミラー・ドア開閉余地を現車で確かめる。', '整備記録、タイヤ、支払総額、保証範囲を個体ごとに比較する。'],
  sources: [
    ['トヨタ：2010年4月ノアSi FF・7人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061840/'],
    ['トヨタ：同Si 4WD・7人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061842/'],
    ['トヨタ：同Si 4WD・8人乗り個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201004/10061846/'],
  ],
  related: '/cars/noah.html',
  actionHref: '/choose-two-vehicles.html?left=noah%3A1', actionLabel: '70系ノアのグレードを比較する',
}
