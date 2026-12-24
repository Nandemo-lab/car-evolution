# CarVista 43車種画像：保護された本番切替と恒久基準
2026-12-24 JST、OWNERは修正版への切替と旧画像再発防止を承認した。
現行確認済みWorker 6440df5b-accd-421f-91ae-51e3c257e21e / source de64090f01a3f55bc449d6ba1bad2280bf117dc6。
承認済み候補 f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b、payload 880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659、独立AI審査91/92/92。隔離実ブラウザ https://github.com/Nandemo-lab/car-evolution/actions/runs/51362574972 、審査証跡 https://github.com/Nandemo-lab/car-evolution/actions/runs/51364505454 。
現時点の記録はOWNER承認済み・本番検証未完了。正式なGitHub環境承認は引き続き必要。
A=現在のV17、B=Aの全HTML・資産にCの新規48資産を追加、C=承認済み修正版。変更HTMLは3件、既存ファイルは削除・上書きなし（当該HTML3件を除く）。1,018公開URL、25保留経路、64広告枠、既存機能を維持。
本番前に同一runでA/B/Cの完全な再現、混在実ブラウザ、現在の本番HTTP/広告検査。正式な保護承認後、B→検証→C→全URL・43車種・広告・機能・sole activeを検査。異常時は同一runの帰属を確認して一度だけ補償。C配信可能性が生じた後はAへ戻さずBへ。C実検証完了後の通常復旧基準はC以降。
永続ゲート: studio-catalogue-release-floor.json と scripts/verify-studio-release-floor.py、AGENTS.md。画像の正確なハッシュ、各43車種のSSR画像参照、個別ヒーローとpreloadを照合。次回リリースも実パッケージでこのゲートとhydration/目視検査を必須とする。旧版の承認は再利用しない。
無料枠優先・DNS変更なし・追加課金なし。承認保護を迂回しない。

初回の公開前run 51391772002 は、新設ゲートがSSRの初期img srcをhydration後の旧fallback srcと取り違え、承認待ちに到達する前に停止。本番書き込み0件。実際の生成器はSSRで新画像src、pictureで新画像source、hydration後に旧fallback srcを設定する。その仕様通りの静的検査と独立実ブラウザ検査の両方を維持して修正し、異常系テストも再実行した。画像内容や合格基準は変更していない。

二回目 run 51392258492 は静的ゲート・正規審査証跡・パッケージ再現に合格したが、混在Chromium検査の desktop 12車種で decoded source にもかかわらずviewportの空白ピクセルが観測され、公開を停止。本番書き込み0件。検査を緩めず、実際のDOM順でのスクロール、2 animation frames、通常viewportの250ms間隔二連続キャプチャ（どちらかの標準偏差5未満でも不合格）、失敗画像・診断JSON保管に強化した。元のソース・ハッシュ・画角・寸法・操作検査は維持。空白の原因がCompositorか実際の描画かは未確定で、次回の検証を通過するまで公開不可。既定の許容範囲内の最後の修正済み再試行。

三回目 run 51393283952 の同一run公開前検査は全項目成功。OWNERの環境承認反映後、2026-12-24 06:37 JST、前回予算確認から75分を超えていたため初回write前にfree budget proof expired/insufficientで停止。Cloudflare現行100% 6440df5b-accd-421f-91ae-51e3c257e21e、書き込み0、GitHub Free追加請求$0、共有compute $8.41/$12、Cloudflare 22,383/100,000を再確認。審査対象・安全閾値・公開手順は変更せず、新しい正規一回限りのmain起動で検査を更新。旧run承認を流用せず環境承認を維持。期限切れは前回の画像検査の障害とは別原因。


## 正式公開完了（2026-12-24 JST）
更新：run 51444245918 の同一run事前検査・OWNER保護承認・B/C公開・公開後検査はすべて成功。06:59:31 JST にC公開、Cloudflare管理画面で ee8f97b0-a1b6-4b12-81ef-5d02aea4c6a2 が100% activeであることを確認。切り戻しなし。旧A/Bは通常復旧対象から除外し、検証済みCまたは同等以上の承認済みゲート合格版を復旧起点とする。旧版の破壊的削除や保護変更はしていない。
- 正式ソース: `production/verified-studio-catalogue-20261224`（f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b）。実配信payloadは 880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659。Aと候補F6A8の合成手順を成功runで再現したもので、単純な候補ソース単独ビルドとは区別する。
- 本番HTTP 1,709観測、1,018公開URL・25保留・665資産・4リダイレクト、すべて合格。64広告枠×2幅・28操作検査・GA設定と比較イベント・実広告クリック0、合格。
- 一覧43車種×4幅×SSR/hydration=344観測、個別43車種×2幅=86観測、実画面258枚。独立AI審査91/92/92は同一候補SHAの事前審査。目視比較で自然な車体形状と寸法範囲の統一を確認したが、ソリオなど微小な角度差があり、メーカー公認の正確性・完全同一角度・実機・全世界・新規のフィールド速度測定を保証するものではない。全1,018 URLはHTTP検査、全ページの新規目視検査とは区別する。
- 既存全資産はbyte exact、追加48資産、変更HTMLは3件のみ。DNS変更・契約変更なし、公開後ダッシュボードの追加請求$0。Cloudflare Free 22,408/100,000、GitHub Free included compute $8.41/$12。
- 証跡: [正式run](https://github.com/Nandemo-lab/car-evolution/actions/runs/51444245918) / [公開後実画面・JSON](https://github.com/Nandemo-lab/car-evolution/actions/runs/51444245918/artifacts/17710687929) / [恒久の検証receipt](studio-catalogue-production-receipt-20261224.json)。期限付きartifactのSHA256: 9d1c3c23c845fe2727008fc316da0b92e834f5bbde508c8050bb9792724c2fdd。
