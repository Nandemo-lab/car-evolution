# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #167 head `39539a036eef8bc31058c3a188a3e040eadc078d` は880 URL/1,893件/138・140世代、618テスト。今回の統合候補は `codex/workmode-carvista-phase47-integrated-20261203`。Honda #165 head `b377e76db84555e4954553d480314154f1b5ee59`（親 #161）、Nissan #166 head `5437d2b9115c6156bbf5d11fba4fa0c42b28e803`（親 #163）、Toyota #169 head `538e52c3ff4907d872d646e87acfd94e00c9808d`（親 #164）の各増分1コミットだけを #167 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2015 N-BOX自然吸気スライドシート、2021セレナXVエアロの車幅・タイヤ、2008ヴェルファイア2.4Xサイドリフト仕様の7/8人乗り判断を追加。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#167 比で新規3 URL→883/公式比較仕様9件→1,902、既存ヴェルファイアガイドと車種導線を改善。
- 検査: 統合コード Tree `a22f1cadb7b01dd34b8b3e089cf6b35b72564ea2`。Cloudflare build、622/622テスト、サイトマップ883 URL/孤立0、公式仕様1,902件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#158/#162のTOP/モバイル CI は両方成功、#167と今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#167、今回の PR の最新 head と CI を確認し、Honda #168/Nissan #170 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase47-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
