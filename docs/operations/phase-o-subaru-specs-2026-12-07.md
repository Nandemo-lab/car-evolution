# Phase O SUBARU individual specification audit

Official source: SUBARU U-Car model year indexes and each linked `grade.php?cat_id=...` page for domestic LEGACY Touring Wagon, B4 and Outback. `scripts/extract-subaru-legacy-grades.py` fails on missing individual dimensions, type, vehicle mass, engine, seats, tire, turning radius, drive or transmission, and checks the model and release month in the heading. The four registered data modules retain a direct source URL for every row.

| Release years | Individual pages checked | Already registered catalog IDs | Nonstandard `改` type codes held | New exact rows |
| --- | ---: | ---: | ---: | ---: |
| 2003–04 | 85 | 17 | 1 | 67 |
| 2007–08 | 91 | 0 | 2 | 89 |
| 2009–12 | 110 | 9 | 0 | 101 |
| 2013–14 | 43 | 11 | 0 | 32 |
| Total | 329 | 37 | 3 | 289 |

Each row keeps its individual release month, model body, grade and transmission in the visible label. Shared measurements are not inferred from a similar model. Old 10/15 or JC08 fuel economy is deliberately omitted so it cannot enter WLTC purchase calculations. Fourth-generation comparison identity now includes the manufacturer-verified `BL9` and `BPH` type suffixes. The 3 `改` legal type-code records remain unregistered until the comparison type-code boundary can represent the full official code without truncation.

Expected full-source comparison count: 2,317 → 2,606 before any other parallel changes. No new public URL, image, advertisement or production deployment is part of these records. Recheck the latest integrated head before merging; separate development may already have added other specifications.
