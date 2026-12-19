# CarVista: 無料データ取得基盤（2026-12-19 JST）

## 実測と取得状態
同日取得の公式 GSC / GA4 管理画面の集計値は `free-kpi-dashboard-evidence-20261219.json`。GSC Wizard の試用終了後も読み取り可能。集計期間の差・概数・未確定日、A8未取得は区別する。過去保存A8値を最新値に置き換えない。GA4の収益0円はA8確定報酬ではない。GSCとGA4は同一窓に揃えた場合のみ比較。

## 公式API（実装済、認証・実通信未確認）
Search Console API の searchanalytics.query（7/28/90日総量、28日ページ・検索語句）と URL Inspection の任意最大10 URL、Analytics Data API runReport（7/28/90日集計・28日ページと広告イベント、登録済みのcustom dimensionsのみ）を取得する。既存OAuthトークンが正規に取得できる場合のみ実行。固定サイト／property以外への取得は行わない。認証・レート制限等を検出したら当該APIだけ停止、勝手に再試行・再認証しない。出力はGit対象外の私有パス（0600、既存ファイル上書き禁止）、集約済み数値だけ確認して保存する。トークンをコード・チャット・CIログへ書かない。モックテスト5件成功、実API認証は未完了。
```sh
node --test tests/free-google-kpi.test.js
node scripts/free-google-kpi.mjs --gsc-end=2026-12-16 --ga4-end=2026-12-17 --out=/private/path/carvista-report.json
```
環境変数 CARVISTA_GSC_ACCESS_TOKEN / CARVISTA_GA4_ACCESS_TOKEN の値は承認済み認証機構から実行時のみ注入。スコープ GSC webmasters.readonly / GA analytics.readonly。ページ・検索語句・端末別イベントは行上限と匿名化・しきい値・サンプリングの可能性を明示。検索語句の行和を総量とみなさない。Google料金契約や追加課金なし。API有効化・プロパティアクセスはOWNERの明示承認が必要な場合保留。既存Cloud project・認証の可否を確認後、可能なら短期トークン（長期鍵を保存しない方式）を優先。GSC URL Inspection は登録申請ではなく状態取得のみ。

## 無料の公式取得上限と確認先
- GSC Search Analytics: site/user 1200 QPM、project 40,000 QPM / 30,000,000 QPD、別途load quota。URL Inspection site 2000 QPD / 600 QPM。 https://developers.google.com/webmaster-tools/limits
- GA4 Standard core: property 200,000 tokens/day、40,000/hour、project/property 14,000/hour、同時10 request。 https://developers.google.com/analytics/devguides/reporting/data/v1/quotas
- Cloudflare: API 1200 requests/5 minutes（利用者・トークンの適用条件に従う）、Workers Free 100,000 requests/day。共有リクエスト最新値とCarVista単体は未取得。 https://developers.cloudflare.com/fundamentals/api/reference/limits/ ; https://developers.cloudflare.com/workers/platform/limits/
- GitHub Actions: 実際の残量は未取得。追加請求0ドルの保存値は残量でない。APIは既存接続でQA実績取得済み。 https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
- A8: 正規管理画面再認証後に案件別/日別の表示・クリック・発生・確定、抽出期間と集計定義を取得。承認5件未確認、無断申請・テストクリック・広告素材読み込み禁止。CSV仕様確認までは架空の列を仮定しない。GA4 view系とA8素材表示は別指標。https://media-console.a8.net/
- Vercel使用量・GitHub Actions残量・純利益は未取得。追加費用ゼロの目標と実測を混同しない。

## 自動運用への接続条件
既存12/23・24・31の定期設定を変更せず、既存月次KPI作業で公式管理画面または承認済APIから期間をそろえて取得。失敗は未取得フラグ、発生/確定/維持費/純利益の対象月を明示する。純利益＝同月基準確定報酬等−確認済み同月維持費（欠測ならnull）。月末以降、A8確定データの遅延に対応。新規定期タスクを作成しない。アフィリエイトレポートは同時期の同じ広告掲載版・掲載日・案件を照合する。2クリックでは改善効果断定不可。

## OWNER操作（必要時のみ）
Google Cloudの既存プロジェクトで https://console.cloud.google.com/apis/library/searchconsole.googleapis.com と https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com を確認し、有効化・閲覧権限付与が必要ならOWNER判断（課金プラン追加は禁止）。Search Consoleプロパティ、GA4 property 549213202 の閲覧権限のみ。GSC管理画面 https://search.google.com/search-console/ と GA4 https://analytics.google.com/analytics/web/ は取得済み。A8再認証は https://media-console.a8.net/ から。追加課金・契約・権限拡大なし。

## 12/19朝の追記：実測構成と権限
- 現在のCloudflare共有UTC日次5022/100000（12/18 UTC、翌09:00 JSTに日次リセット）、CarVista静的アセット専用のためWorker単体ダッシュボードはMetrics unavailable、静的アセット配信の課金なしと明示。Worker 9460255d 100% Ready。CPU/CarVista単体リクエスト数は取得できず。Observability 4720/200000（別指標）。
- GitHub Free: Actions 12月追加請求0ドル、compute含有枠$7.54/$12（残$4.46、分数とは同一でない）、storage 0/0.5GB。CarVista gross $94.25は割引前の表示で純費用ではない。承認の必須検査以外のCIを節約。
- GitHub Actions repository secretsなし、既存Cloudflare本番用とzone-read用の環境secret名のみ確認。値非読取・変更なし。Google API認証設定は確認できず。Google Cloud Consoleへのアクセスは環境側Site Unavailable。Google UI公式数値は再取得可能。Vercel管理画面はログイン要求、使用量未取得。
- GA4の全229ページ行（合計1805 PV）と現行広告ページのパスを照合。旧Carnext 6ページ458 PV、ガリバー48ページのうち14ページに19 PV、管理Carnext6ページとInsWeb3ページは報告行なし。歴史的な流入候補数であり、広告素材表示、視認イベント、掲載開始後の露出とは異なる。PV不足の寄与は証拠あり、偏り全体の原因は未確定。新規ページだけでなく既に検索流入のあるページからの購入判断導線を優先し、実測観測期間と掲載版を明確にしてA8素材別日報とGA4のview/clickを照合する。広告追加は正規承認後・記事の意図に合う場合のみ。

## 月次連携実装（モック7件合格）
既存 `scripts/monthly-monetization-kpi.mjs` と同じ入力スキーマの `monthly.input` を追加。 `--month=2026-11 --as-of=2026-12-19 --ga4-settled-through=2026-12-17` は**例**で、実際のsettled cutoffは管理画面/APIの根拠で指定する。未締め月は公式APIを呼ばず、過去7/28/90日と月次を別物として扱う。GSCの公式日付はPacific Timeであり、既存東京月次比較がwindow-mismatchを返すことを保持。GA4はproperty timezone・確定日・しきい値を確認しない限り比較完全としない。A8/AdSense/費用は未取得null。既存の `summarizeMonthlyKpi` を模擬入力で実際に実行し、GSC window-mismatch / GA4 complete / net null を確認。新規スケジュール作成なし。公式APIの実認証は未完了。

## A8メール経路による補助確認（12/19朝）
正規 A8.net からの通知を確認。インズウェブのプログラム参加承認通知は 12/18 15:13 JST。12/13 07:16 JST の審査期限による申込解除通知は「車買取ソコカラ」であり、現在確認対象のMOTA/CTN/TIREHOOD/定額カルモくん/楽天Car車検とは別。12/11以降のA8送信元・この5案件名を検索し該当通知0件。メール未着は審査継続の証明にならないため5案件の現在状態は管理画面再認証後確認。新規契約・申込・掲載なし。

## 検索意図照合（12/19追記）
28日間のGSCページ×検索語の組合せを追加で1回、最大1000行取得する。ページと検索語の単独合計を引き算してカニバリゼーションを断定しない。匿名化・上位行制限により、未掲載行は検索需要0の意味ではない。元データは所有者専用0600のローカル出力に保持し、GitHubには必要最小限の集約・公開可能な検索語だけ記録する。URL検査1件を指定した模擬試験で通常読み取り14回以下（自由枠内であっても無用な再取得を禁止）、7テスト再合格。

## A8表示偏りの再現可能な診断（オフライン）
`src/a8-impression-distribution.js` は期間別の案件全件とGA4集約を検証し、A8の素材表示構成比、A8レポート上のCTR、GA4の掲載候補ページ流入構成比を別々に出す。期間・タイムゾーン・完全性が一致した場合だけA8素材表示/GA4サイトPVの異種指標比を参考表示し、実視認率・CTR・不正・計測故障とは解釈しない。欠損・不明・未知のタイムゾーン・重複・過去ページ流入と実掲載中の流入を区別する。合成fixture 6件成功、Google取得7件と合わせ13件成功。実データ再取得にはA8管理画面の再認証、対象メディア・素材・期間・報告定義の確認が必要。広告ネットワーク呼び出しなし、本番クリックなし、公開候補変更なし。

実行入口 `node scripts/a8-impression-distribution.mjs --input=/private/input.json --out=/private/new-report.json`。入力は1MB以下のA8/GA4集約JSON、出力先は既存ファイルを上書きしない0600。未確認タイムゾーンや不要な個人/秘密フィールド拒否を追加し、Google取得7＋A8診断7＝14モックテスト合格。保存済み暫定A8とGA4 12/1～17の実測を入力するオフライン試験も実行：A8完全性/タイムゾーン未確認のため aligned=false、現在の案件別クリック不明はnull、原因・整合比を確定せず。出力権限0600と上書き拒否確認。生入力・出力はGitHubに含めていない。次は再認証後、完全なA8素材別・日次・期間・定義を確認した集約に入れ替えて利用する。

## 12/19 09:40 JST 本番64枠・無料APIの実接続状況
- 本番 #50411849100 成功、source d1e6eb6465a6c5a66255acb163c2f3e621303bbf、Worker 1719941a-446a-49ab-ba9f-108af94e59cc、1018 URL/保留25/64枠。素材・計測ネットワークを遮断して192条件合格。A8新規1掲載URL提出は再認証待ち。
- CLI `--probe-only --adc` はGSC/GA4各1読み取りに限り、利用可能な既存ADCのみ使用。現環境は環境認証・gcloud・ADCファイル未設定のため両方 authorization-not-configured、実API通信0、exit 1。自動OAuth/鍵発行・課金なし。401と403、429を区別、同一provider再試行停止。差分20件（取得11、広告7、Alphard2）合格。
- 公式Google UIの28日 11/21–12/18：legacy view=1（Carnext）、managed view=1（Gulliver）、valuation click=1（partner/placement/placement_slotは(not set)）、calculation_scopeは全60行(not set)。次元登録12/17より前のデータは補完されない。各レポートは独立集計で結合不可。A8表示偏りの原因は未確定。詳しい集計根拠は free-kpi-dashboard-evidence-20261219.json。
- 既存月次事業KPIタスクのCarVista節のみ公式API/認証hold/公式UI代替を加えた。次回1/1 09:00 JST不変、新規タスク0、定期実行成功は未確認。
### OWNERの正規無料接続手順
1. 既存Google Cloudプロジェクトで [Search Console API](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com) と [Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com) の有効化状態を確認する。請求先追加、有料サービス有効化、新規契約は禁止。
2. [Search Console](https://search.google.com/search-console/) のCarVistaプロパティ設定→ユーザーと権限、[GA4](https://analytics.google.com/analytics/web/) 管理→プロパティ549213202のアクセス管理で、専用主体に最小の閲覧権限のみを付与する（OWNER権限・管理者権限付与不要。必要APIの権限不足はhold）。既存OAuthクライアントを安全に再利用できる場合のみ、OWNER端末の正規 gcloud CLI で application-default login の手順を実行。Google外部公開クライアントや秘密値をチャット/リポジトリに保存しない。
3. [ADC公式手順](https://cloud.google.com/docs/authentication/provide-credentials-adc#local-dev) を参照し、適切な既存クライアントと webmasters.readonly / analytics.readonly の2スコープで承認。既存の安全な実行環境で `node scripts/free-google-kpi.mjs --gsc-end=2026-12-16 --ga4-end=2026-12-18 --probe-only --adc --out=/private/probe.json` を実行。2取得成功を実測で確認してから通常取得。秘密値は表示しない。
4. 無人運用は [Workload Identity Federation](https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines) 等の短寿命認証を優先し、専用読取主体・厳密なリポジトリ/ブランチ条件をOWNERが確認してから設定。サービスアカウント鍵作成や既存本番環境の権限拡大は行わない。既存月次タスクの実行主体がその認証を使用可能かを確認し、不可なら公式UIの実測代替を継続する。既存Cloud Consoleにはアクセス制限のため本セッションから設定できない。
