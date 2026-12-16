# CarVista 専属Work 引き継ぎ（2026-12-16 JST）

## 固定点
- 開発本線: `codex/phase-n-cont-integrated-20261204`、#716統合SHA `a3158aa38d3e3243e96d9cecc506566100930b85`。この記録更新後headはGitHub履歴を参照。候補1,039 URL、公式比較仕様3,169件。#710（RAV4寸法・車庫判断）、#705（STEP WGN公式1件）、#706（VOXY座席ガイド）、#697（売却導線2ページ計測）は開発本線統合済み。
- 本番: 第4弾保護run [49182457338](https://github.com/Nandemo-lab/car-evolution/actions/runs/49182457338) completed/success。固定source `40c45197353abae230e0759cb54047fff115a7e8`、selection `a1d5ce8b03e3fda1d01ab2b642785d43cb628451`、新Worker `3db7b9b9-09b3-4eab-9be2-79e3364fa031`、旧661 Worker `4da469c5-d5b0-4d78-9922-c87dad789d62`。856 URL、旧661保持/195追加/削除0。保護jobで856全件HTTP/self canonical/画像364/フォント3、hydrated856/保留143、広告6枠、375/390/430pxを検査し成功。rollback skipped。独立実HTTP監査でも856/856が200+self canonical、過去404の5件も200。
- 失敗時のmain `f31c9a2341f906447509585a8a1638f5ed1faad2` の第5弾[保護run 49689382596](https://github.com/Nandemo-lab/car-evolution/actions/runs/49689382596)は、OWNER承認後、1,000 URL版Worker `5fcb6b16-8f7a-4005-80f8-5507cb89ae70` を100%配信した。しかし全件HTTP/canonical監査で `/sienta-2025-z-efour-five-vs-seven-cargo.html` が1回404となり、**失敗として直前856版Worker `3db7b9b9-09b3-4eab-9be2-79e3364fa031` へ自動切り戻し成功**。本番公開は856 URLのまま。CI基準も856のまま。固定source `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4`、selection `2a4205ff85c75faaf079b2e64dd885635b2bc87d`、main `f31c9a...`。旧856保全/復旧検査成功、1,000版の全数検証は未成功。
- [証拠artifact 16950797124](https://github.com/Nandemo-lab/car-evolution/actions/runs/49689382596/artifacts/16950797124)のedge診断では、最初の404直後、同じ失敗URLの通常/ no-cache GETがHTTP200、packaged HTMLとSHA256一致。新Worker100%配信中、IAD MISSで確認。2回目も200。瞬間的404は実測だが原因は未確定。初回失敗レスポンスのヘッダー/POPは残っていない。再配信する前に有限のエッジ安定待機、全1,000件の再監査、持続的エラーなら証拠保存・856へ切り戻す保護workflow修正をPR/CIで確定する。修正版は別の保護ジョブとなり、新たなOWNER承認が必要。

## 保存済みの改善・進行中
- 第3弾成功5分後の独立661全数監査証拠 [PR #707](https://github.com/Nandemo-lab/car-evolution/pull/707)、読み取り専用手動監査fallback [PR #709](https://github.com/Nandemo-lab/car-evolution/pull/709) を第4弾成功後にmainへ統合。第3弾当時の5記事404の根本原因はエッジ証拠不足で未確定。現在5件とも正常。後続自動監査不発はbot/GITHUB_TOKEN抑止が有力な推定、確定ではない。
- [PR #714](https://github.com/Nandemo-lab/car-evolution/pull/714)を4/4 CI成功後devに統合。隔離390pxブラウザで承認済み広告6枠のPR表記可視性とクリック計測を確認。固定第5弾source/mainは不変更。同数refreshで取り込む。
- [PR #712](https://github.com/Nandemo-lab/car-evolution/pull/712)を4/4 CI成功後devへ統合。読み取り専用全URL監査の初回HTTP/canonical異常で時刻、cf-ray、キャッシュ、応答SHAを記録しfail-closed。固定第5弾candidateの公開監査には単独では反映されないため、mainの保護workflow側を別PRで変更する。
- 一般開発CIは[PR #711](https://github.com/Nandemo-lab/car-evolution/pull/711)で固定856 path digest/Worker/source/selectionへ更新し、Content・歴史的wave2・staged browser・TOP・Mobileの5/5 GitHub Actions success後に開発本線へ統合。661へのrollback、同件数別path、Worker不一致を拒否。公開workflowは変更なし。
- 第4・第5弾固定sourceは開発本線の新しい#697計測・#710 SEO・#705仕様・#706ガイドをすべて含まない。既存1,000 URLを保全する同数source refreshで取り込む。#695のpackagerと `phase-s-1000-source-refresh-design.md` は準備済みだが、本番1,000の成功Workerと固定refresh源がまだなく、配信workflow未実装。件数だけの拡大を優先しない。
- 旧Workの [PR #680](https://github.com/Nandemo-lab/car-evolution/pull/680) は未統合。重複と出典を確認するまで統合しない。

- 残39 URL = 第5弾固定源1,036候補からの繰延36 + 最新dev追加Spacia 3。繰延36には編集HOLD 5、選定基準を満たすが枠外8、基準未達23。当初適格8件は固定sourceの既存 `hasIndividualEvidence` gateで特定: `/crv-rs-2026-black-edition-sensing360.html`, `/noah-90-2026-welcab-type1-type2-seating.html`, `/sienta-10-2026-welcab-type1-type2-child.html`, `/super-one-2026-city-vs-boost-drive-modes.html`, `/cx-5-kf-2021-sports-appearance-25s-vs-xd-ff.html`, `/cx5-km-2026-dea-sd-card-service.html`, `/cx5-km-2026-google-gemini-update.html`, `/cx5-kf-2017-feb-aug-safety.html`。このうち `/cx5-kf-2017-feb-aug-safety.html` は既存公開 `/cx5-kf-2017-feb-vs-aug-safety-standard.html` と検索意図が重複し新規公開から除外（PR #717で既存記事改善）。残り7件+Spacia3は公開確定ではない。ローカル画像を含め画像現物/権利、出典現行性、canonical/重複を隔離ビルドで再確認し、HOLD5/基準未達23を自動公開しない。Spacia3も別判定。

- [PR #716](https://github.com/Nandemo-lab/car-evolution/pull/716)は公開後の固定1000 path/Worker基準を5/5 CI成功後dev統合、SHA `a3158aa38d3e3243e96d9cecc506566100930b85`。[PR #715](https://github.com/Nandemo-lab/car-evolution/pull/715) は同数refreshの配信権限なし隔離stage。初回run 49699332788で1000 HTTP/canonicalは成功、旧856限定browser gateで停止。#716の修正版を用いて再検証する。[PR #717](https://github.com/Nandemo-lab/car-evolution/pull/717) は重複CX-5新規候補を除き既存公開記事の先進ライト区分を公式出典で改善、CI待ち。

## 次の操作
- [PR #713](https://github.com/Nandemo-lab/car-evolution/pull/713)を専用CI+Mobile CI成功後mainに統合、最新main `20bffa81d5b086bc8fd5e622dcd1cc3394996b0a`。固定source/selectionは不変。修正版保護workflowは20秒待機、初回404の時刻/POP/応答ハッシュ保存と厳密な証拠照合、全1,000件再監査を追加。再異常なら856版へ自動切り戻し。根因未確定のため残存リスクあり。修正版[run 49695070488](https://github.com/Nandemo-lab/car-evolution/actions/runs/49695070488)はOWNER承認後 completed/success。main `20bffa81d5b086bc8fd5e622dcd1cc3394996b0a`、固定source `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4`、selection `2a4205ff85c75faaf079b2e64dd885635b2bc87d`、新Worker `f9d99055-806e-4957-a545-c63c1c146358` が本番。旧856 URL保全/144追加/削除0、全1,000 HTTP+self canonical+画像364/フォント3 audit attempt1 success、ブラウザ1,000/保留36件404/375・390・430px/広告6枠 success。rollback skipped。公開1000 URL、開発CI基準は[PR #716](https://github.com/Nandemo-lab/car-evolution/pull/716)の5/5 GitHub CI成功後に1,000へ更新済み。固定path SHA256 `1a5e5f5e70faa4f987a3d9d6574b3eda2e2b3eec9658d31d190be678289b3804`、Worker f9d99055、旧856への逆行/同数別pathを拒否。
1. 修正版第5弾は成功しCI基準も1,000に更新。公開済みWorker `f9d99055-806e-4957-a545-c63c1c146358` とsitemapを定期read-only監査し、異常時に記録する。
2. 固定dev `ffd62339e6b99f6ab4e3db842cfe26650c5f32b5` から#697/#710/#705/#706/#714の同数refresh候補を隔離1,000検証し、保護ジョブを別途準備。固定source/selection、後戻り先、OWNER承認を守る。
3. 成功後のみ1,000全件HTTP/canonical/画像、既存856、広告6枠、ブラウザと独立監査を確認し、開発CI基準を1,000へ更新。次いで1,000同数refresh（#697/#710/#705/#706）と残39を品質ゲートで準備。

## 計測・制約
- GSC Wizardはsubscription_requiredで再試行・追加課金しない。GSC/GA4/AdSense/A8の最新実測、広告収益・A8報酬・費用・純利益は未取得。保存済み過去値は現在値扱いしない。AdSenseの再申請、未承認提携、課金を行わない。
- Cloudflare Free/Workers Free、既存画像、SERENA C26 HOLD、カーネクスト6枠、広告一括停止、canonical/sitemap、保護環境と自動切り戻しを維持。積立タイムマシン・監督録は変更しない。
