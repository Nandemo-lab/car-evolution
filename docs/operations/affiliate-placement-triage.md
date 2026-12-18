# CarVista 広告枠別の次の調査順序（次期運用候補）

広告枠数ではなく、既存枠が購入判断の役に立つかを確認する。GA4のページ×端末別PVと、案件×ページ×枠×端末のクリック・視認イベントを**同一の確定済み日付範囲**で突き合わせる。広告通信や自己クリックは一切行わない。

## 収集条件

1. 保護付き公開の成功実績、実際に配信した固定候補SHA、実配信日を確認。配信後検査成功時の掲載台帳から対象枠を取得する。
2. デプロイ当日を除き、対象期間を通して同じ広告配置、各案件の有効期限、GA4計測定義、キャッシュ境界が維持されていることを確認する。変更または期限切れがあった日は期間から除く。実際に確認できた最終日を `stableThrough` とする。
3. GA4ページ×端末のpage_view集計を `traffic` に取り込む。対象の掲載ページのみ、パス単位（URLクエリなし）で取得。GA4同一プロパティ・ホスト・期間からmanaged/legacyの広告視認・クリックイベントを正確な枠・案件の組合せで正規化して `visibility` に取り込む。decision_contextの内訳を同じ4次元内でのみ合計し、合計行と明細を重ねない。
4. GA4のディメンション未登録、行省略/しきい値、未確定日、期間不一致があれば未取得・未確認を残す。明示できるゼロだけ0とする。全行取得と確認できなければ `complete:false`。欠落行は完成フラグがあっても0としない。
5. A8は案件別の同一期間「報告表示、クリック、発生、確定」を従来の月次処理で別集計。ページPV、視認イベント、広告クリック、発生・確定を混ぜて成約率を推定しない。GSCは検索語句×ページ単位の需要証拠として別途確認する。

## 実行

```sh
node scripts/monthly-monetization-kpi.mjs --placement-triage placement-window.json
node --test tests/affiliate-placement-triage.test.js
```

入力のトップレベル：`site` ("carvista.jp")、`start`、`end`、`release`、`traffic`、`visibility`、任意の `reviewThresholds`。
- release: sourceSha（実配信の40桁候補SHA）、runId（成功した保護ワークフローIDの文字列）、liveDay、stableThrough、placements（partner/pagePath/slotの一覧）。
- traffic / visibility: start, end, timezone（Asia/Tokyo）, asOfDate, settledThrough, definitionId（認証情報を含まない実際の計測定義の内部キー）, complete, rows。traffic行はpagePath/device/pageViews、visibility行はpartner/pagePath/slot/device/dwellEvents/clickEvents。いずれの数値も未取得はnull。取得自体ができなければsourceをnullとする。
- reviewThresholds: minPageViews と minDwellEvents（既定各20）。この判定は少量データの確認順序を決める編集上の仮定であり、統計的有意性や実際のKPI目標ではない。
- このオフライン処理はGitHub、GA4、A8に接続せず、外部実績や台帳の真正性を自動認証しない。入力作成時の実証照合は必須。

## 結果から次に調べること

| 結果 | 次に確認すること |
|---|---|
| page-traffic-unverified / measurement-unverified | 登録ディメンション、日付・ホスト・イベント範囲、取得制限、欠落行を確認。露出不足と判断しない |
| reconcile-event-and-page-scope | PVとイベントのページ/端末/範囲を再照合 |
| zero-observed-page-views / small-page-traffic-sample | 関連性のある既存記事からの内部リンク、GSCの購入意図・実流入を確認。枠追加はしない |
| review-placement-or-measurement / small-dwell-sample-review-placement | モバイル3幅、広告の位置、PR表記、実際の計測境界を隔離ブラウザで確認 |
| review-intent-copy-and-placement | 検索語句、記事の意思決定段階、説明文の明快さをレビュー。クリックの欠如だけでユーザー需要不足と断定しない |
| click-before-dwell-possible / click-observed | クリック計測と視認イベントの違いを維持し、別のA8正規集計で発生/確定を観測 |

PVを多く持つ行から調査する。PVは同じページの複数枠に対応するため枠行のPVを合算しない。視認イベント/PVやクリックイベント/視認イベントは率（イベント頻度）であり、ユニーク閲覧率・A8 CTRではない。値が1を超える可能性がある。

## 広告と購入意図の対応（新規申請・掲載許可ではない）

- 売却・車検前の買替判断：カーネクスト等の明示された売却判断に限る。
- 中古車の年式・グレード・価格・状態比較：ガリバー等の購入確認に限る。
- 保険料・維持費・納車資金：インズウェブの保険見積り対象と整合する場合のみ、承認範囲を維持。
- 新車、カーリース、タイヤ、用品、車検、整備：既存承認・適合する意図・有効素材の確認がない限り掲載不可。単なる寸法、歴代画像、駐車場適合では販売広告を機械的に追加しない。

既存の12/24編集・12/31レビューを活用し、新しい定期実行は追加しない。計測データがまだ確定していなければ不明のまま次の確定窓で確認する。リンク構造・承認状態は正規資料と管理画面で照合し、実広告クリックやアフィリエイト成果発生を品質テストに使わない。

## サイト全体のPVと広告掲載ページへの流入を分離する

任意の `siteTraffic` に同一ホスト・同一日付・同じGA4 page_view定義のサイト全体PVを端末別（device/pageViews）で入力する。trafficと同一のdefinitionIdを付けるのは実際の計測定義が同一の場合だけ。全体PVと掲載ページPVで同じ端末区分を利用し、欠落行はnull、確認済みゼロだけ0とする。

結果のcoverageは広告掲載ページ×端末を重複排除し、全体/端末/案件単位で期待行数・観測行数・観測小計・全行確定合計を別々に示す。案件をまたぐページPVは重複し得るため案件別PVを足し合わせない。掲載ページPV割合は同一定義・同一期間・完全なPV行・整合する分母がある場合だけ出力。A8の素材表示とは無関係。siteTraffic未入力や不整合では割合を出さず、実測取得まではサイトPV不足と掲載ページ流入不足を切り分けられないと扱う。
