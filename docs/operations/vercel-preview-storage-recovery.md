# Vercelプレビュー容量の確認と復旧

2026-11-27のVercel通知は、無料チーム `nandemo-labs-projects` のDeployment Storage 10GB枠を100%使用したと報告している。2026-12-01の正規連携による読み取りでは、CarVista 48デプロイ（READY 38、CANCELED 10）、積立タイムマシン22（READY 22）、監督録5（READY 4、ERROR 1）が残っていた。CarVistaと積立では開発ブランチの各コミットにプレビューが作られている。各デプロイの容量内訳が取得できていないため、これだけで容量超過の寄与率や今後の請求額は確定しない。

## 対応が必要な場合

1. Vercelのチーム使用量画面でDeployment Storageの現在値と対象プロジェクトを確認し、上記通知がまだ有効か調べる。無料枠に空きが戻っていれば変更しない。
2. デプロイ履歴で `target: production`、カスタムドメインのalias、最新の正常版、公開前切り戻し候補を先に識別する。これらを削除候補にしない。
3. プレビューの起点はGit接続のコミットごとの自動デプロイ。まず `Deployments > Configuration > Ignored Build Step` の現行値を記録する。「Only build previews for pull requests」はPRのないブランチだけを抑止するため、今回のように開発PRを開いたまま連続コミットする場合には十分ではない。
4. CarVistaの `vercel.json` は `git.deploymentEnabled` で `codex/phase*-*` の自動デプロイを抑止し、`codex/phase*-stable-review-*` と `main` を明示的に保全する。複数の規則に合致した場合、trueの規則が優先される。`scripts/ignore-vercel-preview.mjs` は追加のIgnored Build Stepで、**終了コード0がビルドを省略、1がビルド**。環境変数が欠けるときはビルドを続け、productionと固定レビュー候補を保持する。`phase8b` のように数字の後に英字が続く開発ブランチも対象とする。積立にはこの設定を適用していない。
5. 2026-12-01のPR #51 headではGitHubのVercel statusに `Deployment rate limited — retry in 24 hours.` が表示された。ソース設定を含む候補をVercelで扱う前に、開発ブランチ1件ではデプロイを作らず、固定レビューbranch1件とproduction branchはbuild可能であることを確認する。GitHub Actionsの候補CIは独立して残す。必要な開発プレビューが失われた場合は該当ブランチをtrueの例外に追加するか、`git.deploymentEnabled` と `ignoreCommand` を以前の値へ戻す。既存の10GB使用量はこの設定だけでは直ちに解消せず、rate limitの解除時間も短縮しない。
6. 保持期間や古いプレビューの整理が必要でも、自動削除の対象と保護対象を管理画面で確認する。既存の安定レビュー候補、現行本番、切り戻し候補は保全する。追加課金・プラン変更・本番切替は行わない。

Vercel公式: https://vercel.com/docs/project-configuration/project-settings 、https://vercel.com/docs/deployment-retention 、https://vercel.com/kb/guide/how-do-i-use-the-ignored-build-step-field-on-vercel
