# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` と公開固定候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8` は変更しない。再開時にGitHub最新head/CIを確認する。
- 前巡統合ドラフト PR #363 head `32771d1da1174602c06c081e34c1b9dda1219dca`。今回の独立機能候補branch `codex/workmode-carvista-phase95-filter-1989-20261203`。PR番号/headはGitHub branchから動的取得。継続baseとの差分には旧成果も含む。
- 現規模: 961 URL、メーカー公式比較仕様2,110件、比較可能138/140世代。#363比URL・仕様増分0。公式登録済み1989年Legacy 2仕様が検索の年下限1990で入力不能となる不具合を、失敗回帰後に入力UI/検証共通範囲1989〜2035へ修正。候補2仕様の表示を回帰で確認。
- 検査: 機能コードTree `87c7256a80efae0ff6c7cffe350c7aa18dbd1053`。`NODE_DISABLE_COMPILE_CACHE=1 NODE_OPTIONS=--max-old-space-size=1024 npm run build:cloudflare`で781/781テスト、サイトマップ961 URL/孤立0、公式2,110仕様/エラー0、監査失敗0/警告0。文書追加後のPR最新Treeはローカル/GitHub commit treeを動的照合。
- 次: #363と今回PRのTOP/モバイルCIを確認。Nissan #365、Toyota #361、Honda #362の再生成元・公式注記の増分を親順に統合し、対象生成一致を監査。パジェロ初代/二代目は公式比較項目未確認で138/140を維持。本番公開はOWNER承認後のみ。
- 保全: 既存画像・VOXY主画像、SERENA C26 HOLD、不一致画像公開参照禁止、採用済みTOPと390/1440px CI、既存広告設定/カーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報は記録しない。
- 再開: GitHub最新PR/branchとローカルTree一致を照合。ローカル全QAは`NODE_DISABLE_COMPILE_CACHE=1`を標準指定。`/tmp`満杯なら再生成可能な`/tmp/node-compile-cache`のみ整理。共有領域が満杯なら完了済み作業ツリーの生成物のみ整理し、ソースを保全する。
