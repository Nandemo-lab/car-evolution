# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` と公開固定候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8` は変更しない。再開時にGitHub最新head/CIを確認する。
- 前巡統合ドラフト PR #409 head `4378599ab1462a9e656ccbada4ed220e1927e615`。今回の統合候補 branch `codex/workmode-carvista-phase106-integrated-20261203` は Toyota #394、Honda/Mazda #401 の増分を親順に取り込む。最終PR番号/headはGitHub branchから動的取得。継続baseとの差分には旧成果も含む。
- 現規模: 961 URL、メーカー公式比較仕様2,113件、比較可能138/140世代。#409比URL/仕様+0。Noah冬道比較表とCX-5外観記事5節の再生成消失を生成元で修正し、安全節の重複を解消。Nissan公開追記とMazda固有判断を共有レンダラーで両立。
- 検査: 統合コードTree `3a11e18bd2ea21455f734968ad53f7feccccd7e7`。`NODE_DISABLE_COMPILE_CACHE=1 NODE_OPTIONS=--max-old-space-size=1024 npm run build:cloudflare`で818/818テスト、サイトマップ961 URL/孤立0、公式2,113仕様/エラー0、監査失敗0/警告0。対象別生成`--check`と検索回帰通過。全体生成は既存多数の不一致があり一括再生成禁止。文書追加後PR Treeはローカル/GitHub commit treeを動的照合。
- 次: 今回と前巡のTOP/モバイルCI確認。Toyota #396、Honda/Suzuki #405、検索 #412 の増分を親順統合。パジェロ初代/二代目は公式比較項目未確認で138/140を維持。本番公開はOWNER承認後のみ。
- 保全: 既存画像・VOXY主画像、SERENA C26 HOLD、不一致画像公開参照禁止、採用済みTOPと390/1440px CI、既存広告設定/カーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報は記録しない。
- 再開: GitHub最新PR/branchとローカルTree一致を照合。ローカル全QAは`NODE_DISABLE_COMPILE_CACHE=1`を標準指定。`/tmp`満杯なら再生成可能な`/tmp/node-compile-cache`のみ整理。共有領域が満杯なら完了済み作業ツリーの生成物のみ整理し、ソースを保全する。
