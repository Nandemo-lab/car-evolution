# CarVista 月間純利益目標の必要流入試算（仮定・非実績）
既存月次KPIは実測専用のまま保ち、試算を別モードで実行する。クリック・成約は発生させない。
`node scripts/monthly-monetization-kpi.mjs --profit-scenarios scenario.json`

入力例（報酬条件は2026-12-17確認、維持費と率は仮定、掲載条件と報酬有効期限を再確認してから利用）：
```json
{
  "site": "carvista.jp",
  "targetNetYen": 30000,
  "operatingCostYen": null,
  "scenarios": [
    {"id":"carnext-example","partner":"carnext","rewardYen":3300,"rewardAsOf":"2026-12-17","clicksPerPageViewBp":200,"confirmedPerClickBp":500},
    {"id":"gulliver-campaign-example","partner":"gulliver","rewardYen":2200,"rewardAsOf":"2026-12-17","clicksPerPageViewBp":200,"confirmedPerClickBp":500}
  ]
}
```
- 100 bp = 1%。A8表示数とGA4 PVは異なる定義のため、CTRをそのままクリック/PVに代入しない。
- 維持費が未取得の場合は `null`。無料枠利用だけで純利益の実績を断定しない。
- 仮に維持費0円・クリック/PV 2%・確定件数/クリック5%なら、カーネクスト10件・200クリック・10,000 PV、ガリバー14件・280クリック・14,000 PVを計画値として出す。成約確定までの時差等は考慮しない。同時達成を意味しない。
- ガリバーの2,200円は2027-03-31までのキャンペーン条件。以後の報酬は必ず再確認。
- 個人・クリック単位の追跡・秘密情報は入力しない。隔週の既存タスクと月次KPI運用に利用できるが定期設定は追加しない。
