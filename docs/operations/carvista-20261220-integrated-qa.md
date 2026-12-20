# 2026-12-20 統合候補の実QAと公開保留
起点 7d222b0a4e284e3a2919c8a0ca7e36c2f4bbea76（本番 d1e6eb6465a6c5a66255acb163c2f3e621303bbf）。GitHub比較で本番から66コミット先行、75ファイル差分（docs 16 / scripts 7 / HTML 1 / src 30 / tests 21）、behind 0。開発本線は本番・運用mainとは別。既存1018・64枠・保留25を保全する。
## ローカル全件QA環境
GitHub正規の固定SHA画面 Code → Download ZIP から取得。ZIP comment/ルートとも完全SHA一致、3,642項目、342,563,765展開バイト。ZIP安全検査（絶対/親パス・重複・symlink拒否）後隔離展開。npm ci --ignore-scripts --no-audit --no-fund --fetch-retries=0 でロック指定13パッケージ取得成功。lock sha256 f15fe08f95e292780c7ca12007f4f683e0cb699ef9ec8c1bc0e717353060e7ea、Node v24.24.0 / npm 11.21.3。TLS無効化なし、追加CIなし。既存本番検査依存を取得できず全体QA不可という先行障害のソース/Vite部分は解消。Git clone自体の証明書エラーを直したわけではない。
Playwright 1.64.1 npmパッケージ取得成功、公式Chrome 156.0.8078.4の配布CDN取得は ECONNRESET、Cloud Browser同公式ZIPも Site Unavailable。ローカル /usr/bin/chromium はラッパーのみ、シンボリックリンク先実体なし。現時点で実ブラウザ未実施、代替手順を検討。実広告への通信は一切行わない。
## 初回全体QAの実結果と修正
npm run build:cloudflare のVite build成功（6.97s）、quality:gate 1546テスト中1542合格/4不合格。Aqua・カローラクロスの既存exact guide配列検査が追加導線を未反映、NOAH/VOXY既存最優先2リンクの間に新しい保険・2台保有費リンクが挿入されていた。前者は旧全リンクの順序/新規正規内部リンク1本を厳密に検査（削除なし）、後者は最優先2リンクを旧順に戻し新規リンクを3番目に移動、対応検査も追加。すべてテキスト導線で広告枠・素材は変更なし。選択19/19通過。候補固有全体QAを再実行し、実ブラウザと段階化境界は別途確認。現時点で公開不可。
