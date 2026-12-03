// Source-backed 2022 launch-grade comparisons. The values come from the
// linked Toyota individual catalog rows, not a current-year or used-car price.
export const familyFourWheelGuides = [
  {
    slug: 'noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven',
    car: 'noah',
    title: 'ノア90系S-G｜ガソリン4WD・8人とハイブリッドE-Four・7人の選び方',
    description: '2022年ノアS-Gの4WD系2台を、定員、型式、車高、WLTC燃費と現車で試す使い方で比較。',
    intro: '冬の走行条件と8人での移動を同時に考える家庭向け。2022年1月発売時のS-G同士を固定します。',
    answer: 'トヨタの個別諸元ではガソリン4WDに8人、ハイブリッドE-Fourに7人の仕様があります。両車は全長4695mm・全幅1730mm・全高1925mmですが、後席の配置と動力が違います。8人で乗る日が必要ならE-Four側の燃費だけを見て決めず、車検証の定員を先に確認します。',
    columns: ['確認する条件', 'S-G ガソリン4WD・8人', 'ハイブリッドS-G E-Four・7人'],
    rows: [
      ['公式の型式', '6BA-MZRA95W', '6AA-ZWR95W'],
      ['2022年1月の乗車定員', '8人', '7人'],
      ['全長×全幅×全高', '4695×1730×1925mm', '4695×1730×1925mm'],
      ['WLTCモードの公表燃費', '14.3km/L', '22.0km/L'],
      ['現車で決めること', '2列目中央席と3列目への動線', '2列目の通路と全員着座時の荷物'],
    ],
    decision: '大人と子どもを合わせて8人で乗る日を数え、チャイルドシート装着後に3列目へ出入りする動作を両車で試します。8人仕様では2列目中央席を使う日の乗り降りを、7人仕様では2列目間の通路を通る人と3列目の足元を確認します。定員が足りない候補を選んでから補助席で補うことはできません。候補の車検証、装備表、年式別の燃費方式を照合し、タイヤ・整備・保証・諸費用を含む支払総額を比べてください。WLTCの差は実際の燃料費や雪道での性能差ではありません。',
    steps: ['8人同時乗車が必要な日と荷物の量を記録する。', '同じ駐車枠で3列目とバックドアの余白を試す。', '動力別の整備と保証を含む見積書を比較する。'],
    sources: [
      ['トヨタ2022年ノア S-Gガソリン4WD・8人', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/202201/10141648/'],
      ['トヨタ2022年ノア ハイブリッドS-G E-Four・7人', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/202201/10141633/'],
    ],
    related: [
      ['/noah-90-x-sg-4wd-seven-eight-seat.html', '同じガソリン4WDのXとS-Gの座席'],
      ['/noah90-sienta10-efour-seven-garage-family.html', '7人E-Four同士でシエンタと比較'],
      ['/used-car-estimate-compare.html', '整備と下取りを含む支払総額'],
    ],
  },
  {
    slug: 'noah90-sienta10-efour-seven-garage-family',
    car: 'sienta',
    title: 'ノア90系とシエンタ10系｜7人E-Fourの車庫・家族の荷物を比較',
    description: '2022年型ノアS-GとシエンタGの7人ハイブリッドE-Fourを、車幅、高さ、旋回と荷室の使い方で比較。',
    intro: '冬のためにE-Four、家族のために7人乗りを選ぶ条件は共通。車庫と3列目使用時の荷物を別に比べます。',
    answer: 'トヨタの2022年型個別諸元では、ノア ハイブリッドS-G E-Fourは4695×1730×1925mm、シエンタ ハイブリッドG E-Fourは4260×1695×1715mmです。定員はどちらも7人。ノアは全長435mm・全幅35mm・全高210mm大きく、同じ車庫へ入るとは限りません。外寸だけで3列目の座り心地や荷室の実容量を決めず、同じ家族と荷物で試します。',
    columns: ['確認する条件', 'ノアS-G E-Four・7人', 'シエンタG E-Four・7人'],
    rows: [
      ['公式の型式', '6AA-ZWR95W', '6AA-MXPL15G'],
      ['2022年型の乗車定員', '7人', '7人'],
      ['全長×全幅×全高', '4695×1730×1925mm', '4260×1695×1715mm'],
      ['最小回転半径', '5.5m', '5.0m'],
      ['WLTCモードの公表燃費', '22.0km/L', '25.3km/L'],
    ],
    decision: '高さ1900mm制限の設備では、ノアの公表全高は25mm超過し、シエンタも用品・管理規約や実際の入出庫を確認する必要があります。3列目を起こして7人で乗る日を再現し、ベビーカーや買い物袋が残る場所、スライドドアを開ける人の余白、後方ゲートの開閉を比べてください。WLTCの差を実燃料費やE-Fourの性能差としてそのまま扱わず、年次・タイヤ・保証をそろえた見積もりを取ります。',
    steps: ['車庫の高さ・幅・奥行きと扉の開閉余白を測る。', '7人乗車と荷物の積み下ろしを両車で再現する。', '同じ利用期間の整備・タイヤ・保険と支払総額を比較する。'],
    sources: [
      ['トヨタ2022年ノア ハイブリッドS-G E-Four・7人', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/202201/10141633/'],
      ['トヨタ2022年シエンタ ハイブリッドG E-Four・7人', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144757/'],
    ],
    related: [
      ['/noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven.html', '8人が必要ならノア4WDの座席を比較'],
      ['/sienta-10-seats-used-check.html', 'シエンタの定員と3列目を確認'],
      ['/parking-clearance.html', '車庫の登録条件と開閉余白'],
    ],
  },
]
