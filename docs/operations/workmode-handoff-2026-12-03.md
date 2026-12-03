# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #176 head `d1f6b113fef5c68907adc5dbc13098fd15474532` は886 URL/1,913件/138・140世代、626テスト。今回の統合候補は `codex/workmode-carvista-phase49-integrated-20261203`。Honda #172 head `8c6715085e89495460cd099ec7a2c8a25d6a3d4f`（親 #168）、Nissan #174 head `c1c255c88aa03a220402c2b43031b4bb013facfe`（親 #170）、Toyota #177 head `bfb255cacade324375632d7e17ec9990275a1544`（親 #173）の各増分1コミットだけを #176 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2011 N-BOX Customの自然吸気・ターボ、ルークスROCK CREEKの車庫、2008ヴェルファイア2.4X/3.5Xの燃料判断を追加。既存ヴェルファイア3.5V 2仕様の公式燃費を補完。型式不一致の日産ターボ仕様と未公表WLTCは未登録。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#176 比で新規3 URL→889/公式比較仕様8件→1,921、既存車種・ガイド導線を改善。
- 検査: 統合コード Tree `0a42f53e02132cd0d046fd8867a662954b11089f`。Cloudflare build、630/630テスト、サイトマップ889 URL/孤立0、公式仕様1,921件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#167/#171のTOP/モバイル CI は両方成功、#176と今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#176、今回の PR の最新 head と CI を確認し、Honda #175 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase49-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
