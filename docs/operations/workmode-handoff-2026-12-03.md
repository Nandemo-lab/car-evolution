# CarVista 開発再開点（2026-12-03 JST）

## 夜間作業の確認済み起点

- 2026-12-03 夜間開始時の GitHub draft PR #455 head は `b5c9ea64116d582dc479950681691e1080c95df4`。TOP 回帰とモバイルの GitHub Actions はどちらも success。961 URL、公式比較仕様2,113件、比較可能138/140、857テストが前回の確定規模。ここからの増分は次の head と実測で計算する。同じ head の再報告を新成果に含めない。
- 新しい scratch 環境は19 GB空き。旧 CarVista 作業ツリーは見つからず、未コミットのシエンタ年式境界修正は回収できていない。GitHub上の既存修正を照合したうえで再実装する。旧作業ツリーの回収を待って他の開発を止めない。
- 開発中の個別枝とこの統合候補を混同せず、検証済みコミットのみ親順に取り込む。途中報告は開始 head と終了 head、URL・仕様・既存ページの実測増分を記録し、GitHub保存の有無を明記する。

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` と公開固定候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8` は変更しない。再開時にGitHub最新head/CIを確認する。
- 前巡統合ドラフト PR #449 head `b9605b13d861087ed16adddd12d8e7b795c93dff`。今回の統合候補 branch `codex/workmode-carvista-phase117-integrated-20261203` は Toyota #431、Suzuki #447、比較候補 #450 の増分を親順に取り込む。最終PR番号/headはGitHub branchから動的取得。継続baseとの差分には旧成果も含む。
- 現規模: 961 URL、メーカー公式比較仕様2,113件、比較可能138/140世代。#449比URL/仕様+0。RAV4三方式AWDとSolio安全判断を再生成元へ保全。比較候補の年下限固定で1989年LEGACY公式2仕様を選べない不具合を修正し、既存1989年検索境界と両立。
- 検査: `NODE_DISABLE_COMPILE_CACHE=1 NODE_OPTIONS=--max-old-space-size=1024 npm run build:cloudflare`で857/857テスト、サイトマップ961 URL/孤立0、公式2,113仕様/エラー0、監査失敗0/警告0。対象別生成`--check`と検索回帰通過。全体生成は既存多数の不一致があり一括再生成禁止。PR Treeはローカル/GitHub commit treeを動的照合。
- 次: 今回と前巡のTOP/モバイルCI確認。Toyota #433、Suzuki #451、検索次候補の増分を親順統合。パジェロ初代/二代目は公式比較項目未確認で138/140を維持。本番公開はOWNER承認後のみ。
- 保全: 既存画像・VOXY主画像、SERENA C26 HOLD、不一致画像公開参照禁止、採用済みTOPと390/1440px CI、既存広告設定/カーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報は記録しない。
- 再開: GitHub最新PR/branchとローカルTree一致を照合。ローカル全QAは`NODE_DISABLE_COMPILE_CACHE=1`を標準指定。`/tmp`満杯なら再生成可能な`/tmp/node-compile-cache`のみ整理。共有領域が満杯なら完了済み作業ツリーの生成物のみ整理し、ソースを保全する。
