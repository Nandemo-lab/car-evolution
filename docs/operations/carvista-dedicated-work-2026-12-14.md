# CarVista 専属Work 引き継ぎ（2026-12-16 JST）

## 固定点
- 開発本線 `codex/phase-n-cont-integrated-20261204`、直近統合head `799fa8fc37f5153527ce16df33b414c5161c5344`。候補1,039 URL、公式比較仕様3,169件（再集計未実施）。旧Work同時書込は未確認。変更は隔離ブランチで扱う。
- 本番**1,010 URL**。[OWNER承認済みrun 49726456829](https://github.com/Nandemo-lab/car-evolution/actions/runs/49726456829) completed/success。source `60ed3d828cc8e270ec90e876da65a7dd820b97ca`、選定 `81921f0f6cfeed41ecccc94a3b734b71d4e06320`、新Worker `c6f8e03b-87bc-4813-8032-2c9c023379bc`、path SHA256 `99bbd3b0cf2c9ce6819fc18d0f635726f140a2e0b271efe43a852c7bbc41ae6e`。
- 旧1,000 URL全保全・新規10・削除0。前後全件HTTP200/self canonical、画像364・フォント3エラー0、ブラウザ1,010件、保留29件404、広告6枠、追加10件の375/390/430px検査成功。初回成功、切り戻し未実行。RAV4、STEP WGN、VOXYおよび広告クリック計測は先行の同数更新で配信済み。GA4イベント受信実測は未取得。
- 第3弾5件404・第5弾初回Sienta404は再現せず、失敗時の元応答証拠不足で根因未確定。異常応答保存、有限再検査、旧Worker自動切り戻しを維持。

## 進行中と次操作
1. 隔離 `codex/phase-t-1010-production-baseline-20261216` に本番baseline、packager、歴史的公開CI、回帰テストを更新済み。[PR #723](https://github.com/Nandemo-lab/car-evolution/pull/723)は5/5 CI成功後、`9150ca8f05ced3b9f1f6e47f6b97045ee7d3dad0`で統合済み。保護ジョブの再実行は不要。
2. 残29 URLはHOLD5、検索意図重複1、個別根拠ゲート未達23。[PR #724](https://github.com/Nandemo-lab/car-evolution/pull/724)は4/4 CI成功後、`799fa8fc37f5153527ce16df33b414c5161c5344`で統合。ノア90系4WDの記事と生成HTMLをトヨタ2022年公式諸元に基づき改善したが公開は保留。`docs/operations/phase-t-1010-candidates.json`を起点に、事実と出典の改善後のみ隔離検証と追加公開候補へ。品質基準を緩和しない。[PR #680](https://github.com/Nandemo-lab/car-evolution/pull/680)は未統合で重複確認が必要。
3. GSC/GA4/AdSense/A8の流入・報酬の数値は未取得。GA4ブラウザはGoogleログアウト状態。GSC Wizardはsubscription_required（再試行・課金しない）。正規Gmail通知では11/19のCarVista AdSense不承認が最新で詳細理由は管理画面未取得。11/28カーネクスト、11/30ガリバー在庫照会の提携承認、12/12ソコカラ申請解除。現在の報酬条件と成果は管理画面未取得。

## 復旧・制約
- 次回の公開では現行Worker `c6f8e03b-87bc-4813-8032-2c9c023379bc`を切り戻し先として固定し、保護環境のOWNER承認、全件HTTP/canonical/画像/sitemap/ブラウザ検査を維持する。今回のrunは旧1,000 Worker `1980523a-06c2-44ab-80e2-a20865bfed5a`へのrollbackをskipした。
- Cloudflare Free/Workers Free、既存画像、SERENA C26 HOLD、カーネクスト6枠、広告一括停止、canonical/sitemap、保護環境/OWNER承認を維持。追加課金、DNS変更、保護環境迂回、他2サイト変更は禁止。GSC、報酬、運用費、純利益は未取得。
