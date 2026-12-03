# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #150 head `71288195922b5d29f2a5670e983c33b6a8a300c1` は868 URL/1,860件/138・140世代、602テスト。今回の統合候補は `codex/workmode-carvista-phase43-integrated-20261203`。Nissan #148 head `05bd9e033b04f1f6fbccd3ca53cf104777593e5f`（親 #145）、Honda #152 head `f0fa8526c670ffd3b2f94679b4013ae958095b34`（親 #149）、Toyota #153 head `00661add554dc81d07b2817a306d906cf61038bc`（親 #147）の各増分1コミットだけを #150 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2026キックス X+とGの燃費・タイヤ費用比較、2022フリードCROSSTARの駆動・動力比較、2000ハリアーG/エアロの全高・燃費判断を追加。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#150 比で新規3 URL→871/公式比較仕様8件→1,868、既存ハリアー車種導線を改善。
- 検査: 統合コード Tree `3105cdbffa0d8dde02637daacf2107ae1fa4cd85`。Cloudflare build、606/606テスト、サイトマップ871 URL/孤立0、公式仕様1,868件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#143/#146のTOP/モバイル CI は成功、#150と今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#150、今回の PR の最新 head と CI を確認し、Nissan #151 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase43-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
