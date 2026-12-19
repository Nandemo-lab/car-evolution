# 2026-12-20 夜間継続（隔離開発）

起点 `633cc0e5778e5b8f687f6ae47fd0b4bbf1c2b46d`、運用main `86257d9`、本番記録 `d1e6eb6`（1018 URL・64枠・保留25）。A8/GSC API認証保留、掲載URL提出・広告実測の新規確認なし。AdSenseは前回公式画面の審査待ち、操作なし。GA4環境変数2項目の有無のみ検査、どちらも未設定、gcloudなし。認証やAPIの再試行を行わず、実取得・自動実行未確認と維持。

## SEO：観測対象外の2車種
前回GSC公式管理画面取得（11/20〜12/17、28日間）581クリック、約20900表示、CTR2.8%、8.7位、前回GA4 PV1805。新規実測ではない。17候補11実装・6観測は維持し、前回追加候補の表示順位26〜50から選定。両車種ソースはc6f42feと同一blobで、既存観測ロック対象外。
- /cars/stepwgn.html：198表示、3クリック、CTR1.5%、12.4位。従来ローマ字中心だったタイトルを日本語型式・中古車選びへ改善、説明文と内容を一致させる。2022年発売資料のRP6/7/8、AIR同定員FF価格差、キャプテンシート、2022年4月終了モデルのわくわくゲート開口/突出量、2025年終了モデル寸法図で車庫・家族の判断を追加。既存5記事へ購入導線を追加。チャイルドシート適合と駐車可否は現車・取扱説明書で確認、保証しない。
- /cars/insight.html：187表示、4クリック、CTR2.1%、9.4位。タイトル維持、2018年ZE4公式価格・2020年荷室・2026年RM7公式航続と充電条件、仮定明示した年間燃料/電気代比較・中古購入確認、4既存記事へのリンクを追加。公式急速充電条件「50kW以上」に精密化。発売予定数と現在在庫を混同しない。
- 出典（各ページ references に設定）：https://global.honda/jp/news/2022/4220526-stepwgn.html 、 https://www.honda.co.jp/auto-archive/stepwgn/normal/2022/webcatalog/interior/wakuwakugate/ 、 https://www.honda.co.jp/auto-archive/stepwgn/normal/2025/common/pdf/stepwgn_spec_list.pdf 、 https://global.honda/jp/news/2018/4181213-insight.html 、 https://global.honda/jp/news/2020/4200529-insight.html 、 https://global.honda/jp/news/2026/4260416-insight.html 。
- 構文検査、独立5/5合格、既存64枠版公開sitemapで9リンク先照合済み。全体QA未実施。公開後28日を上記基準期間と比較し、効果観測前に再編集しない。母数少数のため改善効果は未判定。

Actions前回実測7.61/12ドル相当、残4.39、追加請求0、暫定追加開発予算1.98。最新再取得なし。12/23・24・31の旧設定維持、本番・定期タスク変更なし。

## 2台保有：初年度月別現金表
既存2台持ち計算器の `cashCalendar` を再利用し、/second-car-household-first-year-overlapping-cost.html に購入時＋12か月の表示を追加。残す案の支払、売る案の初回/月額支払・残債・売却入金・差引・累計を分離。未入力費用・同月仮定・翌年入金の未計上を表にも表示。マイナスは受取超過、資金不足保証ではない。入力変更・不正値なら古い表を消し、保存・通信なし。生成元とHTMLの対象節一致、共有CSSは新規表のみに適用（横スクロール・行見出し・フォーカス可能な表領域）。既存計算ロジック変更なし。差分ローカル21/21（既存19＋新規2）、JS構文検査成功。Chromium実機検査はローカルの実行ファイル欠落で開始不可、全体QAと合わせ将来の承認前に行う。追加CI・本番公開なし。

## 既存広告への自然な購入判断導線
保存済みGSCの表示順位26〜50の25ページ実測を `affiliate-context-route-evidence-20261220.json` に保存。既存333候補全体の原票は今回確保できず、25件実測の範囲のみ。新規追加広告ではなく、既存広告のある購入判断記事への自然な内部リンクを優先する。/cars/stepwgn.html の5代目中古車判断から /stepwgn-rp-family-used-check.html（既存ガリバー枠）を追加。Roomy・Legacyのリンクはソースに存在、Alphardは既存未公開改善と重複しないか編集レビュー保留。対象記事・広告素材・クリックを新規配信せず、候補リンクは未公開。
`node scripts/affiliate-context-route-review.mjs <保存済みsitemap.xml> <確認済み本番pin.json> docs/operations/affiliate-context-route-evidence-20261220.json` をオフライン実行。公開1018 URLのパスハッシュと既存48/12/4枠の掲載台帳を照合。25ページ・4導線（既存観測2、追加未公開1、編集レビュー1）・未確認21ページ。広告実績に転用せず、欠損nullと実測0を区別、案件未承認・別案件・不一致pin・重複/不整合行を拒否。広告通信0、収益/契約確認なし。新規差分4/4、関連SEO既存5/5合格。SEO新規リンクを含め既存公開リンク先10個を確認。認証・A8提出・公開なし。

## 今回追加実測：GA4公式管理画面（2026-12-20 JST、既存ログイン・閲覧のみ）
CarVistaプロパティ549213202「ページとスクリーン」全ユーザーの画面表示合計（2026-12-19終了、直近データは暫定）。7日12/13–19：647表示、458アクティブユーザー、3230イベント。28日11/22–12/19：1883表示、1216アクティブユーザー、9059イベント。90日9/21–12/19：3362表示、1686アクティブユーザー、14187イベント。画面GA4合計収益0円、A8確定報酬や純利益を示さない。GSC11/20–12/17（28日581クリック）と窓が異なるためCTR/転換率を算出しない。
同28日GA4イベント全39報告行：view_managed_affiliate 2、view_legacy_affiliate 1、click_vehicle_valuation 1。click_used_car_search / click_auto_insurance_quote は行未確認（0と断定しない）。内訳カード：managedのpartner a8_idom_stock_inquiry_04_0916（ガリバー）2、placement purchase-decision 2、slot guide-decision 2。legacyのpartner a8_s00000014380003（カーネクスト）1、placement replacement-decision 1、slot car-before-back-home 1。click_vehicle_valuation 1の詳細カードに案件/枠情報は表示されなかった。各分割は周辺集計で、案件×ページ×枠×端末の同時内訳ではない。広告視認イベントはA8素材表示と定義・集計期間が異なり、偏りの原因は未確定。広告クリック/表示のテスト一切なし。無料公式APIは認証未設定、実API/定期取得未検証。

公式管理画面の今回取得値は機械可読 `free-kpi-dashboard-evidence-20261220.json` へ保存（実APIとは別）。無料GA4 CLIに28日標準または利用者指定の1〜90日明細期間 `--ga4-detail-start=YYYY-MM-DD` を追加し、ページ×端末別screenPageViewsを1レポート追加。実配信後の安定した同一期間で広告イベント・ページ端末別PVを照合可能な形式に近づける。ローリング7/28/90・GSC期間は独立し変更なし。rowCountと実返却行数、打切り有無を区別、欠損・不整合は安全に保留、全行取得の保証や収益推定なし。公式仕様 https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema と https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/RunReportResponse を確認。差分ローカル18/18（既存15＋新規3・モック）、CLI構文成功。本番API/定期実行未確認、GA4以外の認証試行なし。

## 12/20 夜間の最終差分検査と定期運用・無料枠
隔離開発4変更の5テストファイルを同時にローカル実行し48/48合格（今回追加14・既存34）。実ブラウザの実行バイナリ欠落、全体QA、公開前/公開後検査は未実施。公開せず、先行成果も同じ候補ブランチの親履歴として保全。
運用main 86257d9 の定期処理を読取り検証：Trend Radarは国内8メーカー公式ソース、14日間、登録55車種。処理台帳12件のIDおよびID＋revision組は重複0（revision文字列11件、残り1件は未記録）。毎週水曜 UTC 00:17（JST 09:17）、起点 2026-10-27T15:17Z の隔週判定で12/23はweek8・実行対象。以前の「12/23 00:17 JST」という記録と時刻に差があるため、実際のGitHub cronを正とする。成功artifactによる取りこぼし復旧・重複防止、広告台帳読取り、失敗通知を確認。12/24編集・12/31広告再確認の既存設定は変更しない。定期実行はまだ未確認。
GitHub公式Billing画面：12/20 JST時点、Actions含有compute 7.69/12ドル相当（64%、残4.31）、追加請求0ドル、保存容量0/0.5GB、リセットまで画面表示13日。従来暫定予備枠2.41ドル相当を保つ場合、追加開発予算は1.90ドル相当と試算（確定値ではない）。今回は新規CI起動なし。Cloudflare/Vercel最新使用量・月間費用・純利益は未取得。
AdSense公式管理画面 carvista.jp は12/20 JST確認時点で「準備中」「審査待ち」、ads.txtは「承認済み」、最終更新12/19 11:48 JST。サイト承認・収益化開始ではない。追加申請・広告有効化なし。
次の操作：候補をこの履歴から再開し、12/23の実行結果とcomplete artifact、12/24の編集差分を照合する。十分なActions予算と実ブラウザ環境が得られるまで全体QA・公開は保留。A8/GSC認証・追加提出・実API認証はOWNER指示まで再試行しない。GA4管理画面取得だけは成功済み。
