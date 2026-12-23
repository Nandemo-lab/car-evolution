# CarVista 43車種画像の恒久保全・独立監査（2026-12-24 JST）

## 起点・現状

- 運用main起点 9d29f385ad6109faec23075292163a64129ed97a。
- 正規アプリ f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b、run 51444245918 の2 protected jobs success、Cloudflare管理画面 C ee8f97b0 100% Ready。
- 正式公開証跡ZIP SHA256 9d1c3c23c845fe2727008fc316da0b92e834f5bbde508c8050bb9792724c2fdd。元の43車種floor/receiptは変更しない。
- 本番環境はmain限定、必須レビュアー有効、管理者バイパス無効。運用環境の設定・token・DNS・Worker・広告・アプリ公開ソースを今回変更しない。
- 既存本番1018公開URL/25保留/64広告枠は前回正式receipt。今回の画像運用差分には公開HTMLや画像・広告の変更なし。

## 独立審査

| 領域 | 初回 | 最終 | 範囲 |
|--|--:|--:|--|
| Webデザイン | 94 | 94 | 正式本番証跡258枚全て目視。過去正式公開時の実画面、再取得実画面ではない |
| 自動検査 | 82 | 91 | 独立ローカル検査・正式PNGの異常系およびモック |
| 本番配信・復旧 | 68 | 93 | 68→89→93、閉鎖型候補・設定・旧復旧・source/payload異常系 |

デザイン評価：対応25/25、画角23/25、背景19/20、レスポンシブ20/20、鮮明度7/10。Solio等正面寄り、黒い車の暗部、鮮明さ差、メーカー年式/grade非保証。現行画像最低基準を変更しない。

自動比較：元ZIPおよび全258 PNG、cropの24x18一致を再照合。新比較器は承認済みPNG 258/258合格、局所マゼンタ破損258/258、4pxぼけ258/258、画面幅2%ぼけ258/258を拒否、2pxぼけ256/258拒否。微小ぼけ2件の残余、有限時間の遅延CSSや物理端末/全edgeキャッシュを完全には保証しない。Service Worker登録試行・登録・制御、遅延src回帰、別UAキャッシュはモック等で拒否。新規実ブラウザ実測とは区別。

安全性：旧24workflowをcredential-free拒否stub化、旧CLI12操作拒否、誤ref/祖先/dirty checkout、旧A/B/未知Worker、wrapper/configの固定digest違反、自己再hash後も別Worker名/preview/worker_dev/routes/binding/別main/asset dir/routing/path traversal/asset binding/重複JSON/余計なwrapperの12異常拒否。正規静的configを許可。既存Git履歴は保持。次期配信contract作成まで本番writerは0。管理者や旧履歴ref/外部tokenの操作をコードだけで禁じることは不可能。保護は残し、次期本番公開前に有効な認証・環境・active Worker・本番許可refを再確認する。

## 今回の実測と自動運用

- 2026-12-24 08:4x–08:5x JST、新規HTTP検査746/746（同一監視UA）、追加PC/スマホ二種通常UA 746/746、計1492/1492。各巡373: 44 HTML, 244 JS/CSS, 85画像。失敗0。広告・外部計測ブラウザ通信なし。二種UAの実測4m18s。単一runner地域・HTTP取得のみ。
- 20 Python + 11 JSテスト成功。日次既存site-healthに読取専用検査を追加。既存週次全URL監視の時間枠を極端に短縮しないようjob全体24分・既存監視11分・studio検査5分の明示上限、異常時の同一Incident、2巡完了のみ閉鎖、main限定。新規scheduleなし。候補のworkflow本番稼働は今後の既存日次実行で確認する。
- GitHub Actions画面で追加請求$0、Free、included compute $8.41/$12を確認。新規CI起動なし。公開repo標準runner前提を再確認。費用の発生は将来も監視し保証しない。

## 公開判断

運用の安全機構は独立3領域で90点以上（審査対象を限定）。本番は既存Cを維持する。今回の環境でChromiumの実体欠落により、現行候補を実ブラウザで新規全件描画できなかった。今後は現行C由来の正式ソース、信頼済みmainの検査器、全Worker package digest、実WorkerでSSR/hydration/PC/スマホ/混在cache/復旧、URL/広告/SEO/機能、同一run receiptと独立審査、OWNER承認すべてを満たしてから新規本番release contractを用意する。次期本番公開はHOLD。今回の実装自体に本番書き込みコマンドは存在しない。
