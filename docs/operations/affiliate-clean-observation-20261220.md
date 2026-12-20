# Ad measurement guard observation (independent next development; not published)

Use the existing monthly KPI command, not an additional schedule:
`node scripts/monthly-monetization-kpi.mjs --clean-observation docs/operations/affiliate-clean-observation-input-20261220.json`

This is an operations-only mitigation cohort. The production SHA remains last evidenced c8c691e, 1,018 URLs/64 slots. QA run 50637314626 tests fixed candidate 7f541b8 but does not prove all operational executions were clean, nor that a new site version was deployed. Start observing 12/21 JST, never include 12/20 partial day. Actual verified complete daily rows are **not yet available**.

| Window | Before (raw historical, scope may differ) | After | Earliest after close* |
|---|---|---|---|
| 7 days | 12/13–12/19 | 12/21–12/27 | 12/28 |
| 28 days | 11/22–12/19 | 12/21–2027/1/17 | 2027/1/18 |

*Provider settlement dates may be later. A different site deployment or slot scope invalidates an uninterrupted same-scope observation; use existing `--release-window` with actual successful release/run/SHA and measured settled data to examine that separate cohort. Do not silently mix days or force the entire 7/28-day period to the new scope.

Populate one row per full JST day only from legitimate authenticated aggregate exports:
- day, actual production SHA, exact scopeId; guard.state = verified-zero/unsafe-or-contaminated/unknown with a nonsecret evidenceId from independently reviewed execution logs (null for unknown). A single isolated QA cannot mark future daily rows verified.
- ga4: null if unavailable, otherwise definitionId, settledThrough, complete, programs rows: partner, adPageViews (exact authorized paths, mutually exclusive per program), dwellEvents (legacy+managed if definitions aligned), clickEvents. Values null when unknown.
- a8: null if unavailable, otherwise definitionId, settledThrough, complete, and matching programs: partner, reportedImpressions, reportedClicks, generatedYen, confirmedYen. Use provider report scope/timezone/settlement, not ad requests. Program inventory covers the three existing active partners; previously stopped partner settlements, if present, require a separate revenue ledger and cannot be inserted into this fixed exposure cohort. Rakuten is inactive and not included.
- No visitor IDs, URL parameters, raw click data, test ad requests, or invented settlement. Do not assume an omitted row is a zero. Compare only matching definitions and scope; pre-mitigation reported impressions are not human view counts. Post ratio is only a discrepancy diagnostic. Even an eligible 7/28-day window does not automatically establish normalization. No claim of causal conversion or income.

Current template contains no post days. CLI actual run gives both windows post-window-not-complete, per-program totals null and normalizationDetermined=false. Fourteen offline unit tests passed (synthetic fixtures only for scenarios, not actual revenue). Existing full-month, release-window, profit and placement CLI modes are unchanged; new mode does not fetch data or start a periodic task. 12/31 existing advertising reconfirmation and monthly KPI can populate this input if the data is available; no new schedule.

Historical observations (different period): 28-day PV 1,897, GSC 611 clicks, A8 3 clicks and 0 JPY generated/confirmed; 12/1–20 GA4 total 1,541 PV, ad paths 380 PV, unlocked top 14 paths 354 PV, A8 reported 15,155 impressions (not human view count). Those values are preserved in the previous associated evidence documents, not inserted into daily rows.
