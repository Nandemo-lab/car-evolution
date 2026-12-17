# 2026-12-17 実測検索・広告基準と追加改善

## 完全日：12/10–16 JST（広告追加前）

GA4-linked Google organic search report: 190 clicks / 6,250 impressions / 3.04% CTR / average position 9.26. Previous 220/7,370 snapshot is a different observation window; no causal comparison. GA4 11/19–12/16: 1,635 page views, 1,043 total users, 7,917 events. GA4 12/10–16: click_vehicle_valuation 1, /cars/voxy.html, desktop. Placement dimension and A8 individual attribution not observed. A8 Carnext same complete dates: 7,407 impressions, 1 click, 0 generated, 0 confirmed, both amounts ¥0; new Gulliver display/after-release data not yet settled or verified. Monthly December through 16: 14,080 impressions, 2 clicks, 0 generated, ¥0. Keep GA4 and A8 measurement definitions separate.

| Landing page | Organic clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| /cars/noah.html | 23 | 236 | 9.75% | 6.57 |
| /cars/voxy.html | 19 | 177 | 10.73% | 5.88 |
| /n-box-jf1-zenki-kouki.html | 7 | 145 | 4.83% | 7.00 |
| /cars/aqua.html | 6 | 143 | 4.20% | 13.92 |
| /cars/corolla-cross.html | 6 | 184 | 3.26% | 6.41 |
| /cars/freed.html | 5 | 96 | 5.21% | 9.64 |
| /cars/roomy.html | 4 | 126 | 3.17% | 8.66 |
| /noah-80-vs-90.html | 4 | 103 | 3.88% | 6.62 |

## Follow-up development

Aqua, Corolla Cross and Roomy: seven contextual internal links to previously published guides that address purchase cost, safety equipment, batteries, family capacity and configuration. The three hubs accounted for 453 impressions and 16 clicks in the measured complete window. Roomy engagement rate 25%, average engagement time 9 s observed; small sample, not a causal conclusion. Existing content and canonical unchanged; no extra ads on general history hubs. No unverified SKU compatibility or experience claims. All seven target paths in retained 1,010 published baseline; render/build and performance effects not yet independently measured for this follow-up. Keep the already-reviewed bb8ad3d 33-placement release fixed; batch this follow-up with next reviewed content updates, not an extra release approval.

## Measurement

Complete days 12/18–24 vs 12/10–16; exclude partial 12/17; monitor source-specific settlement as-of date. Maintain existing 12/31 08:09 JST review; no duplicate schedule. Revenue target, not achieved: ¥30,000 after verified costs. At ¥3,300 per approved Carnext conversion, 10 monthly approved conversions covers ¥30,000 before costs; Gulliver at ¥2,200 promotional approved rate, 14 conversions covers ¥30,000 before costs. Conversion rate not observed; do not present scenario as a forecast. Actual operating costs and post-release revenues unverified.

### Monthly profit sensitivity (not a forecast)

Use approved conversions after cancellations, not A8 generated conversions. With verified monthly costs C, required confirmed conversions for a single program are ceil((30000 + C)/reward). For a mixed portfolio, 3300 × approved Carnext + 2200 × approved Gulliver (promotional rate through March 31) less C must reach 30000; the later standard Gulliver rate is 2100. For example, at C=0, 5 Carnext + 7 Gulliver approved conversions = ¥31,900 before costs. Unknown monthly costs must not be entered as zero in actual KPI.

| Hypothetical approved conversions / click | Carnext clicks needed for 10 approvals | Gulliver clicks needed for 14 approvals |
|---:|---:|---:|
| 1% | 1,000 | 1,400 |
| 3% | 334 | 467 |
| 5% | 200 | 280 |

At the illustrative 3% conversion rate and a 5% ad-click rate per eligible rendered page visit, required eligible page visits would be about 6,680 for Carnext or 9,340 for Gulliver alone. These are scenarios, not measured CTR/CVR, and GA4 sitewide PV is not an eligible ad-view count. Prior observed A8 1 click/7 complete days and ¥0 confirmed show that actual revenue has not reached the target. Evaluate exposure and approved conversion rate after the 12/17 release and after the new 11 slots are genuinely live. Do not click or create transactions for tests.

### AdSense and free-plan constraints (authenticated observations)

CarVista site row: 2026-11-19 12:05 JST, needs attention, low-value content, ads.txt status unknown. Ownership methods are offered in the detail pane; the fixed isolated 1018 package passed the approved ads.txt and ownership meta audit, but dashboard recognition remains unverified. No review requested. Improve articles with substantive decision logic and manufacturer evidence, not page count; preserve 25 held routes until quality gates pass. Three accessories guides and seven links in this development cycle address distinct buyer questions. No guarantee of AdSense approval.

Cloudflare dashboard returned sign-in on 12/17. Current account request/CPU/quota figures not verified in this session; no plan, configuration or billing change. Preserve Free and the existing stage/rollback protections. Do not repeat sign-in attempts unless authorized at the appropriate time.
