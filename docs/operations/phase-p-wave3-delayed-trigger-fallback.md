# 第3弾の自動遅延監査が起動しなかった事象

2026-12-14 08:51:22 JST に第3弾配信 [run 49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678) が成功した。main の遅延監査 workflow は active であり、固定 run ID、SHA、イベント、ブランチ、path の条件と実runが一致していた。しかし `workflow_run` の一覧には、その完了後の新しい監査runが現れなかった。以前の配信run 49132327293 が取消された際の監査 [run 49162101155](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162101155) は skipped として記録されており、workflow 自体は過去にイベントを受信している。

成功した第3弾runの `actor` と `triggering_actor` は `github-actions[bot]`。取消された旧runは `Nandemo-lab`。GitHubの[公式説明](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)では、`GITHUB_TOKEN` に起因するイベントは原則として新しいworkflowを起動せず、`workflow_dispatch` などが例外となる。この組み合わせはbotにより起動した配信runの完了イベントが抑止された可能性を示す。ただし、配信を作成したトークンの種類を監査ログで確認できていないため、根本原因として確定しない。デフォルトブランチへのworkflow配置と[workflow_runの3段階制限](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run)では説明できなかった。

同一workflowに明示的な `workflow_dispatch` を追加した。入力は固定run ID `49162104678` のみ受け付け、mainでのみ実行する。読み取り専用権限でGitHub APIから成功した配信runのID・workflow ID・SHA・branch・event・pathを照合し、完了から5分を満たすまで待つ。その後、固定選定の661 URLすべてのHTTPとself-canonical、sitemapを検査し、失敗時のエッジ応答と部分証拠をartifactに保存する。本番変更権限や保護環境の承認は含めない。自動 `workflow_run` 起動条件も残すため、発火する場合は従来どおり監査する。

第3弾はすでに現地で5分後の独立監査を実施し全661件が成功した。手動fallbackはmainへ統合されるまでは利用不可であり、第4弾の保護ジョブが完了するまでこの変更をmainへ統合しない。
