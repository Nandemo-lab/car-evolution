# 第4・第5弾公開失敗時の edge 証拠

2026-12-14 時点、対象は保護された `main` の第4弾856 URL・第5弾1,000 URL手動公開 workflow。第3弾661 URLの承認待ち run は workflow head `5dc2e3826c025975490535def04a67a714f6124b` と既定の固定公開ソースで開始済みであり、この `main` 変更によって進行中 run の head と公開対象は変わらない。第4・第5弾を OWNER が後日 dispatch するときは、それぞれの `expected_sha` に**dispatch 時点で確認した新しい `main` の40文字SHA**を入力する。固定公開ソースSHAや選定SHAを代入しない。

## 障害時の記録

- 既存の全856/1,000 URL・canonical・保護画像の実HTTP検査を、最大4回の再試行で維持する。各失敗の verifier 出力を `release-evidence/wave{4,5}-live-attempt-N.log` に保存する。
- 各失敗直後、read-only の `scripts/diagnose-staged-edge.mjs` が固定公開パッケージの sitemap 数を確認し、失敗URL（先頭20件）、第3弾で404だった5 URLのうち公開対象に含まれるもの、先頭・末尾・TOP・sitemapを確認する。まずCloudflare active Worker version と公開後 version を取得し、続けて通常リクエストと no-cache リクエストの HTTP status、CF-Ray、CF-Cache-Status、Age、ETag、本文SHA256、パッケージ側SHA256 を JSON に残す。3秒の個別HTTP上限と各バッチ後の原子的な部分JSON更新で、診断が途中停止しても取得済みの証拠を残す。verifier 全件エラーは失敗ログと JSON に残り、補助診断の対象上限は全URL検査の上限ではない。
- verifier の途中例外やブラウザ検査失敗でも、切り戻し**前**の短時間・失敗許容ステップで edge 診断を再取得する。証拠は既存の `release-evidence/` artifact に入り、切り戻しの成否条件へ影響しない。診断の追加HTTPは配信先に対する GET のみで、Worker 変更や purge は行わない。
- 第3弾同様、既存の保護環境 `carvista-production`、固定候補SHA、依存する前段成功 run、全件実HTTP検査、過去Worker version への rollback、復元後監査を維持する。

診断 JSON に失敗URLが一件もない場合、sitemap mismatch や verifier 途中例外の可能性があるため試行ログを先に読む。追加診断は各試行10秒、切り戻し直前20秒の上限を設ける。失敗は `timeout`、各試行の `|| true` または切り戻し直前の `continue-on-error` で rollback を阻止しない。新しい公開を許可する根拠は最大4回のうち1回の全件監査に成功し、後続検査も通過した workflow 成功のみである。

検証: `node --test tests/staged-edge-diagnostics.test.js`。モックした404/cache差、公開パッケージSHA、active Worker情報、保護環境/4回検査/診断順序/rollback/artifact条件をチェックする。
