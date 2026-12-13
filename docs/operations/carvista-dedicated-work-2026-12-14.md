# CarVista 専属 Work 引き継ぎ（2026-12-14 JST）

## 状態の境界

- 旧 Work の書込みは継続中。開発本線 `codex/phase-n-cont-integrated-20261204` の確認済み開始 SHA は `a75c163c737f68c6825f61f1561bf35bbc4e28f3`。候補 1,039 URL、公式比較仕様 3,156 件。新しい隔離 PR の増分は統合まで本線に計上しない。
- 本番 `https://carvista.jp/sitemap.xml` は 2026-12-14 朝の実 HTTP で 200、461 URL、重複 0。第3弾661 URLは未公開。公開済みの最終 Worker は保護ジョブが期待する `b11d79b3-ac18-466e-85e6-d66fcc258fa4` だが、認証付きの現行 Worker 版照合は保護ジョブ内で実行する。
- 本番公開を行う唯一の待機ジョブは [49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678)、固定 main SHA `e4138f0ee19963ea64b2f2e8fec404fdb2f0950f`、保護環境 `carvista-production` で OWNER review 待ち。旧ジョブ 49132327293 は取消済み。OWNER の承認を迂回しない。

## 第3弾の未解決障害

- 過去失敗 run [47932054059](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059) は、固定内容 `93b7bf20dbf4048979774110070f5df0f81db896` と選定 `4bffe3a54c59919d4543da112962942e5e7190b3` から661 URLを包装。配信後の本番全件検査で、追加200件中の5記事が404。直前の461 URL Workerへ自動切り戻し、復旧検査成功。
- 5件のパスは `/legacy-bl-2006-20i-vs-20r-at-running-cost.html`、`/legacy-bl-2006-20gt-vs-specb-5at.html`、`/legacy-bl-2005-20gt-vs-specb-at-tire.html`、`/alphard-20-2008-350x-vs-350s-ff-eight.html`、`/alphard-20-2008-350g-vs-l-ff-seven-roof.html`。固定選定と生成HTMLには全件存在。現行461では未公開のため各404は想定内。
- 失敗時のエッジヘッダー、応答本文 hash、配信 POP、個別 asset manifest は保存されず、根本原因は**未確定**。新ジョブの公開内容と選定は旧ジョブと同一。新たに隔離 Worker の全661 URL検査、再発時の20秒以内のエッジ診断、120秒制限の自動切り戻し、成功5分後の全件読み取り監査を備えるが、再発を否定できない。
- 新ジョブ承認前に現在の461 URLと active Workerを再確認し、失敗時はエッジ診断を保存して461へ復旧する。661の成功が確認されるまで第4弾は起動しない。

## 隔離開発と統合条件

| 領域 | PR | 本線への扱い |
|---|---|---|
| 2026年プリウスUの公式グレード仕様2件 | [#681](https://github.com/Nandemo-lab/car-evolution/pull/681) | 全CI、重複監査、メーカー一次資料の確認後に統合 |
| 661→856→1,000 URLの読み取り専用公開リスト監査 | [#682](https://github.com/Nandemo-lab/car-evolution/pull/682) | 固定リストの回帰・全CI成功後に統合 |
| 既存の車種比較3記事の購入判断改善 | [#683](https://github.com/Nandemo-lab/car-evolution/pull/683) | 生成元・HTML一致と全CI成功後に統合 |
| 承認済み購入／売却導線に一致する見出し | [#684](https://github.com/Nandemo-lab/car-evolution/pull/684) | 既存6枠と広告一括停止の保全・全CI成功後に統合 |

隔離PRは旧Workの書込みと競合させない。各PRの最新headとベースとの差分を再取得し、GitHub ActionsのContent／Stage／Mobile／TOPを確認する。Vercelの build-rate-limit は追加課金せず、コード由来の失敗と分離して記録する。積立タイムマシンと監督録はこのWorkでは変更しない。

## 計測と案件

- 既存ログイン済み管理画面で保存された [12/14実測](phase-p-measured-traffic-2026-12-14.md) はGSCの12/5–12/11で201クリック／7,532表示／CTR2.7%／平均9.2位、11/14–12/11で430クリック／約15,800表示／CTR2.7%／平均8.6位。GA4直近28日1,512 PV／923アクティブユーザー。これらは今回再取得した値ではない。
- GSC Wizardはsubscription_requiredのため使わず、追加課金しない。AdSenseは保存済み画面でCarVista「要確認／有用性の低いコンテンツ」。A8クリック・発生・確定、広告収益、維持費、純利益は今ターン未取得。成果を推定で埋めない。
- A8の2026-12-13公式通知でソコカラの申込は期間経過により解除。IDOM在庫問い合わせの報酬変更通知は成果発生を意味しない。新規提携・再申込・広告有効化はOWNER判断まで行わない。

## 次の判断

1. OWNERが新しい第3弾ジョブの固定SHAと上記残存リスクを確認し、進める場合のみ `Review deployments` → `carvista-production` → `Approve and deploy`。
2. 承認後は661本番全件のHTTP・canonical・画像・広告とactive Worker版、5分後の再監査、失敗時の自動切り戻しを確認。根本原因が得られればエッジ証拠と固定アセットを照合して記録。
3. 第3弾成功後のみ第4弾856の固定候補を再照合。第4弾成功後のみ第5弾1,000を起動。第6弾1,150は現候補数を超えるため未準備。
