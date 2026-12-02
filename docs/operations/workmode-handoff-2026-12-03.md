# CarVista 開発再開点（2026-12-03 JST）

- 既存ドラフト PR: #119 `codex/phase23-24-progress-20261202`。引き継ぎ時に GitHub 上で確認した head は `223967d76a9def3836dbbadb0634fb39deb47af3`。このブランチは別チャットが更新する可能性があるため、作業前に最新 head を再確認する。
- 分離した今回の候補: ドラフト PR #120 `codex/workmode-carvista-20261203` と内容 PR #121 `codex/phase34-sourced-content-20261203`。統合候補はドラフト PR #122 `codex/workmode-carvista-integrated-20261203`。最新 SHA は各 PR の head を確認する。#122 は既存 #119 の親である `codex/phase22-continuation-20261202` を base にしたため、レビュー差分には #119 の既存成果も含む。本番公開候補とは別で、PR #119 や固定候補 `c81046c2b1ef7aa30143bbf94f0a4aa7b8acfde8` を書き換えない。公開には OWNER の承認が必要。
- 開始時の GitHub head で実測: サイトマップ 847 URL、公式仕様監査 1,804 件・140 世代中比較可能 138 世代。PR #119 本文の 838 URL / 1,736 件は以前の固定候補 c81046c に対応し、現在 head の値ではない。head 223967d の TOP 回帰・モバイル CI は成功。統合候補はサイトマップ 848 URL・公式仕様 1,806 件、元 head から +1 URL/+2 件。
- 今回の実装: 駐車寸法比較の「確認済み仕様」には正の数かつ車両外寸の入力範囲内の全長・全幅のみを表示。公式仕様に誤って 0 や範囲外が入っても駐車枠の適合判定に使わない。車高が範囲外なら高さの判定を保留する。購入予算はフォームと同じ整数万円に限定し、小数の無効な条件を有効な購入判断と表示しない。2008年 RAV4 Style の公式仕様2件・判断ガイド1件と既存 RAV4 車種ページの導線1件を統合。画像、採用済み TOP、広告は変更していない。
- 検査: 統合 Tree `77145d855979174615add0ed0e5bfb74ee2db44a` とローカル Tree が一致。`npm run build:cloudflare`・全品質ゲート・577 テスト・公式仕様監査・孤立ページ監査を通過。TOP 回帰とモバイルの最終 CI は PR #122 の head で確認する。`npm test` 単独は dist が存在しない新規 clone では dist 前提のテストが失敗するため、ビルドを先に実行する。
- 次の実装: PR #119 と本ドラフトの head を確認し、競合しない差分のみ順に統合。未確認の公式資料を数値に転記しない。画像は別工程で承認・照合する。新 URL を本番公開した場合にのみサイトマップ送信と正規のインデックス登録申請を同じ公開タスクで実施する。
- 保全: 既存 357 画像・新規 7 車種画像・VOXY メイン画像、SERENA C26 HOLD、不一致画像の公開参照禁止、制作カード 18 車種 42 画像、採用済み TOP と 390/1440px CI、広告設定、カーネクスト既存 6 箇所、ガリバー正式コード取得まで無効、追加課金・DNS 変更・未承認公開・AdSense 再申請なし。秘密情報を記録しない。
- 再開コマンド: `git fetch origin codex/phase23-24-progress-20261202 codex/workmode-carvista-integrated-20261203` で heads を比較し、`node scripts/check-report-increment.mjs <開始SHA40桁> <報告SHA40桁> --positive` で実増分を確認する。公開候補の Tree と GitHub Tree を照合する。
