# CarVista 第3弾5分後監査の独立確認（2026-12-14）

対象は保護された第3弾公開 run [49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293)。確認時は `waiting` で結論は未確定。この監査 workflow はこのrunの完了イベントを受けても、ID・成功・手動実行・`main`・固定 head `5dc2e3826c025975490535def04a67a714f6124b`・deploy workflowのpathの全条件が一致した場合にだけ開始する。OWNERの承認待ちrun自体は変更しない。

成功後300秒経過してから、固定選定ソース `4bffe3a54c59919d4543da112962942e5e7190b3` のmanifest（既存461＋追加200＝661、保留334）を読み、公開661の各URLに対して実際のHTTP status/canonicalを検査する。前段の別の承認済み公開が進んでいた場合は、この固定661パスすべてがsitemapに残り、重複や別ドメインURLがないか調べる。661件ちょうどなら集合の完全一致を要求する。公開パッケージは候補のsitemap順、固定manifestの選定200件はスコア順のため、manifestの連結順を公開順と誤認しない。各失敗経路を no-cache リクエストと比較し、CF-Ray・cache header・本文ハッシュ・歴史的404の5記事をJSONに含める。

監査が時間切れ・中断した場合も、sitemap照合後の初期結果、最初の失敗HTTP応答5件をno-cache検査前に保存した結果、検査16件ごとの部分JSONを `release-evidence/wave3-delayed-live-coverage.json` に原子的に保存し、artifactを `always()` でアップロードする。部分結果は `complete:false`・`passed:false` とし、完全な661件が終わるまで正常と扱わない。HTTPが途中で失敗しても部分証拠を保持できる。読み取り専用で、配信・切り戻し・保護環境の承認経路は変更しない。
