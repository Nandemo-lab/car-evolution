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

**2026-11-30 候補検査追記：** 新しい候補では `npm run build:cloudflare` が画像357件の元・生成物ハッシュ一致に加え、`audit-image-evidence-history.mjs` で画像状態の履歴、`staged-model-readiness.mjs` で未公開18車種と制作待ち42件、`audit-static-capacity.mjs` で静的ファイル数と最大ファイルを検査する。現時点の隔離ビルドは760ファイル、最大2,315,482バイト、総量291,335,512バイト。公式の[Workers Free制限](https://developers.cloudflare.com/workers/platform/limits/)は静的アセット20,000ファイル／個別25 MiB、[静的配信の料金条件](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)は静的アセットのリクエスト無料・無制限。これは現在の候補サイズの適合判定であり、アカウントの契約・DNS・Workerルート・環境Secretの確認ではない。公開時の本番サイトマップはWorkflowが直前に取得し、`release-diff.mjs` で削除0・追加URLの索引準備ファイルを作成する。画像未完成18車種は完成済みURLの公開停止条件としない。Cloudflareのクラウドブラウザ認証再試行、無承認の本番公開は行わない。

## 2026-12-04: OWNER承認済み261 URL段階公開

- 2026-12-02のTOP先行公開では固定ソース `8573baf161e99f1cd02734d5acd06cdafa38d997` を配信し、Worker version `0369868e-637d-4241-a02b-156312e4f098`、本番111 URL、既存357画像と新規7画像を照合した。配信ジョブは `46839101114`。
- OWNERは現行111 URLを維持し、固定された追加150 URL、計261 URLの段階公開を承認。保留728 URLはサイトマップ・公開ページの内部リンクへ含めず、検索意図が一致する場合だけ一時転送する。これらの境界の検査完了前にGitHub本番ジョブを始めない。
- `deploy-cloudflare-static.yml` はmainの完全SHA、111→261 URL、追加150・削除0、画像台帳・TOP CSSを公開前に検査し、`carvista-production` のRequired reviewerによる実行ごとの承認後にだけ既存Workerへ配信する。Cloudflare Secretは版取得、配信、復旧の各ステップに限定する。
- 配信直前に実際のWorker versionを取得し、公開後の261 URL、canonical、フォント、画像、VOXY主画像の実HTTP照合に失敗した場合は直前versionへ自動復旧する。索引申請の成功は配信成功とは別に記録する。
- Cloudflareブラウザの再ログイン、DNS変更、広告の有効化、課金を行わない。GitHub環境Secret `CARVISTA_CF_DEPLOY_TOKEN` と `CARVISTA_CF_ACCOUNT_ID` は設定済みとの過去確認を前提とし、値をログやチャットに出さない。
- OWNER承認後の保護環境ジョブ `47252960541` は固定source `46c3849dde0dbe1be5d07c5798c0f9fe91d70f79` を配信し、261 URL、canonical、フォント、画像の本番照合に成功した。現行Worker versionは `69214fa6-fb9a-4ff2-ac3b-cd56a64e5ea5`。これを次回公開前の基準とし、旧111 URL基準へ戻さない。

## 2026-12-21 OWNER条件付き包括承認（優先方針）
[OWNER恒久指令](https://github.com/Nandemo-lab/car-evolution/issues/733#issuecomment-7901010360) と [条件付き包括承認・受付判定](carvista-owner-standing-authorization-20261221.md) を先に参照する。旧記録のCI起動・通常統合ごとの個別承認条件は、明示された包括範囲内のみ置換する。既存本番保護と実デプロイのOWNER承認は置換しない。現在の固定正式runはmain b27b0e4のまま保全し、政策文書とpreflightは別開発系統から後日通常統合する。
