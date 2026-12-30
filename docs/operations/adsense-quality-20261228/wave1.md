# AdSense 再審査対策 第1編集候補（2026-12-28 JST）

OWNERから12/28のAdSense画面「有用性の低いコンテンツ」、再審査は2027-01-03以降、追加課金禁止、既存デザインと運用保全の指令。Googleが問題とした個別URLは未開示。公式基準は https://support.google.com/adsense/answer/81904?hl=ja と https://support.google.com/adsense/answer/7299563?hl=ja 。文字数の増加だけを品質と扱わない。

## 対象と理由

既存の公開HTMLを対象にした読み取り専用監査の最初の124 URLは全HTTP 200。5モデルページにSSR読み込み文字があったが、静的本文も存在し直ちに低品質とは判定しない。4文字TF-IDF/頻出文除外の近似比較で歴代STEP WGNの3記事は近接する（最大0.480、同一/違反ではない）。実際に本文を確認すると、2005年の公式定量値や2001年の発売時シート用途など、検索目的に直結する固有情報を十分には出していなかった。既存ページ数は増やさず、同じ見出し・表・画像・リンクで本文の具体性を改善。

- RF1/RF3: 2001/4/6発売、4つのシート用途、個体ごとの停車中の実用確認。
- RF3/RG: 2005年の既存FF比の床60mm、重心40mm、全高75mm低下・全長45mm短縮。床・敷居・荷室端と車庫適合を混同しない具体的測定。
- RG/RK: 2009年の全長+50mm（スパーダ除く）、全高+45mm、室内高1395mm（メーカーOP非装着）。格納・復帰途中・全席の3状態で荷物の扱いを確かめる。

一次出典は記事内の既存リンク https://global.honda/jp/news/2001/4010405-stepwgn.html、https://global.honda/jp/news/2005/4050526-stepwgn.html、https://global.honda/jp/news/2009/4091009-stepwgn.html を2026-12-28に読み、対象と注記を照合。個人の試乗結果は追加していない。

## 検証
- 正式C f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b から取得した実ファイルと正規renderer依存を使用。修正前3/3 --check 合格、修正後3/3再生成+3/3 --check 合格。
- node --test tests/adsense-editorial-wave1.test.js 3/3合格。
- HTML構造照合: 3記事の全img src、全a href、全script src、H1/H2見出し、全テーブル行が前後完全一致。画像・広告リンク・URL登録・CSS/デザイン設定変更なし。
- 全体ビルド、同一最終stage、実ブラウザ、Cloudflare、本番、Google審査は未実施・未承認。正式Cと別候補のMonographへの合流は検証差分として実施すること。運用main/広告期限対応/保護は触らない。
- 現地CLI GitHub接続はTLSエラー、gh未認証。正規GitHub connectorで候補保全（PR/CI起動なし）。完全なrepo/buildは未取得。レビュー・予算・本番ゲートを迂回しない。
