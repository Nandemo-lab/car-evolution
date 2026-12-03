# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #139 head `ffad0d65c7ec6b0ed934f537c2562fab798fc1b1` は859 URL/1,825件/138・140世代、589テスト。今回の統合候補は `codex/workmode-carvista-phase40-integrated-20261203`。Toyota #137 head `6e3ddeb6461f53e855bfb2bd827aa6f7b7e5b454`（親 #134）、Nissan #138 head `f80fb75829c0b5c46b99cb1bf13e2da418d59d50`（親 #135）、Honda #140 head `e7907214e85b508a5f053811e56c16af41e3d416`（親 #136）の各増分1コミットだけを #139 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2010ヴォクシー Z/ZS/G's EDGE の選択ガイド、2010エルグランドの座席・駆動比較、2024フリード CROSSTAR 5人4WDの動力差を追加。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#139 比で新規3 URL→862/公式比較仕様14件→1,839、既存2ガイドとヴォクシー車種導線を改善。
- 検査: 統合コード Tree `ac31d9c3d1039bea4990a8fbf76af37f50055ae9`。Cloudflare build、593/593テスト、サイトマップ862 URL/孤立0、公式仕様1,839件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#139 TOP CI は成功、モバイル CI は最終状態を GitHub で再確認。今回候補の TOP 390/1440px とモバイル CI は最終 head を対象に確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#139、今回の PR の最新 head と CI を確認し、Nissan #141 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase40-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
