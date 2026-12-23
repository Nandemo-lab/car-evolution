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
