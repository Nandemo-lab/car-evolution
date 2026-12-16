# CarVista 専属Work 引き継ぎ（2026-12-16 JST）

## 現在の固定点
- 開発本線 `codex/phase-n-cont-integrated-20261204` は[PR #721](https://github.com/Nandemo-lab/car-evolution/pull/721)統合SHA `98edb2fd8211c61c0db7eff02ba45a5648cdd193`（この記録更新後のheadは履歴を参照）。候補1,039 URL、公式比較仕様3,169件（最新ビルドで再集計は未実施）。旧Workの同時書込は未確認。各変更は隔離ブランチで実施する。
- 本番1,000 URL。[第5弾修正版run 49695070488](https://github.com/Nandemo-lab/car-evolution/actions/runs/49695070488)成功後、OWNER承認済み[同数更新run 49722397902](https://github.com/Nandemo-lab/car-evolution/actions/runs/49722397902) completed/success。配信source `ffd62339e6b99f6ab4e3db842cfe26650c5f32b5`、固定選定commit `8314e97d1cb66cb8826764e0c4fece3ca92cc69f`、新Worker `1980523a-06c2-44ab-80e2-a20865bfed5a`。旧Worker `f9d99055-806e-4957-a545-c63c1c146358` へのrollbackは不要で未実行。公開path digest `1a5e5f5e70faa4f987a3d9d6574b3eda2e2b3eec9658d31d190be678289b3804`。
- 同数更新前後で全1,000 URLのHTTP200/self canonical、保護画像364・フォント3を検証しエラー0（更新後は初回成功）。ブラウザ1,000、保留39の404、広告6枠とPR表記・first-partyクリックイベント、375/390/430pxの5代表ページは保護ジョブ成功。旧856 URLを含むpath削除0。RAV4寸法/駐車判断、STEP WGN公式仕様、VOXY座席ガイド、#697/#714の計測改善を含む固定sourceが配信された。実際のA8成果・GA4受信値は未取得。
- 本番の第三弾5件404と第5弾初回のSienta1件404は再現せず。初回Sienta404直後のedge再取得は200/asset SHA一致だったが、最初の失敗応答が残らず根本原因は未確定。異常応答の保存、有限再検査、旧Worker自動切り戻しを維持。

## 継続作業
1. 1,000 URLのCI基準はPR #721の5/5 CI成功後に新Worker/source/selectionへ更新済み。逆行と同数path差替を拒否。
2. 残39のうち10件のみ品質ゲートを通過。[PR #719](https://github.com/Nandemo-lab/car-evolution/pull/719)、[PR #720](https://github.com/Nandemo-lab/car-evolution/pull/720)・隔離[run 49706678372](https://github.com/Nandemo-lab/car-evolution/actions/runs/49706678372)成功（ローカル1,010全件HTTP/canonical/ブラウザ、29保留404、候補10の375/430px、広告6枠）。source `60ed3d828cc8e270ec90e876da65a7dd820b97ca` は既存CX-5記事修正#717も含む。10件の出典現行性の最終確認と、[PR #722](https://github.com/Nandemo-lab/car-evolution/pull/722)の専用回帰CIとMobile CI成功後、保護公開workflowをmain SHA `4c0f4b672bd2be00d6fc094659ffab2358e55b50` に統合済み。OWNER承認済み[run 49726456829](https://github.com/Nandemo-lab/car-evolution/actions/runs/49726456829)は1,010の公開前browser検査中（14:26 JST起動、配信結果未確定）。固定main `4c0f4b672bd2be00d6fc094659ffab2358e55b50`、前Worker `1980523a-06c2-44ab-80e2-a20865bfed5a`。完了後に新Worker/全1,010/旧1,000/29保留/rollbackを確認し、CI基準を更新。残29はHOLD5、検索意図重複1、基準未達23で自動公開しない。
3. [PR #680](https://github.com/Nandemo-lab/car-evolution/pull/680)は未統合。検索意図・出典の重複を検討する。GSC/GA4/AdSense/A8の流入・売上実測は未取得（GSC Wizardはsubscription_required、再試行・課金しない）。Gmail正規通知では11/19のCarVista AdSense不承認が最新、理由詳細は管理画面未取得。11/28カーネクスト・11/30ガリバー在庫照会の提携承認、12/12ソコカラ申請解除。現在の報酬条件と成果は管理画面未取得。

## 復旧・制約
- 同数更新の失敗時は保護runの旧1,000 Worker `f9d99055-806e-4957-a545-c63c1c146358` へwrangler rollbackし、1,000 URL/画像/sitemap/Worker100%を検査する設計。今回のrunは成功しrollback skipped。後続公開では**現在のWorker `1980523a-06c2-44ab-80e2-a20865bfed5a` を新たな切り戻し先として実確認し固定**する。
- Cloudflare Free/Workers Free、既存画像、SERENA C26 HOLD、カーネクスト6枠、広告一括停止、canonical/sitemap、保護環境/OWNER承認を維持。追加課金・DNS変更・保護環境迂回・他2サイト変更は禁止。GSC、報酬、運用費、純利益は未取得。
