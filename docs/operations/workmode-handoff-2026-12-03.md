# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #162 head `5ca3f19355a38e95f073ac687045916e719d3bc3` は877 URL/1,885件/138・140世代、614テスト。今回の統合候補は `codex/workmode-carvista-phase46-integrated-20261203`。Honda #161 head `f66057e4e2dd205be1dce144910c68b7def0f2b2`（親 #157）、Nissan #163 head `578a715299b6018709eb2d6e75b9a0278dbd7e94`（親 #159）、Toyota #164 head `4343849a7b610a6772911b3fd5072237a7354a8d`（親 #160）の各増分1コミットだけを #162 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2015 N-BOXターボのスライドシート、キックスROCK CREEKの進入角・車高、2008ヴェルファイア2.4X/Zの駐車・8人乗り判断を追加。既存ヴェルファイア2.4Z 2仕様の公式燃費を補完。未掲載WLTCと設計重量は構造化比較値へ転記しない。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#162 比で新規3 URL→880/公式比較仕様8件→1,893、既存車種・ガイド導線を改善。
- 検査: 統合コード Tree `4401ef7a81b9c73bac7fd05c2a79bf3f4dbf6e9b`。Cloudflare build、618/618テスト、サイトマップ880 URL/孤立0、公式仕様1,893件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#154/#158のTOP/モバイル CI は両方成功、#162と今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#162、今回の PR の最新 head と CI を確認し、Honda #165 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase46-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
