// Exact published-grade configurations. Only certified fuel-economy defaults;
// actual payment, fuel price, annual costs, and resale remain blank.
const configs = Object.freeze({
  'voxy-90-gas-vs-hybrid-choice': {
    prefix: 'voxy', firstLabel: 'ガソリン車', secondLabel: 'ハイブリッド車',
    firstEconomy: 15.0, secondEconomy: 23.0,
    sourceUrls: ['https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202201/10141624/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202201/10141619/'],
    intro: '上の2022年S-Z・FF・7人のWLTC値を初期値にしています。中古車の実際の支払総額と燃料単価は未入力です。年式・グレード・駆動方式が異なる場合は燃費欄も購入候補の資料に置き換えてください。',
    context: 'S-Zの2022年7人乗り同士に限る例です。S-G・8人乗りやE-Fourへこの初期値を流用せず、個別諸元を確認してください。',
    modulePath: '/src/voxy-fuel-choice.js'
  },
  'nbox-jf5-na-vs-turbo-choice': {
    prefix: 'nbox', firstLabel: 'CUSTOM 自然吸気車', secondLabel: 'CUSTOM ターボ車',
    firstEconomy: 21.5, secondEconomy: 20.3,
    sourceUrls: ['https://www.honda.co.jp/auto-archive/nbox/2026/common/pdf/nbox_spec_list.pdf', 'https://global.honda/jp/news/2023/4231005-n-box.html'],
    intro: 'N-BOX CUSTOM・FF・4人同士で、Hondaの2026年6月終了モデル主要諸元の公表WLTC 21.5／20.3km/Lを初期値にしています。自然吸気車とターボ車の見積総額、普段の給油単価を入力してください。ターボの動力性能と費用を分け、燃料費で購入差を必ず回収できるとは扱いません。',
    context: '2023年発売時のCUSTOM同士の購入検討用です。4WD、JOY、標準N-BOXや後年改良車に初期値を流用せず該当年次資料を確認してください。CUSTOMの標準タイヤサイズは自然吸気とターボで異なるため、交換見積りや消耗品費は同額と決めつけず確認します。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'serena-c28-gas-vs-epower-choice': {
    prefix: 'serena', firstLabel: 'ハイウェイスターV ガソリン車', secondLabel: 'e-POWER ハイウェイスターV',
    firstEconomy: 13.0, secondEconomy: 19.3,
    sourceUrls: ['https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3', 'https://global.nissannews.com/ja-JP/releases/221128-01-j'],
    intro: '初期C28・2WD・8人のハイウェイスターV同士で、日産の旧型主要諸元に掲載されたWLTC 13.0／19.3km/Lを初期値にしています。e-POWERはガソリンで発電するため両候補とも給油単価で比較できます。2022年発表の希望小売価格ではなく、購入候補の実際の支払総額を入力してください。',
    context: '初期の2WD・8人用です。LUXION、e-4ORCE、4WDや後年のグレード変更車へ数値を流用しないでください。機械式駐車場の重量上限や必要な運転支援、チャイルドシート装着時の通路・三列目は費用とは別に確認します。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'stepwgn-2022-gas-vs-ehev-choice': {
    prefix: 'stepwgn', firstLabel: 'SPADA ガソリン車', secondLabel: 'SPADA e:HEV車',
    firstEconomy: 13.7, secondEconomy: 19.6,
    sourceUrls: ['https://www.honda.co.jp/auto-archive/stepwgn/normal/2025/webcatalog/performance/', 'https://global.honda/jp/news/2022/4220526-stepwgn.html'],
    intro: '6代目の2025年4月終了モデルのHonda公式性能ページで確認したSPADA・FFの公表WLTC 13.7／19.6km/Lが燃費の初期値です。比較する中古SPADAの支払総額と実際の給油単価を入力してください。',
    context: 'SPADA・FF・7人同士を想定した計算です。AIR、PREMIUM LINE、4WD、2025年以降の改良車に初期値を流用しないでください。3列目使用時の荷物、2列目の通路、車庫でのテールゲート開閉は金額と別に判断します。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'freed-2024-gas-vs-ehev-choice': {
    prefix: 'freed', firstLabel: 'AIR ガソリン車', secondLabel: 'AIR e:HEV車',
    firstEconomy: 16.5, secondEconomy: 25.6,
    sourceUrls: ['https://global.honda/jp/news/2024/4240627-freed.html', 'https://www.honda.co.jp/factbook/auto/FREED/202406/4240627-freed.pdf'],
    intro: 'Hondaの2024年6月発売資料にあるAIR・FF・6人同士のWLTC公表値16.5／25.6km/Lを初期値にしています。現在の購入見積りと燃料単価は空欄です。実燃費が分かる場合はそれぞれの候補の数値へ変更してください。',
    context: 'AIRの2024年発売FF・6人乗りが対象です。AIR EX、CROSSTAR、4WDや後年の仕様へ初期値を流用しないでください。短距離送迎と高速移動では燃費差が変わるため、普段の使い方に合う2条件を試します。購入前に実車でチャイルドシートを指定席に装着し、3列目への通路と荷室を確認してください。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'yaris-2020-gas-vs-hybrid-choice': {
    prefix: 'yaris', firstLabel: '1.5L G CVT ガソリン車', secondLabel: 'HYBRID G',
    firstEconomy: 21.4, secondEconomy: 35.8,
    sourceUrls: ['https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS/202002/10127869/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS/202002/10127862/'],
    intro: 'トヨタ2020年2月の個別諸元で確認したG・1.5L・FF・CVT（MXPA10）とHYBRID G・FF（MXPH10）のWLTC 21.4／35.8km/Lを初期値とします。支払総額や燃料単価は利用者が入力します。',
    context: '1.0LのG、6MT、4WD、E-Fourおよび後年改良型とは異なります。短距離の市街地通勤と高速道路中心では燃料費差が変わります。中古車では整備記録、保証内容、車両状態と実際の見積りを照合してください。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'aqua-2021-ff-vs-efour-choice': {
    prefix: 'aqua', firstLabel: 'Z・FF', secondLabel: 'Z・E-Four',
    firstEconomy: 33.6, secondEconomy: 30.0,
    sourceUrls: ['https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202107/10139540/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202107/10139544/'],
    intro: '2021年7月発売のZ・FF（MXPK11）とZ・E-Four（MXPK16）の公式個別諸元で確認したWLTC総合燃費33.6／30.0km/Lが初期値です。両車はハイブリッドで、駆動方式を比較します。燃料単価・購入見積りはご自身の実際の条件を入力してください。',
    context: '市街地WLTC 33.8／30.6km/L、高速道路WLTC 32.0／28.7km/Lを使った感度比較もできますが、実燃費の予測ではありません。降雪時の利用経路と坂、冬用タイヤと交換費、駐車場の高さ制限（Z・E-Fourは公表全高1505mm）を費用から独立して確認してください。4WDは冬用タイヤの代わりになりません。Bや後年のGR SPORTの数値とは混ぜません。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'corolla-cross-2025-z-vs-gr-sport': {
    prefix: 'corollacross', firstLabel: 'Z・FF', secondLabel: 'GR SPORT・4WD',
    firstEconomy: 26.4, secondEconomy: 23.3, economyRow: 'WLTCモード',
    sourceUrls: ['https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_CROSS/202505/10158206/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_CROSS/202508/10158205/'],
    intro: '2025年5月ハイブリッドZ・FF（6AA-ZVG13）と8月GR SPORT・4WD（6AA-MXGH15）の公表WLTC 26.4／23.3km/Lが初期値です。両車ともハイブリッドですが駆動・動力・装備が異なります。購入候補の支払総額と給油単価を入力してください。',
    context: 'GR SPORTは全高が20mm低い一方、掲載例の車両重量は100kg重くなります。車庫の高さだけでなく重量制限とタイヤ外幅も管理者に確認してください。高い燃費値が雪道・坂道や走行性能の有利さを意味するわけではありません。タイヤ交換・保険・整備の年額は各候補の見積りで比較し、GR SPORTの価格差を燃料費で回収できるとは扱いません。',
    modulePath: '/src/ownership-calculator-entry.js'
  },
  'sienta-10-gas-vs-hybrid-choice': {
    prefix: 'sienta', firstLabel: 'ガソリン車', secondLabel: 'ハイブリッド車',
    firstEconomy: 18.3, secondEconomy: 28.2,
    sourceUrls: ['https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144761/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144740/'],
    intro: '2022年8月Z・FF・7人同士のトヨタ公表WLTC 18.3／28.2km/Lが初期値です。購入費は発売時本体価格ではなく、実際の見積総額を入力してください。燃料単価も未入力です。',
    context: 'シエンタでは3列目を使う頻度と、街中の送迎・遠出の距離を先に確認します。荷室や5人乗り/E-Fourの条件が違う候補は、燃費も見積りもその仕様に置き換えてください。',
    modulePath: '/src/ownership-calculator-entry.js'
  }
})

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export function ownershipCalculatorFor(guide) {
  const config = configs[guide.slug]
  if (!config) return null
  // Fail generation instead of silently using another trim or missing source.
  const row = guide.rows.find(([name]) => name === (config.economyRow ?? 'WLTC公表燃費'))
  if (!row || row[1] !== `${config.firstEconomy.toFixed(1)} km/L` || row[2] !== `${config.secondEconomy.toFixed(1)} km/L` ||
      !config.sourceUrls.every(url => guide.sources.some(source => source.url === url))) {
    throw Error(`Ownership calculator defaults do not match the published sources: ${guide.slug}`)
  }
  return { html: render(config), modulePath: config.modulePath }
}

function render(config) {
  return `<section class="voxy-fuel-choice" data-ownership-section aria-labelledby="${config.prefix}-fuel-title"><h2 id="${config.prefix}-fuel-title">候補車2台の購入・維持・売却を自分の保有年数で比較</h2><p>${escape(config.intro)}</p><form id="${config.prefix}-fuel-choice-form" data-ownership-calculator data-first-label="${escape(config.firstLabel)}" data-second-label="${escape(config.secondLabel)}"><label>年間走行距離（km）<input name="distance" type="number" min="0" max="100000" step="1" inputmode="numeric" value="10000" required></label><label>燃料単価（円/L）<input name="fuelPrice" type="number" min="1" max="1000" step="0.1" inputmode="decimal" placeholder="給油単価を入力" required></label><label>${escape(config.firstLabel)}の支払総額（円）<input name="gasTotal" type="number" min="0" max="100000000" step="1" inputmode="numeric" placeholder="見積書の総額" required></label><label>${escape(config.secondLabel)}の支払総額（円）<input name="hybridTotal" type="number" min="0" max="100000000" step="1" inputmode="numeric" placeholder="見積書の総額" required></label><label>${escape(config.firstLabel)}の燃費（km/L）<input name="gasEconomy" type="number" min="0.1" max="100" step="0.1" inputmode="decimal" value="${config.firstEconomy.toFixed(1)}" required></label><label>${escape(config.secondLabel)}の燃費（km/L）<input name="hybridEconomy" type="number" min="0.1" max="100" step="0.1" inputmode="decimal" value="${config.secondEconomy.toFixed(1)}" required></label><label>保有予定年数（年）<input name="holdingYears" type="number" min="1" max="20" step="1" inputmode="numeric" value="5" required></label><details><summary>税・保険・整備費と売却見込額も含める（任意）</summary><p>下記4項目に自分の見積条件を入力すると、購入費＋保有中の燃料費＋燃料以外の年額費用×年数−保有終了時の売却見込額を計算します。年額費用には購入時の支払総額と重複しない税・保険・車検・整備費・ローン金利等を平均年額として入力してください。自動車税種別割、保有中に支払う重量税や自賠責・任意保険、車検の検査・整備費、タイヤなどの消耗品は見積書を確認して年あたりに換算します。購入時にすでに計上した費用や借入元金は加えません。わからない金額は空欄のまま、実際に0円と見積もれた場合のみ0円を入力してください。</p><div class="voxy-fuel-extra-fields"><label>${escape(config.firstLabel)}の燃料以外の年額費用（円）<input name="gasNonFuelAnnual" type="number" min="0" max="10000000" step="1" inputmode="numeric" placeholder="見積年額"></label><label>${escape(config.secondLabel)}の燃料以外の年額費用（円）<input name="hybridNonFuelAnnual" type="number" min="0" max="10000000" step="1" inputmode="numeric" placeholder="見積年額"></label><label>${escape(config.firstLabel)}の保有終了時の売却見込額（円）<input name="gasResale" type="number" min="0" max="100000000" step="1" inputmode="numeric" placeholder="見込額"></label><label>${escape(config.secondLabel)}の保有終了時の売却見込額（円）<input name="hybridResale" type="number" min="0" max="100000000" step="1" inputmode="numeric" placeholder="見込額"></label></div></details><button type="submit">保有期間の費用と差額を計算</button></form><output id="${config.prefix}-fuel-choice-result" data-ownership-result aria-live="polite">支払総額と燃料単価を入力すると比較できます。</output><p>燃料費のみの試算と、入力された年額費用・売却見込額を含む試算は区別して表示します。将来の維持費・売却額・燃料単価は予測ではなく利用者の仮定で、物価変動や資金の時間価値は含みません。燃料費だけの回収年数を総費用の回収年数と見なしません。WLTC公表値は実燃費を保証しません。${escape(config.context)}</p></section>`
}
