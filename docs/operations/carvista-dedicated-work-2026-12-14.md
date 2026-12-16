# CarVista 専属Work 引き継ぎ（2026-12-16 JST）

## 固定点
- 開発本線: `codex/phase-n-cont-integrated-20261204`、この記録更新前SHA `223753d4bd33170efd40c28e4c6fd1ea5e130f57`。更新後headは本ファイルのGitHub履歴を参照。候補1,039 URL、公式比較仕様3,169件。#710（RAV4寸法・車庫判断）、#705（STEP WGN公式1件）、#706（VOXY座席ガイド）、#697（売却導線2ページ計測）は開発本線統合済み。
- 本番: 第4弾保護run [49182457338](https://github.com/Nandemo-lab/car-evolution/actions/runs/49182457338) completed/success。固定source `40c45197353abae230e0759cb54047fff115a7e8`、selection `a1d5ce8b03e3fda1d01ab2b642785d43cb628451`、新Worker `3db7b9b9-09b3-4eab-9be2-79e3364fa031`、旧661 Worker `4da469c5-d5b0-4d78-9922-c87dad789d62`。856 URL、旧661保持/195追加/削除0。保護jobで856全件HTTP/self canonical/画像364/フォント3、hydrated856/保留143、広告6枠、375/390/430pxを検査し成功。rollback skipped。独立実HTTP監査でも856/856が200+self canonical、過去404の5件も200。
- main `f31c9a2341f906447509585a8a1638f5ed1faad2` は第5弾 [49689382596](https://github.com/Nandemo-lab/car-evolution/actions/runs/49689382596) に固定。**OWNER承認済みで保護run進行中。完了までmainを変更しない。** 2026-12-16の最新確認では配信前856保全照合が成功し、隔離1,000ブラウザ検査中。本番1,000は未確定。 既存856を保全し144追加で1,000 URL。固定source `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4`、selection `2a4205ff85c75faaf079b2e64dd885635b2bc87d`。隔離run 49131562312 success、実本番856とのbaseline集合一致。入力は第4弾run ID 49182457338、現Worker版3db7b9b9...、main f31c9a...。配信前後全数検査、失敗時は直前856 Workerへ自動切り戻し。

## 保存済みの改善・進行中
- 第3弾成功5分後の独立661全数監査証拠 [PR #707](https://github.com/Nandemo-lab/car-evolution/pull/707)、読み取り専用手動監査fallback [PR #709](https://github.com/Nandemo-lab/car-evolution/pull/709) を第4弾成功後にmainへ統合。第3弾当時の5記事404の根本原因はエッジ証拠不足で未確定。現在5件とも正常。後続自動監査不発はbot/GITHUB_TOKEN抑止が有力な推定、確定ではない。
- 一般開発CIは[PR #711](https://github.com/Nandemo-lab/car-evolution/pull/711)で固定856 path digest/Worker/source/selectionへ更新し、Content・歴史的wave2・staged browser・TOP・Mobileの5/5 GitHub Actions success後に開発本線へ統合。661へのrollback、同件数別path、Worker不一致を拒否。公開workflowは変更なし。
- 第4・第5弾固定sourceは開発本線の新しい#697計測・#710 SEO・#705仕様・#706ガイドをすべて含まない。第5弾成功後、既存1,000 URLを保全する同数source refreshで取り込む。#695のpackagerと `phase-s-1000-source-refresh-design.md` は準備済みだが、本番1,000の成功Workerと固定refresh源がまだなく、配信workflow未実装。件数だけの拡大を優先しない。
- 旧Workの [PR #680](https://github.com/Nandemo-lab/car-evolution/pull/680) は未統合。重複と出典を確認するまで統合しない。

- 残39 URL = 第5弾固定源1,036候補からの繰延36 + 最新dev追加Spacia 3。繰延36には編集HOLD 5、選定基準を満たすが枠外8、基準未達23。適格8件のURLは固定manifestに列挙されず未特定。第5弾成功・同数refresh後の隔離ビルドで出典/重複/画像/内部リンクを再判定し、HOLDと未達を自動公開しない。

## 次の操作
1. 第5弾[承認済みジョブ](https://github.com/Nandemo-lab/car-evolution/actions/runs/49689382596)の完了を確認する。現時点で追加OWNER操作は不要。固定source/選定・856実本番・現Workerを照合し、失敗時は856 Workerへ自動復旧。
2. 承認後: ジョブの1,000全件HTTP/canonical/画像/ブラウザ、既存856保全、広告6枠、保留36、Worker版/rollbackを確認。独立実HTTP再監査後、開発CIの本番基準を1,000へ更新。
3. 第5弾成功後に開発CIの1,000基準更新と、1,000同数refreshの固定源/選定・隔離CI・保護公開を準備し、データ/収益導線を本番反映。各公開の固定SHAとOWNER承認を保全。

## 計測・制約
- GSC Wizardはsubscription_requiredで再試行・追加課金しない。GSC/GA4/AdSense/A8の最新実測、広告収益・A8報酬・費用・純利益は未取得。保存済み過去値は現在値扱いしない。AdSenseの再申請、未承認提携、課金を行わない。
- Cloudflare Free/Workers Free、既存画像、SERENA C26 HOLD、カーネクスト6枠、広告一括停止、canonical/sitemap、保護環境と自動切り戻しを維持。積立タイムマシン・監督録は変更しない。
