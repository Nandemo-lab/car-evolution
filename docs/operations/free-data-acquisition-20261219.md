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
