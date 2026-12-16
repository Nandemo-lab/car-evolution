# CarVista 専属Work 引き継ぎ（2026-12-16 JST）

## 現在の固定点
- 開発本線: `codex/phase-n-cont-integrated-20261204`、本記録更新前 SHA `2119d218c21b63cdc53317826917133f41c2c59e`。本ファイル更新後のheadは更新コミットを参照。
- 開発候補 1,039 URL、公式比較仕様 3,169 件（12/14 の `ec4c80dd` で3,168件、その後#705で公式1件追加。#708/#706/#710は件数変更なし）。
- 本番は第3弾の固定内容 SHA `93b7bf20dbf4048979774110070f5df0f81db896`、選定 SHA `4bffe3a54c59919d4543da112962942e5e7190b3`、Worker `4da469c5-d5b0-4d78-9922-c87dad789d62`。12/14 の保護run [49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678) 成功。661 URLの公開直後と5分後の独立全数HTTP 200・self canonical確認済み。12/16の定期health [49630123326](https://github.com/Nandemo-lab/car-evolution/actions/runs/49630123326) はsitemap 661、代表7パスのHTTPエラー0。
- main `efcbec6bd3d5f7bcb5153946276608b245e9d39d` は第4弾 [49182457338](https://github.com/Nandemo-lab/car-evolution/actions/runs/49182457338) の固定SHA。保護環境 `carvista-production` でOWNER承認待ち。**このジョブが完了するまでmainを変更しない**。追加予定195件、公開後856件。配信前に現行661 sitemapとWorker版を照合し、失敗時は直前Workerへ自動切り戻す。

## 完了と現在進行
- 第3弾661件の公開は成功。過去404だったLegacy 3件・Alphard 2件も200。旧404時のエッジ/asset manifest証拠がなく、根本原因は未確定。監査証拠 [PR #707](https://github.com/Nandemo-lab/car-evolution/pull/707) はmain向け未統合。
- 自動の5分後 `workflow_run` が発火しなかった。GitHub Actions bot/GITHUB_TOKEN抑止が有力な推定だが原因未確定。読み取り専用の手動監査fallback [PR #709](https://github.com/Nandemo-lab/car-evolution/pull/709) はmain向け未統合。第4弾固定SHA保全のため統合保留。
- 開発CIを本番661件の固定パスdigestとWorker/選定SHAへ更新した [PR #708](https://github.com/Nandemo-lab/car-evolution/pull/708) は、Content、Mobile、TOP、隔離ブラウザ、歴史的wave2の5検査すべて成功後に開発本線へ統合。461への切り戻しや同件数の別パスは失敗する。
- [PR #710](https://github.com/Nandemo-lab/car-evolution/pull/710)（RAV4 Adventureの公式寸法と車庫判断）、[PR #705](https://github.com/Nandemo-lab/car-evolution/pull/705)（STEP WGN公式仕様1件）、[PR #706](https://github.com/Nandemo-lab/car-evolution/pull/706)（既存VOXY座席ガイド）はそれぞれ新headのContent/Mobile/TOP/隔離ブラウザCI 4/4成功後に開発本線へ統合。#705/#706は旧461基準の失敗を#708に追従して解消。旧Workの [PR #680](https://github.com/Nandemo-lab/car-evolution/pull/680) は未統合、重複を確認して扱う。
- #697の売却導線2ページのクリック計測は開発本線統合済みだが本番未反映。第4弾固定源 `40c45197353abae230e0759cb54047fff115a7e8` と現開発本線のblobを比較し、#697の計測3ファイル、#710のRAV4、#706のVOXYガイドはいずれも異なる。#705の新規STEP WGN仕様ファイルは固定源に存在しない。第4弾成功だけではこれらは公開されない。広告6枠・一括停止・PR表記は第3弾保護ゲートで確認済み。

## OWNER操作と次の順序
1. 第4弾 [49182457338](https://github.com/Nandemo-lab/car-evolution/actions/runs/49182457338) の `Review deployments` → `carvista-production` → `Approve and deploy`。必要性は開発済み195件の公開。過去5件の404原因未確定で再発の残存リスクがある。配信失敗時はゲートが自動切り戻しし、失敗URLの診断証拠を保存する。OWNER承認は迂回しない。
2. 承認後、ジョブの856全件HTTP/canonical/画像/ブラウザ検査、既存661件保全、現行Worker、切り戻し有無を確認。失敗なら証拠とWorker/assetを照合し原因を修正。成功後のみ第5弾1,000の固定候補と承認を準備。
3. 第4弾源に欠ける#697計測・#710 SEO・#705仕様・#706ガイドを、第5弾後の同数source refresh等の隔離候補に取り込む。既存公開件数の保全・差分CI・OWNER保護・直前Workerへの切り戻しを満たすまで配信しない。mainへの#707/#709統合は第4弾終了後。
4. GSC/GA4/AdSense/A8の最新値は未取得。保存済み12/14時点のGSC7日201クリック/7,532表示、28日430クリック/約15,800表示、GA4直近28日1,512PV/923ユーザーは過去期間の値で、現在値として扱わない。A8クリック・報酬、広告収益、費用、純利益は未取得。GSC Wizardはsubscription_requiredで追加課金せず。ソコカラ申込は12/13通知で解除。

## 保全と運用
Cloudflare Free/Workers Free、OWNER保護環境、既存公開URLと画像、SERENA C26 HOLD、カーネクスト6枠、広告一括停止、canonical/sitemapを維持。追加課金・DNSや保護環境の無断変更は禁止。積立タイムマシン・監督録は別Work担当。
