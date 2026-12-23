# CarVista R14 source reconciliation (isolated only / production HOLD)

## Observed exact ancestry

- Current official GitHub `main`: `6c7d590f7d08ca79c2d52714f63c6b66681a5a98`, tree `c06a3f5edbee4d9f0a5c046ef2d0cfeea8c022e0`, 1,335 tracked blobs. Main is the protected **release-control** tip, not the complete deployed app.
- Protected V17 C application source: `de64090f01a3f55bc449d6ba1bad2280bf117dc6`, tree `199a1ddd8d2497fa5dcb4763d14f36dc1daee0eb`, 3,694 tracked blobs, 879 src blobs and 1,016 root blobs. [Protected official job](https://github.com/Nandemo-lab/car-evolution/actions/runs/51347631424): preapproval and deploy-protected completed success; exact C active, C full HTTP (1,661), browser/ad (136), interactions (28), all 43 live hero pages success; compensation skipped. This verifies the official recorded run, not a fresh independent live-package checksum.
- R11 source: `bdc3db26f961d3efacf8a4f8ffab0fa35fe89d25`, tree `c6554f853318031c51bb018657f68ec60251b882`. R11 source differs from V17 C by only 16 shared-file changes and 28 additions. The 29-path intentional source delta (16 changes, 13 additions) omits workflow files, deployment gates, evidence and unrelated QA helpers; see `r11-source-reconciliation.json`. It contains no changes to official protected workflows, production or `main`. The 417 public source blob identities (including actual V17 42 new hero assets) are identical in C and R11. A naive merge into main would remove much of the deployed application's content and tools.
- `v17/` and `r11-exact/` are **partial, SHA-verified fetched files**, not complete source trees. Exact official GitHub Git-tree API obtained all file metadata. Each selected source blob was materialized via read-only GitHub connector and validated with local `git hash-object`. Direct GitHub clone was blocked by TLS certificate verification; existing GH CLI is not authenticated, no TLS bypass performed. Vite dependency not found in workspace/cache, no paid service or installation used.
- Source control policy: `docs/operations/carvista-owner-standing-authorization-20261221.md`, issue [#733](https://github.com/Nandemo-lab/car-evolution/issues/733). Existing actual protected deploy/permissions, all 27 SEO-lock pages, advertising, sitemap, 1,018 routes and 25 unpublished URLs remain protected. C and release-control main are reconciled as separate concerns; main stays unchanged.

## Real source preparation and build (requires complete project checkout)

The approved C application source is the starting tree, not the old main application. This package is a *source-level, opt-in build extension*, not a drop-in production package. The source checkout, local dependency installation, exact C baseline build and quality gate have not been available in this session. No claim of a successful complete Vite app build is made.

1. Obtain the full GitHub project by the repository owner's existing authenticated access (no new credential creation, no paid resource). Verify exact commit/tree above. Create two isolated local `ux/*` branches/worktrees at C, one read-only baseline build and one R14 candidate. Do not merge either into main.
2. In the baseline worktree only, ensure lockfile-resolved dependencies are available without extra fee. Run:

       node /path/to/r14/source-work/build-c-baseline.mjs /path/to/C-baseline-worktree /path/to/C-receipt.json

   This requires clean exact C source, absent prior dist, local Vite, original source quality gates, and writes an inventory/digest receipt outside dist. A local receipt is not independently authenticated live-production evidence; compare the exact official C release package digest/manifest before final approval.
3. On the distinct candidate worktree, run the source hash preflight and then apply explicit R11/app + R14 build payload:

       python /path/to/r14/source-work/prepare-source.py /path/to/C-candidate-worktree
       python /path/to/r14/source-work/prepare-source.py /path/to/C-candidate-worktree --r14-payload /path/to/r14 --apply

   Every old/new blob SHA is checked before writing. Apply refuses main, dirty worktree, partial source, wrong ancestry, existing conflicting paths and missing R14 payload. It retains exact existing package scripts and adds an explicitly invoked build:r14. There is no Git commit/push, deploy or CI operation.
4. From the candidate worktree, with local dependencies available:

       CARVISTA_R14_C_BASELINE=/path/to/C-baseline-worktree/dist \
       CARVISTA_R14_C_RECEIPT=/path/to/C-receipt.json \
       npm run build:r14

   The source-level runner performs the ordinary Vite build with the actual C application's SEO and sitemap generation, integrated R11 app changes, then Python R14 home/article/purchase build transformations, verifies locked-page and asset preservation, then runs the full original source quality:gate against the resultant dist (no replacement test gates). Missing baseline/receipt/dependency/route/lock/asset or failing gate -> abort, releaseAllowed remains false. Existing npm build and any protected CI workflow are unchanged.

   `npm run build:r14:locks` is expressly **preview-only** for all 27 locked routes; it is never deployable. Default candidate restores byte-identical C locked HTML and prior hashed CSS/JS dependencies, refuses same-name baseline asset drift, preserves sitemap and full HTML path set. For both builds, exact official C package comparison and independent browser/device/performance/advert review remain separate gates.

5. Complete browser regression plus visual reviewer assessment on fixed candidate, resolve all errors and unresolved observations. GitHub main is release-control and its operational changes are not imported into app; an official new protected candidate must be prepared according to OWNER's exact release process, but no main integration/publication is authorized here.

## This session's verified claims

- 65 exact C source subset files and 36 exact R11 source subset files retrieved (including all 29 reconciliation artifacts); hashes against official Git trees verified.
- Reconciliation preflight against partial evidence: all 29 selected old/new identities checked; zero writes. This does not constitute full project source verification.
- Python syntax and Node syntax checked; preservation synthetic unit tests exercise fail-closed behavior. No full npm Vite build, source-level integrated app or C receipt gate passed.
- R14 standalone dist preview is derived from exact R11 built review package, NOT from a freshly compiled V17 C source. Visual/interaction tests on it must be reported in that scope.
- No additional charges, remote changes, CI dispatch or production operations were carried out by this source work.

Remote save uses codex/carvista-r14-source-integration-20261223, matched by existing Vercel preview ignore rule and excluded by every checked GitHub push workflow. Local ux/* worktrees are for offline use only. No automatic deployment or CI dispatch.
