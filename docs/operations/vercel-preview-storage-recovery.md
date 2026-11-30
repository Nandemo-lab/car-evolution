# Vercelプレビュー容量の確認と復旧

2026-11-27のVercel通知は、無料チーム `nandemo-labs-projects` のDeployment Storage 10GB枠を100%使用したと報告している。2026-12-01の正規連携による読み取りでは、CarVista 48デプロイ（READY 38、CANCELED 10）、積立タイムマシン22（READY 22）、監督録5（READY 4、ERROR 1）が残っていた。CarVistaと積立では開発ブランチの各コミットにプレビューが作られている。各デプロイの容量内訳が取得できていないため、これだけで容量超過の寄与率や今後の請求額は確定しない。

## 対応が必要な場合

1. Vercelのチーム使用量画面でDeployment Storageの現在値と対象プロジェクトを確認し、上記通知がまだ有効か調べる。無料枠に空きが戻っていれば変更しない。
2. デプロイ履歴で `target: production`、カスタムドメインのalias、最新の正常版、公開前切り戻し候補を先に識別する。これらを削除候補にしない。
3. プレビューの起点はGit接続のコミットごとの自動デプロイ。まず `Deployments > Configuration > Ignored Build Step` の現行値を記録する。「Only build previews for pull requests」はPRのないブランチだけを抑止するため、今回のように開発PRを開いたまま連続コミットする場合には十分ではない。
4. それでも容量が逼迫し、GitHub Actionsで代替できる開発ブランチのプレビューを減らす場合は、CarVistaと積立の各プロジェクトで次のIgnored Build Stepを候補として検証する。**終了コード0がビルドを省略、1がビルド**。環境変数が利用できない場合はビルドを続ける側へ倒す。productionと固定レビュー候補のプレビューは保持する。

   ```sh
   if [ -z "${VERCEL_ENV:-}" ] || [ -z "${VERCEL_GIT_COMMIT_REF:-}" ]; then exit 1; fi
   if [ "$VERCEL_ENV" != "preview" ]; then exit 1; fi
   case "$VERCEL_GIT_COMMIT_REF" in codex/phase*-stable-review-*) exit 1;; *) exit 0;; esac
   ```

   設定の前にSystem Environment Variablesの自動公開を確認し、開発ブランチ1件がskip、固定レビューbranch1件がbuild、production branchの既存挙動が維持されることを検証する。レビュー用のVercelプレビューが必要な別ブランチは一時的に条件へ加える。GitHub Actionsの候補CIは独立して残す。元のIgnored Build Step設定を保存し、問題があれば戻す。
5. 保持期間や古いプレビューの整理が必要でも、自動削除の対象と保護対象を管理画面で確認する。既存の安定レビュー候補、現行本番、切り戻し候補は保全する。追加課金・プラン変更・本番切替は行わない。

Vercel公式: https://vercel.com/docs/project-configuration/project-settings 、https://vercel.com/docs/deployment-retention 、https://vercel.com/kb/guide/how-do-i-use-the-ignored-build-step-field-on-vercel
