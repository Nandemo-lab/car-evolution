# CarVista 条件付き包括承認・OWNER介入最小化（2026-12-21）

権限の根拠：OWNERの2026-12-21明示指令。[Issue #733 恒久運用方針](https://github.com/Nandemo-lab/car-evolution/issues/733#issuecomment-7901010360)。既存の本番保護、個別の品質・権利・安全ゲート、その他の制約は明示変更範囲以外は維持。最初は固定公開候補を保全するため独立開発ブランチに保存した。12/21 13:00以降のOWNER指令に従い、本番・固定候補・実際の保護Workflow/検査器を変えない運用専用差分のみ、現在のmainから1コミットとして厳密照合後に統合する。実行中/承認待ちのrunがある場合はmainを動かさない。新mainの完全SHAはIssue #733で確認し、旧 b27b0e4へ送信しない。

## OWNER運用方針改定（2026-12-21 JST）— 条件付き包括承認・CarVista専属
OWNERの新指令を恒久方針として記録する。過去の個別承認記録と矛盾する場合、明示変更した範囲のみ本方針が優先する。実デプロイ・保護変更の承認は含まれない。

- **個別承認不要**：SEO調査・記事/新規記事、独自機能・シミュレーター、広告開発/承認済み案件掲載準備、ローカル/隔離実ブラウザ検査、バグ/セキュリティ修正、ブランチ・コミット・PR作成と安全な通常統合、KPI/収益/無料枠確認、運用効率化、既存定期保全、障害調査修復、引き継ぎ更新。現行本番を無断反映せず、固定候補に未検証成果を混ぜない。
- **CI/正式承認前ジョブ**：CarVistaのみ、追加課金0、最新無料枠/成果物保存量を確認、他2サイトと既存定期実行余力確保、重複なし、SHAと目的明確、既存保護維持、実デプロイ直前でOWNER承認停止、既存証拠再利用。次の無料枠リセットまでのCarVista追加消費累計は$1.00相当以内。安全な見積もり不能時はHOLD。
- **障害復旧**：原因調査→修正→ローカル検査→重複/予算確認→安全時の自律再試行。同じ障害の追加再試行最大2回。原因不明の連続起動、受付不明の機械的再送は禁止。上限/安全条件到達時にのみ報告。旧run attempt 2の禁止等、対象workflow固有の安全ゲートは維持。
- **本番公開**：隔週の検査済み統合候補に集約しOWNERの承認は原則1回。保護ルール変更、管理者バイパス、承認迂回、無断デプロイ禁止。既存の安全な切り戻しを保持。個別確認は本番承認、新規契約、追加課金/プラン変更、本人確認/再認証、重大セキュリティ/データ消失リスク、既存URL削除等破壊的変更、包括範囲外のみ。
- **報告**：重要事業成果、実測変化、統合候補完成、実際に必要なOWNER操作、解決不能重大障害。必要操作は集約し、OWNER無返信で許可済み作業を止めない。
- **事業目標**：2027-04-15復職後もCarVista純利益月3万円以上、1万PV中間目標、運用費0円、隔週実稼働、介入原則月2回程度、3サイト計月1–2時間。12/23・24・31既存設定の維持、重複追加なし。AdSense重複申請なし。



## 実行時の判定・累計記録

- 既存本番と固定候補のSHA・パッケージ・公開/保留/広告/SEOロックを不変に保ち、調査・開発・通常統合の包括承認をデプロイ承認に読み替えない。前回固定workflowの本番環境 gate はそのまま。
- CIは目的と完全SHA、使用runnerとtimeout、共有compute残量、成果物保存領域と予約、既存定期運用、同一障害の原因/修正/検査、全active run、関連runの受付状況、保護状態を確認。リセットまでは今回の包括承認後の実行確定消費と未精算予約を累計として記録し、$1.00相当以下に保つ。計算額の実質課金がゼロと確実に評価できる場合でも、保守的な見積もり分を実測確定まで予約。リセット後の上限はOWNER指令、実残量、必要定期運用に従う。
- 固定workflowは70+80分のtimeout。$0.006/minの保守的換算では全体$0.90、承認前だけ$0.42。public標準runnerは通常compute課金対象外だが、成果物保存と共有枠は別に評価する。予約の解除は請求・消費実測と実行終結を確認した場合のみ。同一原因に追加最大2回、無条件の再試行は不可。今回の保守的な初期他サイト/定期余力は$3.18（残$4.18−上限$1.00）；他サイトへの操作や予算設定変更は行わない。
- [scripts/carvista-protected-dispatch-preflight.mjs](../../scripts/carvista-protected-dispatch-preflight.mjs) は現在の固定公開専用のオフライン判定。入力は最新の正規観測を記録したprivate JSON（公開可能な今回の記録は `carvista-protected-dispatch-preflight-20261221.json`）。15分以内という保守的鮮度、最新予算と確定/未精算累計、成果物storageの上限量、他運用予約、run重複/受付不明、保護状態、既存証拠のdigest/有効期限、認証済みreceipt取得経路と完了見込みを検査する。丸め表示しかない数値・不明な設定はnullまたはfalse、勝手にゼロ/成功を代入しない。確認済み完了失敗runは原因・修正が明確な場合のみfollowup不要として記録可能。現在の専用pinを別の公開に流用せず、次の保護された固定候補には対応する新pinと検査を整備する。
- 旧記載は手動計画の説明で、次項の専用one-shot CLIを優先する。実行する場合はpreflight passに加え、別途実環境の証拠認証を行い、直前に履歴・予算・権限を再確認して予約台帳に一意の受付待ちを記録する。正規認証済みGitHub REST API `2026-03-10` の workflow dispatch (HTTP 200、`workflow_run_id`、`run_url`、`html_url`) を**1回**使う。[公式API](https://docs.github.com/en/rest/actions/workflows?apiVersion=2026-03-10#create-a-workflow-dispatch-event)。環境に既存の正規認証済みgh CLIがあれば `gh api --include --method POST -H 'X-GitHub-Api-Version: 2026-03-10' --input <prepared-payload-file> <preflight.dispatch.path>` を利用可（この文書やpreflightは起動しない）。終了コードのみで受付成立としない。receiptと後続run metadataを `classifyProtectedDispatchReceipt` で照合し同一ID・repo/workflow/head SHA/main/attempt1 を追跡。2026-03-10 APIは200＋run IDを返す。応答不明やmetadata未反映は再送禁止。原因特定と新たな事前判定なしに再試行しない。自動retry無効。承認前検査成功を確認したら本番承認リンクのみOWNERに提示。
- credential/API tokenの新規生成・表示・commit・チャット貼付・平文保存をこの作業で行わない。既存正規認証が利用不可ならHOLDし、独立開発・既存定期運用を継続。新規契約、権限拡張、追加課金、保護緩和は禁止。現実の認証は本人確認が必要な場合のみ集約して依頼する。

## 2026-12-21 状態（履歴・予算）

- main `b27b0e4a4d2a9518361afed604e98e9dd865b541`、固定 `7f541b8054e04752da6924e9f15b6b2e7e9e6797`、本番記録 `c8c691e`、独立既存 `afc2972`。旧正式run `50693764008` の失敗以外見つからず、受付不明のb27 UI送信は再送していない。実行中/queued/waiting = 0。gh CLIインストール済みだが未認証、接続ツールdispatch非対応。
- 共有枠$4.18、追加請求$0、storage画面0/0.5 GB（丸め表示）、リセット11日。3証拠のmetadataはいずれも期限内：合計120,599 B、最早12/27 19:45 JST。有効期限を越えて再利用しない。現在の見積もり$0.90は$1上限内で残$3.28だが、未解決受付、未認証、fresh保護、storage予約、完了見込み等の条件未達につきHOLD。現時点で本番承認リンクなし。
- ローカル11テスト成功、実験fixtureは模擬データで実測・実runではない。実際の現在snapshotはHOLD。CI/公開/保護変更0。過去の検査証拠・既定の12/23 00:17 JST, 12/24 09:00 JST, 12/31広告再確認を維持。全体ビルドやChrome再検査は行っていない。


## 2026-12-21 13時台：運用専用main統合・公式受付実行器

- 既存release workflowのblob `55ee42923e9a0b416007f85c73708597fb49882a` と固定source、rollback、ゲートを維持。レビュー基点b27b0e4から1コミットのみ、明示9運用ファイルの変更/追加をAPI compareと親SHAで検証（アプリ/Workflow/品質検査器・画像・URL/広告・固定sourceの変更なし）。新mainの完全SHAはIssue #733で確認し、`snapshot.identity.mainSha` を実際のmainに合わせる。preflight単独はb27基準、one-shotは正規APIからcompareを認証した場合だけその直接運用後継を許容する。後続でmainがさらに変われば新pinをレビューしない限りHOLD。
- `node scripts/carvista-protected-dispatch-once.mjs <private-snapshot> <absolute-private-persistent-journal>` は既存正規gh authを使うread-onlyモード。`--dispatch` を付けたときだけ、正規認証済みCLIのAPI 2026-03-10で1 POSTを行う。環境・workflow blob・全部のactive状態・関連SHAの履歴・旧成功runと成果物の正規API照合、既存private証拠によるbilling/保存量/予約/根因・完了見込みのpreflightを満たし、直前に再照合してから予約を耐久記録。ローカルの排他ロックとreceipt journalにより不明な前回送信を再送しない。1つの専用認証済み実行環境・journalを使い、他環境との同時起動は禁止。ローカルロックは分散ロックでない。`--dispatch` は現在実行していない。
- 受付200と正規run IDを同一repo, workflow, main, exact head, attempt1で識別。結果が不明でも予約ファイルが残り自動再送不可。生レスポンスや秘密値を出力/保存しない。診断済み完了失敗IDを独立証拠で解消してから累積上限・再試行上限を再判定する。保護環境承認操作は実行器にない。
- 13時台に3つの成功済み証拠ZIPを元GitHub artifactから取得し、120,599 bytes、全SHA-256・全82 ZIP entry CRC一致。原始ZIPとmanifestのprivate復旧バックアップを保存。`carvista-evidence-preservation-20261221.json` に公開可能な証拠照合情報。失効後の正式ゲートの代替・期限延長ではない。最早12/27 19:45:34 JST。有効期間内に正式承認前検査・実公開可能な時期を確認する。
- 現環境はgh未認証、過去UI受付不明と予算/storage等の不足証拠は未解決。本番・正式runの実起動は行わない。ローカル模擬21/21（旧preflight11+新one-shot10）成功、実API POST未検証。
