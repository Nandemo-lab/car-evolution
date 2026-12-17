# 2026-12-17 広告収益化拡大・次期候補

## 本番とA8の提出（実測）
- 本番固定: 1,018 URL・広告22枠、#741 run 49954208610 / artifact 17072980228。公開後検査合格の13ガリバー・9カーネクストのURLがA8掲載URL管理で未提出だったので、本日全22件を提出、各管理画面で13件と9件（全対象URL一致）を確認。新規契約・クリック・表示テストは行っていない。
- 12/17管理画面で両方提携中。カーネクスト一般メディアは3,300円、申込後30日内の本人電話確認および査定完了。ガリバー在庫問い合わせは2026-12-01〜2027-03-31の期間2,200円（通常2,100円）。別プログラムの買取案件やポイントサイト向け報酬は転用禁止。
- 12月案件別発生レポート: imp 14,080、click 2、発生0件/0円、累計未確定0円（カーネクスト行のみ; ガリバー行なし）。公開以前の観測と同値。公開後分のクリック・GA4・確定報酬・費用・純利益・CVRは未取得。カーネクスト日別12/10–16時点観測: 7,407 imp、1 click、発生0件/0円・確定0件/0円（12/17の途中日を除外、後日遡及更新あり）。発生0件は新規配信後のゼロを証明しない。
- GSC page集計の既知property 2形式は INVALID_ARGUMENT。日次データの再取得・再試行なし。以前の検索/GA4数値を更新済と扱わない。
- 公開済み追加広告16枠の期限 2026-12-31 08:09 JST (2026-12-30T23:09Z) は延長せず保持。次期追加も同じ確認期限・素材・状態。次回12/23/24、12/31の既存予定に重複作成なし。

## 次期実装（未公開、要既存保護環境承認）
現本番の1,018 URLを削除/追加しない同数更新候補。新規商品/提携は発生させない。既存広告22枠維持＋11追加候補（合計33: ガリバー21、カーネクスト12）、うち用品購入前の適合確認を3記事に追加。以下全11ページは本番旧1,010サイトマップ内、ソースの本文・編集ガイドと検索意図を確認した。新規の実流入順位は未取得のため、購入/売却意図で選定（流入順と断定しない）。
### 中古車在庫問い合わせ8
- /stepwgn-rp-family-used-check.html
- /spacia-mk94s-family-used-check.html
- /spacia-mk53s-used-check.html
- /prius-30-50-used-check.html
- /solio-family-used-check.html
- /freed-2024-seats-used-check.html
- /noah-voxy-90-used-check.html
- /serena-c27-c28-propilot-used-check.html
### 売却/乗換3
- /legacy-bp5-levorg-vn-wagon-replacement.html
- /repair-before-selling-car-as-is-replacement-cost.html
- /inspection-before-replacement-repair-or-sell.html
ページごとに確認助言のみ変更し、A8正規クリエイティブは無改変。対象外・生活費シミュレーター・規約・TOP・バッテリー故障確認ページなどへの無差別配置なし。1ページ最大1枠、ファーストビュー広告表記、購入優先の重複排除、期限/停止条件、計測既存次元、広告パートナーへの通信なし。対象は開発source上の承認済みプログラムであり、新規素材は使用しない。公開後は追加8/3 URLのA8提出が必要。
広告URLにアクセスするリンク検査で計測を汚さない: 構造整合、管理画面の提携/素材・期限確認を使う。公開前に全ビルド・静的検査・33枠の広告リクエスト遮断下スマホ検査、既存1,018の正確な経路集合、保留25、固定SHA/Workerロールバックを確かめ、既存保護環境の承認を得る。初回隔離CI 49961208051 は旧広告13件を固定した既存 planning test で失敗（他のテスト通過）。固定カウントを新候補対象21/6/legacy6に整合し、旧renderer と managed source eligibility を明確化。単体30件成功、次の固定source隔離再検査が必要。実配信は未実施。

## 優先提携候補（A8ログイン済み検索・詳細、12/17時点）
実際の提携申請はOWNERのみ。カーネクスト/ガリバー以外の未提携広告は実装しない。EPC/確定率はA8プログラム全体の表示値でありCarVista実測/将来予測ではない。各リンクは広告主の追跡URLではなく管理画面のプログラム詳細。
|順|案件|一般媒体の成果報酬・検索表示|対象・条件の要点|申請先|
|---|---|---|---|---|
|1|MOTA車買取|出品登録2,630円、EPC133.09、確定率99.75%|既存売却・乗換。WEB査定依頼後30日内本人確認、重複/虚偽不可、別途予定記事申請フォーム・クリエイティブチェック必須、審査あり。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000000076017&fromSearch=true)|
|2|インズウェブ|自動車保険一括見積1,714円、EPC11.62、85.07%|保険・維持費記事。無料見積もり、9か月内同一住所複数回など否認、PPC全面禁止、承認サイト限定、審査あり。個別保険の推奨・契約代理なし。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000000352007&fromSearch=true)|
|3|TIREHOOD|購入(税抜)3%、EPC28.4、89.37%|タイヤの選び方・交換検討。注文後30日内入金、返品/取消/未入金等否認、審査あり。純正仕様だけでなく現車と製品適合確認。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000016912001&fromSearch=true)|
|4|CTN車一括査定|新規査定申込5,000円、EPC55.4、100%|売却意図。審査あり。新規利用者の査定申込後30日内電話で氏名・番号確認、約45日。1世帯2回以上・重複・虚偽・キャンセル・PPC等否認。別紙規定の精査は申請前。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000025678001&fromSearch=true)|
|5|カルモくん|一般媒体 新規審査通過10,526円、EPC24.88、16.66%|単独リース解説のみ。30日内審査通過、約30日。デメリットを書いて他社訴求する内容は否認。中立比較は優先し、広告で比較の公平性を損なう場合は掲載しない。ポイント条件を転用しない。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000019530001&fromSearch=true)|
|6|楽天Car車検|車検実施完了750円、EPC15.53、60.07%|車検前の検討。見積予約後90日内に実施完了、約30日、審査あり、虚偽やPPC違反は否認。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000023648003&fromSearch=true)|
|7|シンシェード|購入4%、EPC2.21、86.2%|日よけの適合確認。WEB注文後30日内入金、金具のみ/LINE等対象外、返品等否認、審査あり。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000025858001&fromSearch=true)|
|8|オートウェイ|購入3.8%、EPC13.28、97.56%|タイヤ、審査あり、30日内入金、返品・未入金・取消等否認。PPC不可、転売不可、古い商品情報不可。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000005057001&fromSearch=true)|
|9|DETAILARTIST|購入20%、確定率40%|洗車用品、検索一覧では審査アイコンなし（即時提携でもOWNER申請必要）、30日内入金、返品/取消/LINE購入等否認。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000027014001&fromSearch=true)|
|10|ナビ男くん|購入10%、EPC113.21、90.76%|ナビ/AV取付の意思決定に限定、審査あり、適合と詳細確認待ち。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000023129001&fromSearch=true)|
|11|アートデシャイン|購入30%（EPC/確定率表示なし）|コーティング用品。審査あり、詳細確認待ち。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000025582001&fromSearch=true)|
|12|オリックスカーリース|新規審査可決6,000円|新車購入とリース比較、審査あり、詳細確認待ち。|[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000025807002&fromSearch=true)|

### 汎用用品の収益源
- Amazonアソシエイト: [公式申込](https://affiliate.amazon.co.jp/)、[審査要件](https://affiliate.amazon.co.jp/help/node/topic/G8TW5AE9XL2VX9VM)。新規の場合180日以内に適格販売3件が必要。カー用品の正確な適用料率・既存CarVista承認は未確認。登録/ログインが必要ならOWNER操作。GmailでCarVistaと両社を照合したが登録メール該当なし（未登録の証明ではない）。
- 楽天アフィリエイト: [公式](https://affiliate.rakuten.co.jp/)、[公式料率一覧](https://affiliate.rakuten.co.jp/guideline/rule/)。車用品・バイク用品は標準2%、対象商品1個あたり1,000円上限、同一購入者月3,000円上限（例外等は契約条件）。既存CarVista登録/利用権限未確認。未承認リンク生成しない。
- 車種別フロアマット、ラゲージマット、チャイルドシート、ドラレコは型式/年式/定員/駆動/取付具およびメーカー適合を確認した商品のみ。カーバッテリー110番は未提携・依頼成立1,300円・審査あり（[詳細](https://media-console.a8.net/program/detail-not-partnered?programId=s00000015223029&fromSearch=true)）。詳細未確認・故障時業者選びに限定。ドラレコ、ローン、チャイルドシート、専用スマホ固定具の独立案件は確証未取得。検索途中のブラウザエラーで反復しない。
- 例（仮定）：楽天車用品10,000円の標準2%で200円、月3万円には150確定購入（費用0円仮定）必要。一方既存カーネクスト3,300円は10確定、ガリバーキャンペーン2,200円は14確定。全て利益達成実績ではない。今は高意図の査定・在庫を拡大し、用品の適合確実性と読者価値を先に整備する。

## 12/17前後の計測
既存月次集計に発生金額・期間発生率を加え、同月でも公平な12/10–16 vs 12/18–24 JST完全7日間（公開日除外）比較を追加。GA4・GSC・A8各データの確定日条件が揃わない指標をnull/未取得とし、予定日以前の実績を作らない。成約の承認はクリックと別日になるため期間比率であり個別帰属/因果関係ではない。
利用: `node scripts/monthly-monetization-kpi.mjs --release-window aggregate-windows.json`。データの新規取得権限は不要。既存月次CLIを破壊しない。生URL、クエリ文字列、個人情報、広告クリック試験なし。
