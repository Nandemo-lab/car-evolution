# CarVista: Vercel 起点の経路を断つ移行案（未実施）

2026-11-29。DNS と本番 Route の変更は OWNER の個別承認対象。現行の稼働版は変更していない。旧 Vercel は Deployment Storage 上限に達しており復旧先として数えない。

## 現状と選定

`wrangler.jsonc` は `https://carvista.jp/*` に `carvista-static` Worker の Route を付ける。`wrangler.redirect.jsonc` は `www.carvista.jp/*` と `http://carvista.jp/*` に別 Worker の 308 転送を付ける。Route は背後の DNS origin を持つ構成であり、無料枠超過時の fail open や Route 不一致で origin に到達する余地がある。DNS の現行実値、fail mode、SSL 設定は管理画面未認証のため再確認が必要。

| 案 | 経路・障害時 | 変更範囲 | 判定 |
| --- | --- | --- | --- |
| A Route fail closed | 無料枠超過時は 1027、Worker を迂回しない。ただし DNS origin の Vercel 依存は残る | 既存 Route 設定 | 応急措置。恒久策ではない |
| B Worker Custom Domain | `carvista-static` 自身を apex の origin にする。静的アセットは Worker script の無料枠カウント外。Worker の例外・配信障害はエラーになり旧 origin へ流さない | apex の Route と Custom Domain、DNS、www/HTTP の転送を同時点検 | 第一候補 |
| C Pages Custom Domain | 静的アセット配信は可能だが、既存 Worker の version/復旧運用と転送を組み直す | 新配信系、DNS、転送 | 移行工数が大きく今回は見送る |

## B の承認後の実施単位

1. 本番 Worker version と GitHub commit、`dist` の 111 件以上の URL と既存画像のハッシュを記録する。`npm ci && npm run build:cloudflare`、構造化データ・canonical・sitemap・画像・広告・GA4・検索の差分検査を再実行する。
2. Cloudflare で現在の apex/www の DNS 実値、proxy、SSL、`https://carvista.jp/*` Route、www/HTTP の転送 Route、fail mode を読み取り、変更前設定を保存する。DNS 変更が必要かを実値で確定する。
3. `carvista-static` の静的アセット Worker を Custom Domain `carvista.jp` に割り当てる候補構成を隔離環境で検証する。重複 Route が Custom Domain より優先するため、本番 Route の解除と Custom Domain の有効化順序を管理画面で検証する。www と HTTP の 308 は別 Worker/ルールのまま検証する。
4. 個別承認を受けて短い切替窓に apex の Route を解除し Custom Domain を有効化する。必要な DNS 修正のみ行う。`/`、主要 111 URL、www、HTTP、404、広告の6掲載 URL、sitemap、robots、画像、GA4 を検査する。新規公開に伴う件数変化は最新値を使う。Vercel 側の Host に直接接続できることと本番経路を混同しない。
5. 障害時は Cloudflare の直前正常 version へロールバックする。Custom Domain 自体の問題なら保存済み Route/DNS に戻すが、旧 Vercel を「確実な復旧先」として案内しない。GitHub commit から再ビルドして Cloudflare に再配置する手順も残す。

無料枠の静的アセットは無料・無制限で追加ストレージ料金なし。Worker script 呼び出しを伴う 308 転送には Free の 10 万回/日枠と 10 ms CPU 制約があり、超過時はエラーを許容する設計とする。現時点の実請求額・DNS 実値・所要時間は未確認。新規有料プランは使わない。

公式資料: [Routes and domains](https://developers.cloudflare.com/workers/configuration/routing/)、[Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)、[Static Assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)、[Workers limits](https://developers.cloudflare.com/workers/platform/limits/)。
