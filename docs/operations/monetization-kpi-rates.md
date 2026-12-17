# CarVista 収益KPI集計 — 同一計測元の比率（2026-12-17）
  
既存の `scripts/monthly-monetization-kpi.mjs` を使用する。ネットワークや広告クリックは発生しない。集計データは CarVista の同一期間・同一サイト範囲だけを採用し、個人情報、広告URL、クリック明細を入力しない。既存の定期タスクは変更しない。

## 追加する任意入力
- GA4: `ga4Users`（対象期間のユーザー数）、既存の `pageViews` と広告イベント集計。
- GSC: `gscImpressions`（表示回数）、`gscAveragePosition`（平均掲載順位）、既存の `gscClicks`。
- A8: 各既存 `a8Programs` 行に `a8Impressions`（A8の表示回数を公式レポートから取得）。全案件集計でない場合は `a8ExportComplete` を false または省略する。

未取得値は null（または省略）。実測された 0 以外を 0 で埋めない。A8確認報酬・発生報酬と費用の既存入力ルールも維持する。

## 出力
- `gscCtr`: GSCクリック ÷ GSC表示回数。
- `a8ReportedCtr`: A8クリック ÷ A8の報告表示回数（実際の閲覧機会、GA4のPV、ユニークユーザーCTRとは別物）。
- `ga4AffiliateEventsPerPageView`: GA4広告クリックイベント ÷ GA4 PV。複数イベントを含み、広告露出CTRではない。
- `a8PeriodConfirmedYenPerClick`: 同一期間の確定報酬 ÷ A8クリック数（成約確認タイミングが異なるのでクリックコホートの収益ではない）。
- 比率は小数（0.03=3%）。分母0、未取得値、未完全集計は null。クリックが報告表示数を上回った場合はCTRを null、原数を維持し `qualityWarnings` で通知する。
- 月次差分および既存12/17広告更新前後の等長期間比較に追加指標を含める。GSC・GA4・A8の集計確定日が対象期間末に届いていないとき、該当指標は null とする。

## 実行
```sh
node scripts/monthly-monetization-kpi.mjs aggregate-month.json previous-month.json
node scripts/monthly-monetization-kpi.mjs --release-window aggregate-windows.json
node --test tests/monetization-kpi.test.js
```

12/17当日時点のA8集計、28日GA4集計、7日GSC集計は異なる期間なので、この比率計算のために混合しない。12/31既存再確認時に等長期間の確定状況・同一対象件数を確認してから集計する。未確認の広告収益または成約を推測しない。
