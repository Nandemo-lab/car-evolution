# CarVista 専属 Work 引き継ぎ（2026-12-14 JST）

## 状態の境界

- 開始時に旧 Work の PR #680 が更新中だったため、開発本線への直接書込みを避けて隔離PRを使った。開発本線 `codex/phase-n-cont-integrated-20261204` の確認済み開始 SHA は `a75c163c737f68c6825f61f1561bf35bbc4e28f3`、候補 1,039 URL、公式比較仕様 3,156 件。以下の統合済み差分はこの起点から集計する。
- 本番 `https://carvista.jp/sitemap.xml` は 2026-12-14 朝の実 HTTP で200、461 URL、重複0。掲載461件を個別GETし、461/461が200・self canonical一致。第3弾661 URLは未公開。公開済みの最終 Worker は保護ジョブが期待する `b11d79b3-ac18-466e-85e6-d66fcc258fa4` だが、認証付きの現行 Worker 版照合は保護ジョブ内で実行する。
- 本番公開を行う唯一の待機ジョブは [49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678)、固定 main SHA `e4138f0ee19963ea64b2f2e8fec404fdb2f0950f`、保護環境 `carvista-production` で OWNER review 待ち。旧ジョブ 49132327293 は取消済み。OWNER の承認を迂回しない。

## 第3弾の未解決障害

- 過去失敗 run [47932054059](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059) は、固定内容 `93b7bf20dbf4048979774110070f5df0f81db896` と選定 `4bffe3a54c59919d4543da112962942e5e7190b3` から661 URLを包装。配信後の本番全件検査で、追加200件中の5記事が404。直前の461 URL Workerへ自動切り戻し、復旧検査成功。
- 5件のパスは `/legacy-bl-2006-20i-vs-20r-at-running-cost.html`、`/legacy-bl-2006-20gt-vs-specb-5at.html`、`/legacy-bl-2005-20gt-vs-specb-at-tire.html`、`/alphard-20-2008-350x-vs-350s-ff-eight.html`、`/alphard-20-2008-350g-vs-l-ff-seven-roof.html`。固定選定と生成HTMLには全件存在。現行461では未公開のため各404は想定内。
- 失敗時のエッジヘッダー、応答本文 hash、配信 POP、個別 asset manifest は保存されず、根本原因は**未確定**。新ジョブの公開内容と選定は旧ジョブと同一。新たに隔離 Worker の全661 URL検査、再発時の20秒以内のエッジ診断、120秒制限の自動切り戻し、成功5分後の全件読み取り監査を備えるが、再発を否定できない。
- 新ジョブ承認前に現在の461 URLと active Workerを再確認し、失敗時はエッジ診断を保存して461へ復旧する。661の成功が確認されるまで第4弾は起動しない。

## 開発・運用の保存

| 領域 | PR | 確認した状態 |
|---|---|---|
| 2026年プリウスUの公式グレード仕様2件 | [#681](https://github.com/Nandemo-lab/car-evolution/pull/681) | GitHub CI 4/4成功、開発本線へ統合 |
| 661→856→1,000 URLの読み取り専用公開リスト監査 | [#682](https://github.com/Nandemo-lab/car-evolution/pull/682) | CI 4/4成功、開発本線へ統合 |
| 既存の車種比較3記事の購入判断改善 | [#683](https://github.com/Nandemo-lab/car-evolution/pull/683) | CI 4/4成功、開発本線へ統合 |
| 承認済み購入／売却導線に一致する見出し | [#684](https://github.com/Nandemo-lab/car-evolution/pull/684) | CI 4/4成功、6枠と一括停止を保全して開発本線へ統合 |
| ノア70系の公式2010年改良説明 | [#686](https://github.com/Nandemo-lab/car-evolution/pull/686) | CI 4/4成功、開発本線へ統合 |
| ヤリス2026年3月HYBRID XのFF／E-Four2仕様 | [#687](https://github.com/Nandemo-lab/car-evolution/pull/687) | CI 4/4成功、開発本線へ統合 |
| N-BOX歴代ページの年式別安全装備説明 | [#689](https://github.com/Nandemo-lab/car-evolution/pull/689) | CI 4/4成功、開発本線へ統合 |
| 第4・第5弾の404即失敗と検査・復旧の時間制限 | [#688](https://github.com/Nandemo-lab/car-evolution/pull/688) | 診断回帰・Mobile成功、main `8e9eabbf9270941127382bb8b26931ac965cf537`へ統合。本番配信なし |
| アクア2026年7月G/Xの4仕様 | [#690](https://github.com/Nandemo-lab/car-evolution/pull/690) | CI 4/4成功、別年式・グレードの重複確認後に開発本線へ統合 |
| 運用文書だけのPRで不要なブラウザ検査を省く | [#691](https://github.com/Nandemo-lab/car-evolution/pull/691) | CI 4/4成功、開発本線へ統合。Content integrityは常時実行 |
| ソリオ2020年のガソリン／HEV型式境界 | [#692](https://github.com/Nandemo-lab/car-evolution/pull/692) | CI 4/4成功、開発本線へ統合 |
| 2026年N-BOX標準車2既存行の重量・WLTC | [#694](https://github.com/Nandemo-lab/car-evolution/pull/694) | Honda表照合、CI 4/4成功、開発本線へ統合。件数純増0 |
| JF3対JF5の中古安全装備の設定条件 | [#696](https://github.com/Nandemo-lab/car-evolution/pull/696) | Honda公式資料、CI 4/4成功、開発本線へ統合 |
| 第5弾成功後の1,000 URL同数更新packager | [#695](https://github.com/Nandemo-lab/car-evolution/pull/695) | CI 4/4成功、開発本線へ統合。配信workflow未実装 |
| 同一PRの旧候補CI取消（保護配信は除外） | [#693](https://github.com/Nandemo-lab/car-evolution/pull/693) | CI 4/4成功、開発本線へ統合。#516の次head時に旧Mobile/TOPのcancelを実測、保護公開はwaiting維持 |
| 既存売却導線2ページのイベント計測補完 | [#697](https://github.com/Nandemo-lab/car-evolution/pull/697) | CI 4/4成功、A8 6枠の隔離ブラウザ試験、開発本線へ統合。GA4実受信は未取得 |
| JF1対JF3の中古判断と安全装備条件 | [#699](https://github.com/Nandemo-lab/car-evolution/pull/699) | Honda 2017資料、CI 4/4成功、開発本線へ統合 |
| 第3弾失敗時の全失敗URLの診断証拠 | [#698](https://github.com/Nandemo-lab/car-evolution/pull/698) | Mobile・隔離Worker CI成功、main `efcbec6bd3d5f7bcb5153946276608b245e9d39d`へ統合。待機runには非適用 |

2026-12-14 08:15 JST 時点の開発本線の確認済み最新統合SHAは `b4c2e157a841fa2fc4340aaeb465cdaef19b1c6c`。候補1,039 URL、公式比較仕様3,164件（開始から純増8件）、新規記事0、既存比較3記事・ノア・N-BOXなどを改善。各差分のGitHub CIは成功。統合後headの全CIは別途進行・待機中で、成功前にその結果を成功と記録しない。Vercelの `build-rate-limit` は無料枠の配信回数制限であり、GitHub Actionsのコード検査と分ける。有料化しない。

第3弾固定源は995候補、第4弾源は999候補、第5弾源は1,036候補。最新devの売却専用見出し、RAV4比較の新title、スペーシア型式・年式の新titleは固定第3〜5弾に含まれない。第5弾成功後に本番1,000 URLを保全する同数のsource refreshを別SHA・別CI・OWNER承認・直前Workerへの切り戻しで準備する。1,000件同数packagerは#695で隔離検査済み。ただし実本番1,000件の成功run・Worker版・将来の凍結ソースが未存在のため、保護配信workflowは未実装。第3弾の固定ジョブは変更しない。

未統合：[#700](https://github.com/Nandemo-lab/car-evolution/pull/700)は2026年5月ヴォクシーHV FF 3仕様（+3候補、修復済みhead `0db89566` のCI未完了）。[#701](https://github.com/Nandemo-lab/car-evolution/pull/701)はN-BOX安全装備専用ページの発売時設定条件（CI未完了）。いずれも検査完了前に統合しない。#700初回headは大容量ファイル取得の切り詰め出力が紛れたため破棄し、元blobを完全取得して登録2行だけの差分に修復した。#698のmain診断改善は固定SHAの現待機runに遡及しない。

旧WorkのPR #680と競合がないか、次回も最新head・変更ファイル・CIを再取得する。積立タイムマシンと監督録はこのWorkでは変更しない。

## 計測と案件

- 既存ログイン済み管理画面で保存された [12/14実測](phase-p-measured-traffic-2026-12-14.md) はGSCの12/5–12/11で201クリック／7,532表示／CTR2.7%／平均9.2位、11/14–12/11で430クリック／約15,800表示／CTR2.7%／平均8.6位。GA4直近28日1,512 PV／923アクティブユーザー。これらは今回再取得した値ではない。
- GSC Wizardはsubscription_requiredのため使わず、追加課金しない。GSCブラウザでの最新再取得は別サイトの非公開データへのアクセス懸念で自動審査が拒否したため行わない。GA4画面はサインアウト中で広告クリックイベント受信数は未取得。AdSenseは保存済み画面でCarVista「要確認／有用性の低いコンテンツ」。A8クリック・発生・確定、広告収益、維持費、純利益は今ターン未取得。成果を推定で埋めない。
- 2026-12-14の本番461ページの内部`.html`リンクとページ内`#fragment`を全数照合し、公開対象外・実HTTP404・欠落アンカー各0件。title/description重複とcanonical/OG/JSON-LD不一致も0件。検索順位の最新再取得は未完了のため新しい実測SEO効果は主張しない。
- GSCの保存済み12/7時点の「404が13件」はURL一覧が手元にない。今回の本番461件の全数HTTP/canonical正常と区別する。RAV4/Spaciaの本番titleは旧版、最新dev版は未公開のため検索流入への効果は未検証。
- A8の2026-12-13公式通知でソコカラの申込は期間経過により解除。IDOM在庫問い合わせの報酬変更通知は成果発生を意味しない。新規提携・再申込・広告有効化はOWNER判断まで行わない。

## 次の判断

1. OWNERが新しい第3弾ジョブの固定SHAと上記残存リスクを確認し、進める場合のみ `Review deployments` → `carvista-production` → `Approve and deploy`。
2. 承認後は661本番全件のHTTP・canonical・画像・広告とactive Worker版、5分後の再監査、失敗時の自動切り戻しを確認。根本原因が得られればエッジ証拠と固定アセットを照合して記録。
3. 第3弾成功後のみ第4弾856の固定候補を再照合。第4弾成功後のみ第5弾1,000を起動。第6弾1,150は現候補数を超えるため未準備。
