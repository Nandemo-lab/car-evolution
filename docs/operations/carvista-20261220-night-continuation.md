# 2026-12-20 夜間継続（隔離開発）

起点 `633cc0e5778e5b8f687f6ae47fd0b4bbf1c2b46d`、運用main `86257d9`、本番記録 `d1e6eb6`（1018 URL・64枠・保留25）。A8/GSC API認証保留、掲載URL提出・広告実測の新規確認なし。AdSenseは前回公式画面の審査待ち、操作なし。GA4環境変数2項目の有無のみ検査、どちらも未設定、gcloudなし。認証やAPIの再試行を行わず、実取得・自動実行未確認と維持。

## SEO：観測対象外の2車種
前回GSC公式管理画面取得（11/20〜12/17、28日間）581クリック、約20900表示、CTR2.8%、8.7位、前回GA4 PV1805。新規実測ではない。17候補11実装・6観測は維持し、前回追加候補の表示順位26〜50から選定。両車種ソースはc6f42feと同一blobで、既存観測ロック対象外。
- /cars/stepwgn.html：198表示、3クリック、CTR1.5%、12.4位。従来ローマ字中心だったタイトルを日本語型式・中古車選びへ改善、説明文と内容を一致させる。2022年発売資料のRP6/7/8、AIR同定員FF価格差、キャプテンシート、2022年4月終了モデルのわくわくゲート開口/突出量、2025年終了モデル寸法図で車庫・家族の判断を追加。既存5記事へ購入導線を追加。チャイルドシート適合と駐車可否は現車・取扱説明書で確認、保証しない。
- /cars/insight.html：187表示、4クリック、CTR2.1%、9.4位。タイトル維持、2018年ZE4公式価格・2020年荷室・2026年RM7公式航続と充電条件、仮定明示した年間燃料/電気代比較・中古購入確認、4既存記事へのリンクを追加。公式急速充電条件「50kW以上」に精密化。発売予定数と現在在庫を混同しない。
- 出典（各ページ references に設定）：https://global.honda/jp/news/2022/4220526-stepwgn.html 、 https://www.honda.co.jp/auto-archive/stepwgn/normal/2022/webcatalog/interior/wakuwakugate/ 、 https://www.honda.co.jp/auto-archive/stepwgn/normal/2025/common/pdf/stepwgn_spec_list.pdf 、 https://global.honda/jp/news/2018/4181213-insight.html 、 https://global.honda/jp/news/2020/4200529-insight.html 、 https://global.honda/jp/news/2026/4260416-insight.html 。
- 構文検査、独立5/5合格、既存64枠版公開sitemapで9リンク先照合済み。全体QA未実施。公開後28日を上記基準期間と比較し、効果観測前に再編集しない。母数少数のため改善効果は未判定。

Actions前回実測7.61/12ドル相当、残4.39、追加請求0、暫定追加開発予算1.98。最新再取得なし。12/23・24・31の旧設定維持、本番・定期タスク変更なし。
