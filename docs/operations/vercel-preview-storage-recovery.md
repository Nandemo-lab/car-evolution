# Vercelプレビュー容量の確認と復旧

2026-11-27のVercel通知は、無料チーム `nandemo-labs-projects` のDeployment Storage 10GB枠を100%使用したと報告している。2026-12-01の正規連携による読み取りでは、CarVista 48デプロイ（READY 38、CANCELED 10）、積立タイムマシン22（READY 22）、監督録5（READY 4、ERROR 1）が残っていた。CarVistaと積立では開発ブランチの各コミットにプレビューが作られている。各デプロイの容量内訳が取得できていないため、これだけで容量超過の寄与率や今後の請求額は確定しない。

## 対応が必要な場合

1. Vercelのチーム使用量画面でDeployment Storageの現在値と対象プロジェクトを確認し、上記通知がまだ有効か調べる。無料枠に空きが戻っていれば変更しない。
2. デプロイ履歴で `target: production`、カスタムドメインのalias、最新の正常版、公開前切り戻し候補を先に識別する。これらを削除候補にしない。
3. 開発ブランチの不要な自動プレビューを減らす場合は、Git接続プロジェクトのIgnored Build StepやPRのみのビルド設定を、プレビュー1件で検証する。公開ブランチと既存のCIへの影響を確認してから適用する。設定変更は元に戻せる内容と元の値を記録する。
4. 保持期間や古いプレビューの整理が必要でも、自動削除の対象と保護対象を管理画面で確認する。既存の安定レビュー候補、現行本番、切り戻し候補は保全する。追加課金・プラン変更・本番切替は行わない。

Vercel公式: https://vercel.com/docs/project-configuration/project-settings 、https://vercel.com/docs/deployment-retention 、https://vercel.com/kb/guide/how-do-i-use-the-ignored-build-step-field-on-vercel
