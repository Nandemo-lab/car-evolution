# フェーズV 公開監視・計測の引き継ぎ（2026-12-14 JST）

## 積立タイムマシンの本番98 URL監視

- CarVistaのデフォルトブランチ `main` に [#650](https://github.com/Nandemo-lab/car-evolution/pull/650) を統合したSHAは `68661f6c746f174d6aadeb6551ec67cd0717aeaf`。積立サイトの `main` や本番配信は変更していない。GitHub Actionsの新workflow `.github/workflows/savings-public-health.yml` はAPI読取時にID `452617243`、state `active`。
- 公開originのGETのみ、GitHub権限 `contents:read`、secret・保護環境・配信・Issue書き込みなし。固定manifestの98経路と本番sitemapの経路集合を**毎回全件比較**し、追加・欠落・重複を失敗にする。日次は固定3経路＋回転6経路のHTML HTTP200・self canonical・noindexなし、UTC日曜日は全98経路。PRと手動実行は全98。
- [PRの最終head実HTTP run 49154127802](https://github.com/Nandemo-lab/car-evolution/actions/runs/49154127802) は本番sitemap観測98、全98 HTML検査、`complete:true`、`passed:true`、エラー0で成功。これはPR eventの実行であり、定時schedule実行の成功ではない。
- cron `41 18 * * *` UTC、JST翌03:41。統合時点では当日のcron時刻が過ぎていたため初回の予定は2026-12-15 03:41 JST頃。GitHub Actions側の遅延もあり得る。**初回schedule runは未観測**で、定時運用成功を実績に数えない。
- 広域障害時もsite map後・6件バッチごとにatomic JSONを保存し、未完了は `complete:false`/`passed:false`。7日間のstatus-only artifactを残す。固定98が137等へ変わった場合にはmanifestを明示更新するまでscope異常として失敗する。98→137公開の条件を満たした意味ではない。
- [#653](https://github.com/Nandemo-lab/car-evolution/pull/653) は初回404を再試行200で消してしまう欠陥を修正し、main SHA `0b3049284f3b281be54029ac9c13cc5e1d7534ec` に統合。初回404の時刻・限定ヘッダー・再試行statusを本文なしで残し、復旧しても監視を失敗にする。head `e86da835bbf10e7d676740ce82d300571d9e3e0c` の [全98実HTTPと対象テスト](https://github.com/Nandemo-lab/car-evolution/actions/runs/49155268050)・[モバイル視覚CI](https://github.com/Nandemo-lab/car-evolution/actions/runs/49155268045) は両方成功。第3弾661 URLを配信するrelease gateには触れない。定時schedule実行成功は引き続き未観測。

## CarVistaの本番461 URL監視

- [#627](https://github.com/Nandemo-lab/car-evolution/pull/627) でdefault branch `main` に読取専用公開監視を統合したSHAは `9b6f896e29af118d6d2df8f7fb1cdf721a940372`。API読取時の `.github/workflows/site-health.yml` はworkflow ID `452491146`、state `active`。cron `23 0 * * *` UTC = JST同日09:23。PR統合時は当日cronを経過しており、初回の予定は2026-12-14 09:23 JST頃（GitHub側の遅延可）。
- 日次はサイトマップ検査＋固定2 URL＋回転4 URLの公開HTMLをGETし、UTC日曜日は**その時点の全サイトマップURL**を8件ずつ検査する。サイトマップ全件URLのHTMLを毎日検査しているわけではない。HTTP・self canonical・noindex違反は同じ障害Issueで追跡し、既知の障害URLを翌日も再検査する。
- 平日のCLIは全検査を最大3回再試行し、従来は初回404→後続200なら初回証拠を失って成功した。[#659](https://github.com/Nandemo-lab/car-evolution/pull/659) はこれを修正し、main SHA `f14e4cc2c9b828d89cbf40f298fc990024b00c06` に統合。初回404の時刻、許可された `date`／`cf-ray`／`cf-cache-status`／`age`、試行番号と最終HTTP statusを本文・任意ヘッダーなしで記録し、後続200でも失敗判定とする。現本番461未満にsitemap URL数が縮小した場合も失敗し、承認済み段階公開で661へ増加する場合の数値上限は設けない。件数下限は**個別URLの差し替えを検出する保証ではない**。
- #659の最終head `e469fa5940a01bdb9ecf9bdfc6bd09acc6c90509` で[専用read-only回帰CI 49157108790](https://github.com/Nandemo-lab/car-evolution/actions/runs/49157108790) と[Mobile visual gate 49157108421](https://github.com/Nandemo-lab/car-evolution/actions/runs/49157108421) が成功。公開配信・stage3/4/5保護ゲート・DNSは変更していない。
- GitHub Actionsの全scheduled履歴をAPIで確認した時点では6件すべて旧 `CarVista Trend Radar`（最新2026-12-09）で、CarVista監視・積立監視のscheduled runはともに**0件**。両workflowが `active` であることと、実定時成功は別の状態。Car監視の15分jobが広域timeoutに達した場合は最終レポートが未生成となる余地があり、初回404メモリ上の証拠保存は完了済みrunに限られる。次回運用改善候補としてpartial artifact保存を検討する。

## 計測データと取得境界

- [以前の確定GSC/GA4実測](./phase-p-measured-traffic-2026-12-14.md) を保持。今回GSC Wizardの `list_sites` とCarVista `query_top_pages`、`get_ga4_overview` はいずれも `INVALID_ARGUMENT` となり、URL別の追加実測は未取得。課金・API有効化をしていない。既存の28日値を新しい期間の値と取り違えない。
- 直近のGSC画面由来の28日URL別実測は同文書の `/cars/spacia.html` 6/812、`/rav4-50-vs-60.html` 4/728、`/cars/n-box.html` 4/444（2026-11-14〜12-11）。これらは過去の画面観測であり、今回のAPI不通から新しいURL別順位・CTRを推定しない。A8成果・広告収益・月間純利益も未取得のまま。
