# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #158 head `7b93b480a0eb45456ce8b72cf6cf3507fef04561` は874 URL/1,879件/138・140世代、610テスト。今回の統合候補は `codex/workmode-carvista-phase45-integrated-20261203`。Honda #157 head `60a0d52a85ee2a1c514e1409a51fb83f61a9bb70`（親 #155）、Nissan #159 head `b0545f23778f18e7b65d9d0db14561df20213054`（親 #151）、Toyota #160 head `05b910494167e683e2a2b06655eba09e2febb373`（親 #156）の各増分1コミットだけを #158 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2005 CR-Vサンルーフ車の重量と車内高、E53エルグランドG/VIPの駐車重量・全高、2000ヴィッツRSの3ドア・MT/AT判断を追加。VIPの設計値を標準車重として誤登録しない。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#158 比で新規3 URL→877/公式比較仕様6件→1,885、既存車種・ガイド導線を改善。
- 検査: 統合コード Tree `75ea8d60e84a6069f3e323f0aede3f6ca35060a7`。Cloudflare build、614/614テスト、サイトマップ877 URL/孤立0、公式仕様1,885件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#150/#154のTOP/モバイル CI は両方成功、#158と今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#158、今回の PR の最新 head と CI を確認し、Honda #161 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase45-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
