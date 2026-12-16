# 第3弾 661 URL 配信後の独立監査（2026-12-14）

- 保護配信: [run 49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678)、workflow SHA `e4138f0ee19963ea64b2f2e8fec404fdb2f0950f`、2026-12-14 08:51:22 JST 完了、success。
- 固定公開源 `93b7bf20dbf4048979774110070f5df0f81db896`、選定 `4bffe3a54c59919d4543da112962942e5e7190b3`。新 Worker version `4da469c5-d5b0-4d78-9922-c87dad789d62`、旧 461 URL Worker `b11d79b3-ac18-466e-85e6-d66fcc258fa4`。rollback は skipped（配信検査成功）。
- 保護ジョブ内で配信前 461 URL、隔離 runtime 661 URL、配信後 661 URL の HTTP/canonical/画像364件/フォント3件、ブラウザ表示661件、保留334 URL が成功。保存済み artifact は `carvista-wave3-evidence`（ID `16704700301`）。
- 5分後の読み取り専用監査は 2026-12-14 08:56:34 JST に開始、08:57:05.902 JST に完了。固定選定の661 URLがsitemapに重複なく完全一致し、全661件 HTTP 200・self-canonical、旧404の5件も全て200、失敗0。証拠は隣接の `phase-p-wave3-delayed-live-20261214.json`（SHA-256 `10ac9dd69b97392c918e1a662bacd5cd9959db3bc806f3efdf2b14b85c41a1ba`）。監査スクリプトは画像、フォント、保留334 URLを再検査しない。それらは保護ジョブ内で成功した。
- 別経路で実施した sitemap 661件の GET では初回651件が200、10件が12秒で通信タイムアウト。後者を3並列・30秒に下げて再検査し10件とも200、404はなかった。通信タイムアウトをエッジ404とは扱わない。
- main の `phase-p-wave3-delayed-live-audit.yml` はactiveで、対象 run ID/SHA/event/branch/path の条件は実際の保護runと一致したが、2026-12-14 08:57 JST 時点で新たな `workflow_run` はGitHub Actions一覧に現れなかった。原因は未確定。このローカル独立監査を自動ジョブの実行結果とは呼ばない。後から自動ジョブが起動した場合はそのrunとartifactを別途確認する。

第4弾は保護runの成功、固定661 baseline、隔離第4弾CI成功、現在のWorker版の入力とOWNER承認が必要。後続の自動監査結果がない状態で配信を開始したことはない。なお過去の5件の404の根本原因は、当時のエッジ応答証拠が残っていないため、今回の成功だけでは確定できない。
