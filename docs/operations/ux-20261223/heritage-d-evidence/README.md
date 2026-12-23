# CarVista — OWNER選択 Heritage D（2026-12-23 JST）

## 状態
- OWNERが選択したD案を、最新Roadbook性能改善ソースから独立実装。固定ソース `d1738eabb3dfd019a8667489d6c5fab5557ef4d7`、親系統 `2f4431288c77f472440b6b0a03477a387cf66499`。取得ソース3593 blob一致、変更4 blob GitHub/local一致。
- **本番公開なし。技術的隔離候補完成／正式承認admission HOLD。** 本番、main、旧固定候補、広告契約、DNS、インデックスを操作しない。追加料金0、CI起動0。
- デザイン対象は公開1018中、変更可能991（guide790、cost92、comparison57、calculator26、vehicle20、reference4、directory1、hub1）。SEO観測ロック27はHTML・依存共有資産をバイト単位で保持。27のD確認用CSS-onlyプレビューは別ディレクトリ、公開候補には含まない。保留25はraw HTML一致、公開パッケージに存在しない。
- テキスト・画像・既存SEO/head/構造化データ・リンク・広告マーカー・機能DOMを一切変更しない。991ページでスタイル除去後のHTMLが完全一致（ホームは生成CSS/JSファイル名だけ正規化、JS中身はバイト一致）。他共有資産はバイト一致。元のテキストや検索処理・データ・広告・SEO・画像・フォントのソースに変更なし。
- D案のネイビー/ライム、写真と世代年表、トップの検索パネル・時系列、各種ページ共通の章タイトルと機能ボタン。比較の左右は青/黄を残し、図表の意味やアフィリエイト配置を変えない。CSSのみで外部画像、Webフォント追加、JS追加なし。

## 検査
- [raw静的比較](static-raw-final.json) / [stage静的比較](static-staged-final.json): 1018公開、991スタイルのみ、27 lock一致、エラー0。
- [品質ゲート](quality-gate-summary.json): 最終Viteビルド成功、既存全1610テスト合格、既存の内容・SEO・広告・データ・画像・容量監査合格。
- [HTTP検査](http-gate.json): ローカル実HTTP 1018正常＋25 404＝1043/1043。過去検証済みサイトマップとSHA-256完全一致。現在のlive sitemapの新規GET照合ではない。
- [Chromium全ページ検査](mobile-1018.json) / [全ページ台帳](mobile-ledger.csv.gz): 390px、1018/1018、横はみ出し/必須見出し/自canonical/noindex/保留リンク/広告可視性エラー0。64広告リンク可視、外部通信許可0、クリック0。
- [実操作](interactions.json): 375/390/430/1440px各7シナリオ（メニュー、車名検索とキーボード、車両世代、年式境界、メーカー絞り込み、比較結果、駐車場初期選択肢61）28/28。
- [SEOロック確認用](locked-preview.json): 27ページCSS-only変更、全27の公開候補HTML不変。正式公開時は観測ロックを解除しない。[隔離ロックプレビューのChromium検査](locked-preview-browser.json) 27/27 scope確認・表示合格。
- [スマホトップ](home-mobile.jpg) / [PCトップ](home-desktop.jpg) / [車種](vehicle-mobile.jpg) / [比較](compare-mobile.jpg) / [駐車場](parking-mobile.jpg)。実行された隔離候補のブラウザ画像で、公開サイトではない。

## 表示速度
前回Roadbookの同条件パッケージを基準に、991 eligibleのHTML合計・gzip合計・inline CSSを測定：
- raw HTML: 40,889,843 → 40,880,201 bytes (-9,642)
- gzip HTML: 11,225,885 → 11,173,061 bytes (-52,824; -0.47%)
- inline design CSS: 10,308,517 → 10,298,875 bytes (-9,642)
- 新規ネットワーク要求なし。既存ホームのCSSだけ差し替え、共通JS全バイト一致、フォント893/車両画像20の先読み施策保持。駐車選択肢61保持。
- [代表7経路の交互反復](performance.json): 42/42、Dのトップ LCP median 364→304 ms。比較ページ344→536、VOXY824→1224など増加も観測。3改善・4増加。ホスト・ローカルルーティング条件のばらつきあり、現地通信やフィールド指標ではない。
- 全ページ並列実行はCLS合計>0.1が11ページ（うちバイト不変のSEOロック2ページ）。[異常11経路＋VOXY/比較の順次再測定](cls-retest.json) 52/52、全52 CLS合計0、VOXY中央値1286→918、比較332→328。初回LCP増加は再現しなかったが一律高速化を意味しない。実環境LCP、INP、探索意欲、回線差は未検証。並列時のCLS観察を隠さず記録し、リリース直前の実環境再確認が必要。

## 正式公開
[新候補のローカル固定payload](payload-digest.json) は1596ファイル、329792175 bytes、SHA256 `a9837dded98919f09c807c306da1de522894d923cb0072479c5caf705fe0e02f`。内部manifest除外、25保留の混入0。過去の公開sitemap hash `c8cb92d652b4018b61e7389cafb0dec648e037d19727a39affbd66e4bcd24f48`と一致。実際のGitHub Actions artifact/Worker receiptではない。
[正式公開の前提](formal-release-readiness.json) の通り、mainは読取で `b90c7a019c8d11535f6988ff46c7aee8fde6f3d4`、既存保護workflowは旧source `7f541b8`を固定したまま。旧候補の正式runを再利用しない。新候補source/stage artifact/同一run/保護・予算・有効期限・実Worker/rollbackを照合する新admissionが必要。現時点で真正な承認リンクなし、OWNER操作なし。
