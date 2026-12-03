# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡統合ドラフト PR #154 head `44bc28477018a4bc29a4864634e85423f1fc47c8` は871 URL/1,868件/138・140世代、606テスト。今回の統合候補は `codex/workmode-carvista-phase44-integrated-20261203`。Nissan #151 最終 head `273defe14643758ca8666bcbc2540baccd919eba`（親 #148 から2コミット、写真案内修正を含む）、Honda #155 head `f192700dfd5bc3774ab89921be8eaf474200a7d0`（親 #152）、Toyota #156 head `a9a4bf92475bd14f181defad0bf48a005c6ec50b`（親 #153）の独立増分だけを #154 に統合。最終 PR 番号/head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: セレナC28 X/XVパッケージの定員・全高・燃費判断、2012 CR-Vレザーパッケージ、中古ハリアーV6の燃料判断を追加。セレナ既存導線と公式写真案内を改善。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#154 比で新規3 URL→874/公式比較仕様11件→1,879、既存車種・ガイド導線を改善。
- 検査: 統合コード Tree `168d484b35519ef2959bccc579fb5a005ac95ec2`。Cloudflare build、610/610テスト、サイトマップ874 URL/孤立0、公式仕様1,879件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。#150のTOP/モバイル CI は両方成功、#154と今回候補の最終head CIはGitHubで確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#154、今回の PR の最新 head と CI を確認し、後続の独立候補を競合なく統合する。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase44-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
