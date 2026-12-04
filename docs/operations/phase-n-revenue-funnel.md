# Phase N purchase journey measurement candidate

This is a source candidate only. It does not change the approved six Carnext placements, the Gulliver disabled state, the production 261-URL stage, DNS, or any partner creative. Deploy only with a separately approved release.

## Event sequence

| Event | Action | Dimensions | Scope |
| --- | --- | --- | --- |
| `open_purchase_tool` | Open one of the five internal comparison tools from an editorial link | `page_path`, `destination`, `placement=editorial`, `placement_slot` | The tool destination is a fixed pathname; query strings and input values are dropped. |
| `open_valuation_precheck` | Open the linked cost worksheet just before an approved valuation placement | `page_path`, `destination`, `placement`, `placement_slot` | Existing six selected pages only; excluded from `open_purchase_tool` to avoid double counting. |
| `click_vehicle_valuation` | Click the real approved Carnext A8 anchor | `offer`, `partner`, `page_path`, `placement`, `placement_slot` | Existing six approved pages only. The creative and impression pixel are unchanged. |
| `click_used_car_search` | Click a future officially approved stock inquiry creative | Same dimensions | Disabled until the exact creative and a separate publication approval exist. |

An `open_purchase_tool` event reports the route and whether the link was in `guide-actions`, `comparison-cta`, or an article body. It does not represent a partner click or a conversion. Compare page and position funnels only after verifying the events in the production property following an approved release; no synthetic ad clicks or pageviews are necessary. A8 click, generated, and confirmed rewards must be reconciled from the approved partner reporting rather than inferred from GA4 events. No personal data or selected vehicle query is transmitted by this event.

## Verification at this checkpoint

- Local candidate base: source `46c3849dde0dbe1be5d07c5798c0f9fe91d70f79` for GitHub storage. Only `src/analytics.js`, `src/referral-events.js`, this note and the focused test are changed in the candidate branch.
- Focused affiliate tests: 11/11; full Cloudflare build: 917/917 tests and static audits pass.
- Affiliate audit: the original six placements present, Gulliver still disabled, unexpected placements zero.
- Built output: 989 source URLs; the approved production stage remains 261 URLs until another OWNER approval and protected deployment.
