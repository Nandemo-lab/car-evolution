# 2026-12-20 operation helper integration — isolated from current protected release

Main 756488c9a9d2ae3c798a086a04dd1527be975b45; source 07a0acdce3508a2f6eb53d25f9e95bda93b520eb. Nine previously absent standalone source/CLI/test files copied using exact candidate Git blob SHAs. Dependency-isolated local suite 31/31 passed; no authentications, network KPI retrieval, workflow edits, schedule changes, or CI. Use only after reviewing and normal merging following completion of protected #50563184372. The current main must stay pinned while that run awaits OWNER approval/deploy.

Do not copy .github/workflows/trend-radar.yml or scripts/trend-radar.mjs: both differ on main and candidate, current schedules and production operations stay intact. Before future merge, confirm no concurrent main changes and recheck the actual 12/23 (research), 12/24 (editorial), 12/31 (operations) run evidence. The audit is a read-only validator, not proof of a successful scheduled run. Auth for A8/GSC API remains paused; GA4 official API live authentication remains unverified. The new helper is not scheduled automatically.

Monthly monetization KPI CLI and dependent source/attribution remain safely on candidate 07a0acd: the main affiliate.js lacks isProgramStopped required by candidate carnext-attribution.js. A dependency-isolated test demonstrated that the complete candidate module set cannot be dropped into older operations main without reconciling the shared public module. Do not silently copy/overwrite the shared public affiliate.js, change ad membership or count as part of a helper-only branch; reconcile with the deployed site source later. No code or operational setting outside the nine added helper files was changed. No production changes.

Exact selected source blobs:
- src/actions-budget-guard.js d2954975e4a822df1eb94b33edd2f9e619bddd36
- src/free-google-kpi.js 92b58e66b2db717f420289521eda28603ac8ede0
- scripts/actions-budget-check.mjs 9d78645f922bdb52ff172d4fa103fe52d889d021
- scripts/free-google-kpi.mjs e73bf84e7610a71fb90182d1006c5472d4072aad
- scripts/trend-radar-scheduled-evidence.mjs a38d7c90ec1611b145884b45495a649b352ad290
- tests/actions-budget-guard.test.js 213d705263038b3459ad2842c13a0b704cec2af3
- tests/actions-budget-check-cli.test.js ee4b8bb0efa45ae6418daa0efdaa7dd6cf30e6f4
- tests/free-google-kpi.test.js d84f1b15c423f0f4e9cc49d88e91e5a43100b40a
- tests/trend-radar-scheduled-evidence.test.js f1d1c4f0296b28a8d334cd0e5c4d5babea3c8280
