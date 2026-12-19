# 2026-12-19 10時台 CarVista継続記録
対象のみ。公開済み d1e6eb6465a6c5a66255acb163c2f3e621303bbf / Worker 1719941a / 同一ジョブ #50411849100 の既存合格証拠を再利用。本番再公開・CI追加起動・本番保護変更なし。main 86257d9747cafdb92b9781350351e5473b90b297、1018 URL、広告64枠(48/12/4)、保留25の既存ピンを維持。次期 branch codex/carvista-free-kpi-20261219、基点92a36cf、Node24候補1be977cは別枝。合格済み22差分テストの対象SHAを保持、今回新規15差分合格（Corolla Cross 2、Actions予算6、AdSense配置方針7）。全体QA/公開承認前検査は今回未実施、次の固定候補確定後のみ必要。 

## 公式管理画面実測
- 10:17 JST AdSenseサイト状態「要確認」「有用性の低いコンテンツ」、ads.txt「不明」、前回審査日11/19。公開 ads.txt 既存一致証拠と管理画面の認識を混同しない。所有権確認画面で広告.txt方式を選択のみ、問題修正チェック未実施、再審査リクエスト受付未確認。アカウントに支払情報/サイトリンクの案内も表示、勝手に変更しない。
- GSC公式UI（Wizard不使用）7日 12/11–17：212 clicks、7,479 impressions、2.8%、順位8.9。28日 11/20–12/17 581 clicks、約20,900、2.8%、8.7は直前取得済み値。90日 9/19–12/17：762 clicks、約26,700、2.9%、8.8。GA4 PV1805は前回28日値。期間が変わるため直近公開の効果と断定しない。生検索語や秘密は保存しない。
- A8ログイン壁、再認証未完了。最新実績/残り5案件/新規1URL提出未確認。旧14,883表示のうち14,882 Carnext、2クリック、発生/確定0円は前回値。GA4管理ガリバーview1、旧Carnext view1は独立集計の保存済み実測。これらは原因確定の根拠にしない。
- Actions公式請求表示 10:22 JST 7.61/12 USD相当（残4.39）、追加請求0、storage 0/0.5GB、リセットまで13日と表示（正確な境界時刻は未確認）。Cloudflare共有日次615/100,000（UTC日次、09時JST後）。CarVista単体使用量/CPU・Vercel・月次維持費/純利益は未取得。

## 実装と効果観測
- カローラクロス hub：前回GSC 459表示/14click/3.1%/順位6.6の実績を根拠に、タイトルや説明文を変更せず本文の購入判断価値を追加。2025モデル公式グレード別タイヤ標準サイズ、4本・組替/バランス/処分の費用、荷重/干渉/取付注意、専用固定フロアマット（重ね敷き禁止）、存在確認済み3記事への導線。公式 https://toyota.jp/corollacross/ ; https://manual.toyota.jp/ 。現車・型式・仕様の確認必須、適合保証や価格捏造なし。Alphard/Aqua、17件中11改善実装/6観測、保留25を維持。公開後28日間の同等期間で評価し、公開前は改善済みと集計しない。
- Amazon/楽天準備：商品/正規提携が確認できるまで広告リンク登録なし。カローラクロスの上記適合情報、G/Sホイール予算記事、Z Adventure用品費用記事を連携。車種/型式/年式/純正仕様と販売元の適合表を優先、未確認商品は掲載禁止。333候補全体の再ランク付けは未実施、次回実測に基づく優先化を継続。
- AdSense承認後候補（まだ広告配置未承認、変更なし）：/n-box-jf1-zenki-kouki.html (578表示/19クリック/3.3%/順位7.3)、/tanto-la600s-zenki-kouki.html (447/16/3.6%/7.8)、/vezel-ru-vs-rv.html (375/12/3.2%/6.4)。保存済み28日データ、同一公開のstaged sitemapで3 URL存在、64広告パス/25保留/17 SEO候補と重複なし。対象記事の再編集歴/内容・回遊経路を別途確認し、広告導入前の対照条件を保存。AdSense承認までは審査品質維持・既存アフィリエイトを優先、広告コード・Auto Adsは追加しない。
- src/adsense-pilot-policy.js は将来のOWNER判断用の純粋判定、配信やサイト変更機能なし。公式Ready・ads.txt authorized・アカウント有効化・公開ads.txt一致・固定SHA/正確な対象パスのOWNER承認、公開/広告/保留/SEO観測/除外全リスト、最大3URL各1枠、広告なしのプレースホルダー375/390/1440幅で安全確認を要求。内部実験予算としてlayout shift<=0.1, LCP増分<=200msを仮設定（実測合格/Google審査条件ではない）。手動レビュー可能判定であって公開/掲載承認ではない。実広告配信後は通常ユーザーの実測のみ利用、故障時停止/切り戻し。新規7合成テスト合格、実プレースホルダーブラウザ検査は未実施。

## Actions無料枠ガード
src/actions-budget-guard.js はオフラインのみ、最新公式請求スナップショット（最大120分、請求0、リセット時刻要確認）、最大ジョブ時間×Linux $0.006/min、共有バッファで判定。保守的試算：健康監視13×15分、Trend Radar 2×20分（今日の遅延/回復も予備計上）235分=1.41 USD、共有予備1.00 USD、残4.39−1.41−1.00=1.98 USD相当の追加開発予算目安。実残高・課金上限の保証ではなく、他サイトCI消費で変動。正式公開ジョブの70+80分を最大時間で見積もると0.90 USD相当（別途QAは未算入）。実際の保留/使用量/全QAコストを再確認して十分な残枠がなければ起動しない。Node24候補は前回オフライン構造比較済、ワークフロー本番採用/実CI未完。GitHub請求 https://github.com/settings/billing/usage ; 料金 https://docs.github.com/en/billing/reference/actions-runner-pricing 。12/23,24,31既存設定・月次KPI設定維持、定期実行成功未確認。追加スケジュールなし。

## OWNER操作（無料／最小権限のみ）
1. AdSense https://adsense.google.com/adsense/u/0/pub-7907331904833321/sites/detail/url=carvista.jp で所有権/ads.txt認識を確認。「問題を修正しました」→「審査をリクエスト」。受付表示を確認する。追加の支払い設定が必須として表示される場合はOWNER自身が判断。カード/有料契約/再申請を代行しない。
2. 既存Cloud project（不明の場合は作らずOWNER確認）を選択して https://console.cloud.google.com/apis/library/searchconsole.googleapis.com と https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com のAPIが無償枠の範囲で有効か確認。請求先追加/有料サービス有効化禁止。
3. https://search.google.com/search-console/ の対象carvista.jpプロパティ設定→ユーザーと権限で読み取りに必要な最小権限、https://analytics.google.com/analytics/web/ の管理→対象プロパティ549213202→アクセス管理で閲覧者のみ。既存の承認済みOAuthクライアント/実行環境から、webmasters.readonly / analytics.readonly スコープで短期トークンまたはADCを設定。秘密値をチャット/Git/ログに送らない。Cloud ConsoleでのOAuth設定が必要なら https://console.cloud.google.com/apis/credentials で既存クライアント利用可否をOWNER確認。既存環境に認証がなければ保留。
4. 認証準備後、既存CLI node scripts/free-google-kpi.mjs --gsc-end=2026-12-17 --ga4-end=2026-12-18 --out=/private/path/new-probe.json --probe-only --adc（/private/pathは存在する私有ディレクトリへ変更、既存ファイル不可）で各1 read確認。日付は次回公式確定日に合わせる。成功後に詳細/URL Inspection、同じ月次KPI入力へ接続。22テストと公式UI取得は実API成功でも定期実行成功でもない。現状環境に認証/gcloud/ADCがなく、前回authorization-not-configured。定期実行用の安全な短期認証は別途確認、無断で永続秘密や課金サービスを追加しない。
5. https://media-console.a8.net/ 正規ログイン。インズウェブ新規掲載URL https://carvista.jp/seven-seat-compact-vs-minivan-total-budget.html の提出が必要か確認し、必要時のみ1回提出。残り5件 MOTA/CTN/TIREHOOD/定額カルモくん/楽天Car車検の最新審査・制約・成果条件を確認。旧3URL再提出しない。広告クリック/意図的表示禁止。

## A8問い合わせ文案（未送信・OWNER承認待ち）
お世話になっております。媒体CarVista（carvista.jp）のA8レポート上、保存済み集計で素材表示14,883回のうち14,882回がカーネクストに集中していました。該当期間、対象メディアの絞り込み、タイムゾーン、素材種類と集計仕様は現時点で未照合のため、計測不具合とは判断していません。ガリバー・カーネクスト・インズウェブの素材別・日別の表示/クリック集計の取得方法と、各素材の「表示」の計測条件（テキスト・バナー・計測タグ、画像未読込時、重複・同一ページ複数枠、集計遅延・掲載開始日）をご案内いただけますでしょうか。計測タグの設置状況と対象素材について、正常性を判断するための正規の確認方法があれば併せてご教示ください。実広告へのテストクリックや意図的表示を行わず確認したいと考えております。GA4の視認イベントとは異なる指標として扱います。確認したレポート期間・素材IDは再認証後に追記します。
