# Road Atlas / 2026-12-24 — DESIGN EXPLORATION ONLY
本番C f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b / Worker ee8f97b0。main 253bc25。今回の変更は docs 配下の隔離試作のみ。releaseAllowed=false。既存URL/広告/SEO/データ/画像/本番ワークフローを変更しない。重要な広告期限対策 (12/31 08:09 JST) と独立する。
## 過去の失敗を設計判断に変換
Issue #733 R6 は全ページ技術検査を通しても5視点 78/77/81/76/80 (78.4)、R8も90未達。画像品質単独評価とは区別。既存のCSS polishingだけでは閲覧体験を変えられないので、最初の操作を車両の世代切替に変える。長い説明・無数の等価カード・装飾を追加しない。保存済み正式画像をそのまま使用。SEOロックは承認まで変更しない。
## 参考調査（2026-12-24）
以下21サイトについて取得できた公開HTMLのナビ、コンテンツ順、リンク、操作の情報設計を確認した。実ビューポート・アニメーションの網羅観察ではない。制作素材の再利用なし。
|サイト|観察と抽象化|
|---|---|
|[三菱キッズ](https://www.mitsubishi-motors.com/jp/sustainability/contribution/people/kids/)|職種別コースと体験コンテンツ → 閲覧より先に体験できる年式切替|
|[トヨタ](https://toyota.jp/)|モデルと短い特徴＋詳細 → 1台を主役に|
|[Honda](https://www.honda.co.jp/auto/)|車種別・比較・旧車の入口 → 歴代と比較を分離|
|[日産](https://www.nissan.co.jp/)|目的別導線と車種分類 → 検索ショートカット|
|[マツダ](https://www.mazda.co.jp/)|モデル/用途/価格が隣接 → 車種同定情報を画像の近くに|
|[SUBARU](https://www.subaru.jp/)|タイプ別タブと閲覧履歴 → 選択状態明示|
|[スズキ](https://www.suzuki.co.jp/car/)|用途別入り口と車種一覧 → 探し方を選べる|
|[Volvo](https://www.volvocars.com/jp/)|画像と短い特徴、比較導線 → 短い見出しと行動|
|[Rivian](https://rivian.com/)|生活場面の写真・簡潔なCTA → C案の情緒表現|
|[Porsche](https://www.porsche.com/japan/jp/)|モデル別画像＋特徴 → 画像を主情報に|
|[MINI](https://www.mini.jp/ja_JP/home.html)|モデル別のデザイン・歴史 → 時代別の物語|
|[Carwow](https://www.carwow.co.uk/)|比較・新車・中古などの目的分類 → 意図別導線|
|[Edmunds](https://www.edmunds.com/)|レビュー・見積・査定等の目的別資源 → 比較から判断へ|
|[Car and Driver](https://www.caranddriver.com/)|編集記事・調査・検索を分ける → 記事型を編集構成に|
|[MotorTrend](https://www.motortrend.com/)|車両調査とニュースを分離 → カタログと読み物の階層化|
|[Cars.com](https://www.cars.com/)|比較と購入ガイドを明示 → 比較入口を短く|
|[CarSensor](https://www.carsensor.net/)|メーカー/タイプ検索 → 目的に応じる検索|
|[Autotrader](https://www.autotrader.co.uk/)|購入/リース/売却＋選択 → フォームの明確な粒度|
|[Apple iPhone](https://www.apple.com/jp/iphone/)|モデル一覧・比較・製品別CTA → 写真と選択の階層|
|[Hyundai](https://www.hyundai.com/jp/)|モデル一覧と見積・カタログの近接 → 操作と車の関連付け|
|[BMW](https://www.bmw.co.jp/ja/index.html)|モデル検索と購入支援の別分類 → 検索・判断の分離|
追加受賞事例: [Red Dot Porsche configurator](https://www.red-dot.org/project/the-new-porsche-car-configurator-13190/) 選択内容の視覚化、[One Show Volkswagen](https://www.oneclub.org/awards/theoneshow/-award/23019/vwcom/) 購入タスクと情緒の両立。KBB/Goo-Netは取得失敗、Kiaは本文不足のため分析数に含めない。
## 比較と選定
A Road Atlas: 世代を選ぶと原本画像・年式・世代表示が変わる展示型。本命。B Model Index: 検索開始を最短化。C Film Garage: 情緒的な大写真を最優先。Bの検索が最も早いが、CarVista固有の歴代探索体験という点でAに暫定選定。AのPC検索位置990pxは改善余地。モバイルの検索位置727px、B 202px、C 1398px（390幅の実測）。Aの世代タブで先に遊べる一方、検索だけが目的の訪問者の負担は未検証。絶対点数・人間の審査を捏造しない。
## 試作・実測
Chromium 158.0.8127.0 で375/390/430/1440 px × 3案。12/12で横溢れ無し、全画像ロード、JSエラー無し。検索はVOXYのみ (該当・非該当 各12=24操作)、Aは3世代切替×4幅=12操作。外部リクエストを遮断。リンクは既存本番への案内で、遷移先検査ではない。スクリーンショットの目視でAを再設計した。既存の4画像はGit blobで完全一致。デザイン案、簡易ライブラリ、実測JSON、再現器を保存。現在の画像ロック対象43車種本番UIを置換しない。試作はDOM/SEO/広告を維持した本番実装ではない。
## 実行
リポジトリルートより docs/design-lab/road-atlas-20261224/A.html 等をローカルで開く。test.py は Python playwright、CHROMIUM_BIN 環境変数が必要。試作の画像相対パスは現行Cの原本を指す。HTML/CSSは公開ビルドに組み込まない。
## 次工程の合格条件
選定案のOWNER承認→既存home.jsの検索・年式・メーカー・43車種カタログ・SEO injectionを保持した再実装（新規データ二重管理禁止）→車種詳細/比較/記事/計算機へ視覚言語を展開→独立レビュー5視点（採点根拠＋指摘の検証、全員90目標）→正規C基点の全URL・25保留・27SEOロック・64広告・43車種85画像・高精細ロック・GA・検索・比較・計算それぞれ同一最終stageで検査、無料予算・現行本番・新契約・保護環境承認。外部サイト実画面比較、物理iOS、実利用者試験は未完。現段階は本番公開不可。
