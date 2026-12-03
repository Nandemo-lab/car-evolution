# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #171 head `c5aa2824f243456684cdc7fcb0cae6d2638a56b3` は883 URL/1,902件/138・140世代、622テスト、TOP/モバイルCI成功。今回の統合候補は `codex/workmode-carvista-phase48-integrated-20261203`。Honda #168 head `2130b894a219bf70d650c94f137de4235b01914e`（親 #165）、Nissan #170 head `019cc3ab2df769bfb4c4e5f747bc1cfb740eae12`（親 #166）、Toyota #173 head `704e18eac5a4eefb509b09421efac6650a649170`（親 #169）の各増分1コミットだけを #171 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 2011 N-BOXナビ装着オプションとCustom、2020エルグランドの7/8人乗りとUrban CHROME、2008ヴェルファイア2.4Vの7/8人乗り・装備差を追加。既存ヴェルファイアV/Zの定員・燃費説明を公式資料に合わせ訂正。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#171 比で新規3 URL→886/公式比較仕様11件→1,913、既存車種・ガイド導線を改善。
- 検査: 統合コード Tree `58a5821c97bb2d1685d907c4760c5b1369cd5821`。Cloudflare build、626/626テスト、サイトマップ886 URL/孤立0、公式仕様1,913件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#167/#171のTOP/モバイル CI は両方成功、今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#171、今回の PR の最新 head と CI を確認し、Honda #172 など後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase48-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
