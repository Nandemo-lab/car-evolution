# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #146 head `cedb2ba9e60cc4f6d9a8ad94ea2101550dfaf7af` は865 URL/1,851件/138・140世代、597テスト。今回の統合候補は `codex/workmode-carvista-phase42-integrated-20261203`。Nissan #145 head `37b730ce94def11155dc501f0eea189793a7c154`（親 #141）、Toyota #147 head `0602a2e7b469cf7d4a27e9bf09b76f5a3523149b`（親 #142）、Honda #149 head `d52a6e36ad74308c0b8b386c42ddb57e6d2336c3`（親 #144）の各増分1コミットだけを #146 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: エルグランド Black Leather 4WDの重量・燃費、2013アクアG'sと2003シエンタG、N-BOX JOYターボの比較判断ガイドを追加。既存シエンタXの公表燃費表現とN-BOX JOY 4WDの回転半径を公式資料に合わせて訂正。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#146 比で新規3 URL→868/公式比較仕様9件→1,860、既存ガイドと車種導線を改善。
- 検査: 統合コード Tree `2fd2da3c493c0ffa058ec7556df2fa9b563f7156`。Cloudflare build、602/602テスト、サイトマップ868 URL/孤立0、公式仕様1,860件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#143のTOP/モバイル CI は両方成功。#146と今回候補のTOP 390/1440px・モバイル CI は最終 head を対象に確認。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#146、今回の PR の最新 head と CI を確認し、Nissan #148 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase42-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
