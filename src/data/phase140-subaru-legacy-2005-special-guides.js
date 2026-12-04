const common = {
  car: 'legacy', generation: 3,
  steps: [
    '車検証の型式・初度登録年月と販売書面の正式グレードを個別諸元へ対応づける。',
    '特別装備が現車に残るか、純正・後付け・交換品を区別して修理見積りを取る。',
    '支払総額、初回整備、タイヤ・ブレーキ、保証を同じ保有月数で比較する。',
  ],
  related: ['/legacy-bp-2005-20gt-at-vs-mt-ownership.html', '/legacy-bp-2003-vs-2006-face.html'],
  relatedLabels: ['2005年2.0GTの5ATと5MTを比較', '2003年と2006年の外観条件'],
}

export const phase140SubaruLegacy2005SpecialGuides = [
  {
    slug: 'legacy-bp-2005-20gt-vs-wr-limited-equipment',
    title: 'レガシィBP 2005年2.0GTとWR-LIMITED｜限定装備と現車費用',
    intro: '2005年5月通常2.0GTの5ATと8月WR-LIMITED 2005を、公式の個別諸元と特別仕様車発表で区別します。',
    left: 'subaru-200505-legacy-10027953', right: 'subaru-2005-special-legacy-10029165',
    labels: ['通常2.0GT 5AT', 'WR-LIMITED 2005'],
    answer: '両車ともTA-BP5、260ps、5AT、215/45R17、車両重量1460kgです。WR-LIMITEDはWRブルー、ゴールド塗装17インチホイール、STI製フロントアンダースポイラー、専用シートを備える期間限定車。公表寸法や出力だけで限定車かは判定できません。',
    contrast: '通常GTの外装を塗装・後付け部品で似せた個体と区別し、専用ホイール、スポイラー、シート、メーター、オーナメントの現物と修復・交換履歴を別に確認します。発売時価格を現在の中古プレミアムや残価へ転用しません。',
    inspection: '現車の正式グレード、車台番号、内装と外装の専用品、ターボ・冷却系、5AT、タイヤと保証を販売書面に対応づけます。制作画像は限定装備の証拠にしません。',
  },
  {
    slug: 'legacy-bp-2005-20gt-vs-gt-limited-brakes',
    title: 'レガシィBP 2005年2.0GTとGT-LIMITED｜ブレーキ・ダンパーを確認',
    intro: '2005年5月の通常2.0GT 5ATと12月の2.0GT-LIMITEDを同じ型式・変速機で比較します。',
    left: 'subaru-200505-legacy-10027953', right: 'subaru-2005-special-legacy-10030915',
    labels: ['通常2.0GT 5AT', '2.0GT-LIMITED'],
    answer: 'どちらもTA-BP5、260ps、5AT、215/45R17ですが、公式個別諸元の重量は通常GT1460kg、LIMITED1450kg。LIMITEDは通常ダンパー、後輪15インチディスクブレーキなどへ仕様を変えて価格を抑えた車です。「GT」の名だけでビルシュタイン製ダンパーや後輪ベンチレーテッドディスクを前提にしません。',
    contrast: 'メーカー発表はLIMITEDの変更点として、ダンパー、前後ブレーキ、ステアリングとシフト操作を挙げています。現車の部品交換歴を照合し、購入直後の足回り・ブレーキ整備費を同じ走行距離の候補で分けて見積もります。',
    inspection: '足回りの純正・交換ダンパー、前後ローターと摩耗、5ATの作動、ターボと冷却、タイヤ四本、保証対象を現車と整備記録で確認します。',
  },
].map(guide => ({ ...common, ...guide }))
