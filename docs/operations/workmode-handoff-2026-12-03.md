# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` と公開固定候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8` は変更しない。再開時にGitHub最新head/CIを確認する。
- 前巡統合ドラフト PR #376 head `c96f57555f3ca4cad18d7efb06388e0f47d4767e`。今回の統合候補 branch `codex/workmode-carvista-phase98-integrated-20261203` は Nissan #375、Toyota #369、Honda #368 を親順に取り込む。最終PR番号/headはGitHub branchから動的取得。継続baseとの差分には旧成果も含む。
- 現規模: 961 URL、メーカー公式比較仕様2,113件、比較可能138/140世代。#376比URL+0/仕様+1。Serena→E53の荷室位置・定員判断、Sienta FUNBASEの燃料費・等級注意を既存記事と生成元で改善。2025年2月FREED e:HEV CROSSTARスロープFFの個別仕様を同年7月ガソリン列と混同せず追加。
- 検査: 統合コードTree `c6dd12a182b1a855237f2bc5085b5dca393ecfc5`。`NODE_DISABLE_COMPILE_CACHE=1 NODE_OPTIONS=--max-old-space-size=1024 npm run build:cloudflare`で789/789テスト、サイトマップ961 URL/孤立0、公式2,113仕様/エラー0、監査失敗0/警告0。対象別生成`--check`通過。全体`--check`は既存grade約100/259・seat66/70記事が不一致で一括再生成禁止。文書追加後のPR Treeはローカル/GitHub commit treeを動的照合。
- 次: 今回と前巡のTOP/モバイルCI確認。Nissanの次候補、Toyota #371、Honda #373の増分を親順統合し、Nissan検索の型式/グレード漏れ修正が届いたら1989年検索回帰と併せて検証。パジェロ初代/二代目は公式比較項目未確認で138/140を維持。本番公開はOWNER承認後のみ。
- 保全: 既存画像・VOXY主画像、SERENA C26 HOLD、不一致画像公開参照禁止、採用済みTOPと390/1440px CI、既存広告設定/カーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報は記録しない。
- 再開: GitHub最新PR/branchとローカルTree一致を照合。ローカル全QAは`NODE_DISABLE_COMPILE_CACHE=1`を標準指定。`/tmp`満杯なら再生成可能な`/tmp/node-compile-cache`のみ整理。共有領域が満杯なら完了済み作業ツリーの生成物のみ整理し、ソースを保全する。
