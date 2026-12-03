# CarVista 開発再開点（2026-12-03 JST）

- 旧開発 PR #119 head `223967d76a9def3836dbbadb0634fb39deb47af3` と公開固定候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8` は変更しない。GitHub 最新 head を再開時に確認する。
- 前巡統合ドラフト PR #359 head `9c069c2b0e829ad07da17799a1cc09cae6c959d1`。今回の統合候補 branch `codex/workmode-carvista-phase94-integrated-20261203` は Nissan #360、Toyota #357、Honda #358 の増分を親順に取り込む。最終 PR 番号/head は GitHub branch から動的取得。継続 base との差分には #119 以降の成果も含む。
- 現規模: 961 URL、メーカー公式比較仕様2,110件、比較可能138/140世代。#359比 URL+0、仕様+1。Honda 2020 STEP WGN e:HEV Modulo Xの設計参考諸元を追加し、Nissan5記事とSientaの再生成で消える既存購入判断を生成元で修正。KICKS記事の生成結果との空行差も解消。
- 検査: 統合コード Tree `ee5bf81a6df765d37d1e4c6ea8ed3f4c730d347d`。`NODE_DISABLE_COMPILE_CACHE=1 NODE_OPTIONS=--max-old-space-size=1024 npm run build:cloudflare` で780/780テスト、サイトマップ961 URL/孤立0、比較仕様2,110件/エラー0、監査失敗0/警告0。対象別の生成 `--check` 通過。文書追加後のPR最新Treeはローカル/GitHub commitのtreeを動的照合する。
- 次の作業: 今回のPRと旧統合PRのCIを確認し、検索年フィルタが公式登録1989年車を1990年下限で除外する実不具合を失敗回帰から独立修正。後続 Nissan #363、Toyota #361、Honda #362 などの生成元修正を親順に統合し、再生成一致を確認する。パジェロ初代/二代目は公式比較項目が未確認のため138/140を維持。
- 保全: 既存画像・VOXY主画像、SERENA C26 HOLD、不一致画像公開参照禁止、採用済みTOPと390/1440px CI、既存広告設定/カーネクスト6箇所、ガリバー正式コード取得まで無効。追加課金、DNS変更、未承認公開、新広告、AdSense再申請、画像/TOP変更は禁止。秘密情報は記録しない。
- 再開: GitHub最新PR/branchを確認し、GitHub/ローカルTree一致を照合。ローカル全QAは `NODE_DISABLE_COMPILE_CACHE=1` を標準指定。`/tmp`満杯なら再生成可能な`/tmp/node-compile-cache`のみ整理。共有領域が満杯なら完了済み作業ツリーの生成物のみ整理し、ソースを保全する。
