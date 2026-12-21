# CarVista 静的Worker公開・復旧手順

対象は既存 `carvista-static` Worker のコード・静的アセット更新だけ。DNS、Routes、Custom Domain、www/HTTP転送の変更権限は、このデプロイ経路へ付与しない。PR #7で `build:cloudflare` を先に実行してから生成HTMLを読むテストを実行する順序に修正した。

## 初回だけの安全な認証設定（未完了）

1. Cloudflare既存アカウントへ正規認証。Worker個別の `Editor` 範囲で `carvista-static` のみ更新できる API Token を作る。権限画面でそのWorker限定を実際に確認できない場合は作らない。DNS Edit、Routes Write、全Worker編集は付けない。
2. GitHubの `carvista-production` 保護環境が main ブランチのみ利用可能か、環境の利用ルールと承認者設定を確認。環境Secret `CARVISTA_CF_DEPLOY_TOKEN` と `CARVISTA_CF_ACCOUNT_ID` を暗号化して登録する。Secretをコード、ログ、PR本文、チャットに書かない。
3. Cloudflareの発行画面からGitHubのSecret入力欄へ安全に引き渡し、登録後は値を表示しない。Work環境のWrangler OAuthを恒久認証として扱わない。トークン名、対象Worker、発行日、有効期限を秘密値を含まない運用記録に残す。

## 通常リリース

1. main上の承認済み差分を列挙し、全面デザイン、未承認広告、画像削除・差替えが混入していないことを確認。コミットSHAを固定し、現行Worker version・その対応コミット・サイトマップ件数を記録する。
2. `.github/workflows/deploy-cloudflare-static.yml` を main から手動起動し、`expected_sha` にそのmainの完全SHAを入力。Workflowは main以外を拒否し、実行中のSHA一致を検査する。`npm ci`→`build:cloudflare`→103件以上のテストと全URL監査→公開357画像の元ファイルと配信ファイルのバイト一致→`wrangler.deploy.jsonc` で `carvista-static` のみ更新する。
3. 公開後、`scripts/verify-live-release.mjs` がビルドと本番のサイトマップ集合、掲載全URLのHTTP 200と自己canonical、フォント3ウェイトを照合する。主要内部リンク、既存広告6掲載ページ、GA4、検索、画像欠落、スマホ375/390/430pxとPCも確認。新URLのみSearch Consoleからインデックス登録申請を行い、申請と登録完了を区別する。
4. 現行version ID、対応コミットSHA、公開URL数、公開日時、QA結果を更新する。

## 復旧と認証更新

Cloudflareの正常な直前versionが保持されていれば、対象version IDを確かめてから `wrangler rollback <VERSION_ID> --name carvista-static` で復旧する。Worker version保持は30日なので、保持期限を超えた場合はGitHubの対応コミットを隔離ビルドし、画像ハッシュを照合して同じWorkerへ再配信する。旧Vercelはストレージ上限到達のため確実な切り戻し先に含めない。事故の原因がWorkerのRouting/DNSなら別の個別承認が必要であり、このトークンで変更しない。

トークン更新時は同じWorker限定権限の新トークンを発行し、保護環境Secretを更新、新しいトークンで公開のdry-runか検証可能なAPIを試し、旧トークンだけを失効する。現在のWrangler OAuthと別名の読み取り専用トークンを誤って失効しない。失効は対象名、対象Worker、有効期限を確認した後に実施する。

**状態（2026-11-29）：** Workflowの順序修正、PR #9の公開後全URL照合までmainに統合済み。Cloudflare認証、Worker限定トークン、GitHub保護環境の実確認とSecret登録、本番公開、実復旧時間の測定は未完了。上記の手順を「完成済みの公開」と表現しない。

**追加状態（同日）：** PR #9 はコミット `7a26a1a7c2286f704618456f43f2a68d9fd3ac9e` で main に統合。フリード型式ガイドを含む114 URLの隔離ビルド、67件のスマホ/PC画面確認、357画像のバイト一致、公開後の全URL照合スクリプトの隔離実配信検証が成功。本番の111 URLを114 URLへ更新した証拠ではない。この記録を含む後続コミットを公開する場合、Workflowの `expected_sha` は実際のmain先端へ更新してから実行する。

**追加状態（同日、認証経路変更）：** PR #12とPR #14をmainに統合し121 URLの公開候補。PR #13の全面デザインは別ブランチ。クラウドブラウザでGoogleとメール方式が403となり再試行しない。`docs/operations/local-codex-bootstrap-2026-11-29.md` の一経路を推奨。Workflowに357画像の固定SHA256台帳、現行デザインCSSのblob固定、3新記事の存在、公開後の全URL・3フォント・357画像の実配信バイト照合を追加。変更済み検証スクリプトは同一121 URLの隔離サーバーで `errors: []`、画像357件を確認。本番公開、トークン、環境Secretの実確認は依然未完了。


## 2026-12-02: TOP先行公開と今後の手動配信

- OWNER承認済みTOPだけの候補は `8573baf161e99f1cd02734d5acd06cdafa38d997`。main統合済みの `deploy-approved-top-only.yml` はこのSHAに固定し、111 URL・既存357画像・新規7車種画像・VOXYメイン画像を検査する。PR #114以降の開発候補は公開しない。
- 今後mainの成果を公開する場合は `deploy-cloudflare-static.yml` を使い、OWNERが承認したmainの完全SHAを `expected_sha` に指定する。mainが変わればジョブは停止する。両Workflowとも `carvista-production` 環境のmain限定ルールを使い、公開前にbuild、全テスト、画像ハッシュとURLを検査する。
- GitHub環境でOWNERをRequired reviewerに設定し、本人が実行ごとに承認する。承認者のGitHubアカウントは本人の明示確認を得て設定する。環境のSecretはジョブ承認まで提供されない。現在、承認者設定と配信Secretは未完了。
- CloudflareのAccount API tokenを `carvista-static` 個別WorkerのEditorに限定する。DNS/Routes Write、全WorkersのEditor/Admin、他の製品の権限は付けない。画面で個別Workerを選べない場合は権限を広げずに止め、実際の選択肢をOWNERへ伝える。発行時の有効期限は任意なので、期限なしを選ぶ場合でも対象Workerと権限を定期確認し、漏えい疑い・権限変更・失効・Cloudflareの仕様変更時に同等権限で更新する。期限を設定した場合は満了前にSecretを差し替え、読み取り検査が成功してから旧トークンを失効する。
- スマートフォンからの設定入口: Cloudflareアカウントのトークン `https://dash.cloudflare.com/?to=/:account/api-tokens`、Account IDはCloudflareのWorkers & Pages のAccount Details、GitHub環境Secretは `https://github.com/Nandemo-lab/car-evolution/settings/environments/28889381056/edit`。Secret名は `CARVISTA_CF_DEPLOY_TOKEN` と `CARVISTA_CF_ACCOUNT_ID`。秘密値をチャット、ソース、ログへ貼らない。
- 両Workflowとも配信直前に現行Worker versionを取得し、全URLと承認済み画像の配信照合が失敗した場合は直前versionへ自動復旧する。一般公開版の手動検査にはスマホ390px/PC1440px・検索・YEAR FINDER・比較・GA4・広告も含む。ロールバック実時間は未測定で、本番配信の成功とは別に記録する。

## 2026-12-02: 公開結果・次回からの入力

- OWNER承認を受けた固定候補 `8573baf161e99f1cd02734d5acd06cdafa38d997` を既存Workerへ配信。Worker version `0369868e-637d-4241-a02b-156312e4f098`。実行は GitHub Actions run `46839101114`。111 URLのHTTP・canonical、357+7画像のSHA256、VOXYメイン3形式のバイト一致を配信後に検査し、エラー0。外部アクセスで新TOPを確認。異常による切り戻しは発生していない。
- 次回の通常公開では承認済みのmain先端SHAを `expected_sha`、承認済みサイトマップ件数を `expected_url_count` に指定し、`carvista-production` のRequired reviewerがその実行を承認する。サイトマップが111件未満、入力件数と不一致、既存357画像または新規7画像・VOXYメイン画像のハッシュ不一致、採用TOPのCSS差分、AdSense識別子・canonical・主要TOP機能の欠落なら公開しない。配信後に全URL・画像を照合し、失敗時は記録したWorker versionへ切り戻す。
- この通常公開経路は採用TOPを含むmain候補が審査・統合されるまで実行しない。PR #114や後続成果はこの公開で混入していない。トークンの実際の有効期限はGitHub Secretから読めないため、Cloudflare発行時の設定をOWNERの非秘密の運用記録で確認し、期限があれば満了前に同範囲で更新する。

## 2026-12-21 OWNER条件付き包括承認（優先方針）
[OWNER恒久方針](https://github.com/Nandemo-lab/car-evolution/issues/733#issuecomment-7901010360) と [条件付き包括承認・正規受付実行器](carvista-owner-standing-authorization-20261221.md) を先に参照。旧記録の通常CI起動・通常統合ごとの個別承認は明示された包括範囲内のみ置換。実デプロイ保護とOWNER承認、固定候補/証拠検査は置換しない。b27b0e4の運用専用後継main SHAはIssueから exact verify、別の公開や変更を混入しない。以前の受付不明runを機械的に繰り返さない。
