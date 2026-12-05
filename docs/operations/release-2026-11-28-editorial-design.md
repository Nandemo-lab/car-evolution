# CarVista 編集デザイン隔離プレビューと復旧記録

2026年11月28日。全面デザイン変更は OWNER の確認待ちで、本番公開していない。PR #3 の `preview/carvista-b5152ea` にある。プレビューは `carvista-static-preview.nandemomail24.workers.dev`、Cloudflare バージョン `3dc18ca1-a526-4f47-9b81-960719348453`（画面コード `be14010a03b9e640516c22eefcb396947203c626`）。アクセス用の鍵はリポジトリに記録しない。

未認証のプレビューは 403、認証済みは 200、全応答に `X-Robots-Tag: noindex, nofollow`。プレビュー Worker の secret と一日有効の HttpOnly/Secure/SameSite Cookie で保護する。本番URLの canonical を保ち、検索エンジンへプレビューを申請しない。

Cloudflare 本番は引き続き `bb0b1bba-051f-4adb-8aa4-afff545347ce`。直前に照合済みの111 URL版は `1c281910-4b50-4f2a-b7f4-c2487d46306b`（GitHubコミット `40fa78329883af45340fe02e355805e8b495c0fd`）。旧 Vercel はストレージ上限のため復旧先と見なさない。承認後の本番リリース時に正常な本番バージョンと対応コミットを再取得・記録する。

隔離ビルドは `npm ci && npm run build:cloudflare`、`node scripts/prepare-cloudflare-preview.mjs`、`wrangler deploy --config wrangler.preview.jsonc`。111 URL と既存357画像のソース差分を照合し、品質ゲートは375/390/430/1280pxで走らせる。画像ファイルの削除・差し替え・再生成はしていない。画面の主な変更は `src/design-system.css`、`index.html`、`src/home.js`。実測の本番復旧所要時間はまだない。

本番障害時は `wrangler deployments list --name carvista-static` で現行と正常版を照合し、必要に応じて `wrangler rollback <正常版ID> --name carvista-static --message "Restore verified release"`。版が保持されていない場合は、照合済みコミットからビルド・隔離検証して再デプロイする。切り戻しを本番で試すための不要な障害は起こさない。

## Vercelへの例外的な迂回を止める承認案

現状は apex の Route が既存オリジンの前にあり、www はリダイレクト Worker の Route。DNSには Vercel のレコードが残る。Route の fail open では Worker 上限時にオリジンへバイパスする可能性がある。まず既存 Route の fail closed により、上限時は Cloudflare 1027 にする案を暫定策とする。可用性と引き換えに、Vercelへの迂回を止める。無料枠の Worker 動的呼び出しは一日10万件。静的アセット要求は無料・無制限だが Worker を先に呼ぶ構成では動的上限に注意する。

恒久候補は apex の静的 Worker を Custom Domain にする構成。Worker 自体をオリジンとし、Cloudflare が DNS と証明書を管理する。www は既存リダイレクト Worker の Custom Domain にする前に、既存 CNAME と衝突するため DNS 移行順序を確認する。HTTP→HTTPS 308、www→apex 308、111 URL・画像・canonical・GA4・広告・SSLを隔離と移行後に照合する。Custom Domain のレコード作成、既存RouteとVercelレコードの置換は重要インフラ変更なので個別承認前には実施しない。移行に失敗した場合は記録した DNS・Route に戻し、Cloudflare の正常版を再デプロイする。旧Vercelを通常の復旧先には使わない。
