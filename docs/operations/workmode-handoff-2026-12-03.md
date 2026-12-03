# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` は当時847 URL/公式仕様1,804件。固定公開候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8`、旧 PR は変更しない。GitHub 上の最新 head は再開時に確認する。
- 前巡の統合ドラフト PR #132 head `fe4404dc7af76511569c2445b0bd61c470a2efd4` は854 URL/1,810件/138・140世代、584テスト、TOP/モバイル CI 成功。今回の統合候補は `codex/workmode-carvista-phase39-integrated-20261203`。機能 #133 head `b60e36b0b0ad1ca7423ce778bf104f724cdda621`、Toyota #134 head `640e11c3353bc0612dfbd787c553197d61f15786`、Nissan #135 head `ec376b2687b68be4fbd63b6fa2060cb9c4c7dfb1`、Honda #136 head `c757607e76bebb5964edfd05f569006240300955` の増分を統合。PR 番号と最終 head は GitHub branch から動的に取得する。継続 base に対する PR 差分には #119 以降の旧成果も含む。
- 今回の実装: 保存された購入計画の小数・フォーム刻み違反を読み込み時に破棄する修正、2010ノア Si G's/EDGE と2005ハリアーHVの選択ガイド、2010エルグランドのグレード比較、2024フリードの座席・駆動方式比較。Toyota/Nissan/Honda の共有 registry の import・配列はすべて保持。#132 比で新規5 URL→859/公式比較仕様15件→1,825、既存車種・ガイドの導線改善を含む。
- 検査: 統合コード Tree `ad897ceccec38c431521704bc55302fc2953de91`。Cloudflare build、589/589テスト、サイトマップ859 URL/孤立0、公式仕様1,825件/エラー0、サイト監査失敗0/警告0。文書追加後の PR 最新 Tree は `git rev-parse HEAD^{tree}` と GitHub commit の tree を照合。TOP 390/1440px とモバイル CI は最終 head を対象に確認する。新規 clone では dist 前提のテストに先立ちビルドする。
- 次の作業: PR #119、#132、今回の PR の最新 head と CI を確認し、競合を避けて追加実装を継続。未確認の公式資料を転記しない。本番公開は OWNER 承認後に限定し、新 URL のサイトマップ送信と正規のインデックス登録申請は公開タスクで実施する。
- 保全: 既存画像・新規車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード、採用済み TOP と 390/1440px CI、既存広告設定とカーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報を記録しない。
- 再開: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-phase39-integrated-20261203`、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を監査し、GitHub/ローカル Tree 一致を確認する。
