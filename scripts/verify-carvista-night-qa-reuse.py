"""Independent, read-only proof bridge. This is NOT a deployment authorization.

Validate three pinned GitHub artifacts and API metadata; bind a reconstructed
package to the successful isolated Worker test and to the current run.
No browser, credentials, network or deployment actions are performed here.
"""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
import zipfile

REPO = 1307734148
SOURCE = "7f541b8054e04752da6924e9f15b6b2e7e9e6797"
REVIEW = "e79ad79783b00162ec5395ac076d733cb38c9e92"
PREVIOUS = "c8c691e7fc47df0e4b6baa8b8884818553fa29d0"
ROLLBACK = "9b06fcfb-3f79-4880-bef2-586826cdb11c"
PATH_HASH = "98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6"
PACKAGE = {"files": 1596, "digest": "06c43f2d180ee63fea879249a22c6d2b3a99a0e5680b8b2c5f6973a8387fec77"}
PINS = {
    "qa": (50637314626, "9035f27e07f1804baba44252d21749e4ba51768f",
           "carvista-night-guarded-full-qa.yml", 17371041017,
           "carvista-night-guarded-full-qa-proof",
           "5e6c56c524cd1ecde4b3c23da21b89a446ce164c7c0165ddff943036e01c44b1", 21),
    "previous": (50613549802, "45a984263d07572e04a903e5d2e6d5777ddb9b6f",
                 "carvista-20261220-consolidated-production.yml", 17366324475,
                 "carvista-20261220-consolidated-production-evidence",
                 "98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a", 29),
    "previous-pre": (50613549802, "45a984263d07572e04a903e5d2e6d5777ddb9b6f",
                     "carvista-20261220-consolidated-production.yml", 17360978513,
                     "carvista-20261220-consolidated-same-run-preapproval",
                     "4f71dc4b2da895abcccfd2ef01b390bdc0c95979c3ef3fd311d1c82d87b20e38", 32),
}
EXPIRES = datetime(2026, 12, 27, 10, 45, 34, tzinfo=timezone.utc)
SHA = re.compile(r"[0-9a-f]{40}")
RUN = re.compile(r"[1-9][0-9]{0,19}")
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def require(condition, name):
    if not condition:
        raise ValueError(name)


def same(actual, expected, name):
    # bool is a subclass of int; require exact JSON type as well as value.
    require(type(actual) is type(expected) and actual == expected, name)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def canon(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()


def read_json(path):
    return json.loads(Path(path).read_bytes())


def fields(obj, **expected):
    for key, value in expected.items():
        same(obj.get(key), value, key)


def metadata(pin, run, artifact, now):
    run_id, workflow_sha, workflow, artifact_id, name, digest, _ = pin
    fields(run, id=run_id, head_sha=workflow_sha, head_branch="main",
           path=".github/workflows/" + workflow, event="workflow_dispatch",
           status="completed", conclusion="success", run_attempt=1)
    same(run["repository"]["id"], REPO, "run repository")
    same(run["head_repository"]["id"], REPO, "run head repository")
    fields(artifact, id=artifact_id, name=name, digest="sha256:" + digest, expired=False)
    require(type(artifact.get("size_in_bytes")) is int and artifact["size_in_bytes"] > 0, "artifact size")
    require(now < datetime.fromisoformat(artifact["expires_at"].replace("Z", "+00:00")), "artifact expired by clock")
    fields(artifact["workflow_run"], id=run_id, repository_id=REPO,
           head_repository_id=REPO, head_branch="main", head_sha=workflow_sha)


def archive(path, pin):
    data = Path(path).read_bytes()
    require(len(data) < 2_000_000, "unexpected archive size")
    same(sha(data), pin[5], "ZIP digest")
    with zipfile.ZipFile(path) as z:
        info = z.infolist()
        same(len(info), pin[6], "ZIP member count")
        require(len({i.filename for i in info}) == len(info), "duplicate ZIP member")
        require(sum(i.file_size for i in info) < 2_000_000, "oversize ZIP members")
        for i in info:
            require(not i.is_dir() and not i.filename.startswith("/") and
                    all(p not in ("", ".", "..") for p in i.filename.split("/")), "invalid ZIP member")
        return {i.filename: z.read(i) for i in info}


def j(files, name):
    return json.loads(files[name])


def paths(xml):
    root = ET.fromstring(xml)
    require(root.tag == "{"+NS["s"]+"}urlset", "sitemap root")
    result = []
    for item in root.findall("s:url", NS):
        href = item.findtext("s:loc", namespaces=NS)
        require(href is not None, "missing loc")
        u = urlsplit(href)
        require(u.scheme == "https" and u.netloc == "carvista.jp" and not u.query and not u.fragment
                and re.fullmatch(r"/[A-Za-z0-9._~/-]*", u.path) and "//" not in u.path
                and not set(u.path.split("/")) & {".", ".."}, "unexpected loc")
        result.append(u.path)
    require(len(result) == len(set(result)) == 1018, "published URL count / uniqueness")
    same(sha(("\n".join(sorted(result))+"\n").encode()), PATH_HASH, "published path digest")
    return set(result)


def manifest(m, source, published, held=None):
    fields(m, candidateSha=source, releaseType="production-repair",
           approvalState="OWNER_APPROVAL_REQUIRED", publicationPerformed=False,
           indexingPerformed=False, liveUrlCount=1018, stagedUrlCount=1018,
           addedUrlCount=0, deferredUrlCount=25, deferredRedirects=0, selectedPaths=[])
    omitted = m["deferredWithoutRedirect"]
    require(len(omitted) == len(set(omitted)) == 25 and not published.intersection(omitted), "held URL inventory")
    if held is not None:
        same(set(omitted), held, "held URL set changed")
    entries = [row["path"] for row in m["evidence"]]
    require(len(entries) == 1018 and set(entries) == published, "manifest evidence paths")
    fields(m["checks"], liveUrlsPreserved=True, selfCanonical=True, noNoindex=True,
           localImagesPresent=True, runtimeDeferredLinksFiltered=True)
    return set(omitted)


def diff(d):
    fields(d, previousUrlCount=1018, candidateUrlCount=1018, newUrlCount=0,
           previousPathsSha256=PATH_HASH, indexingQueue=[], removed=[])


def aliases(d, origin):
    fields(d, origin=origin, sources=["/voxy-70-80-90.html", "/voxy-generations.html"],
           target="/cars/voxy.html", status=308, verifiedHttp=True)


def browser(d):
    fields(d, stagedPages=1018, deferredPages=25, failureCount=0, browserFailures=[],
           browserRetries=[], selectedInbound={})


def ads(d, inspection_key):
    fields(d, authorizedStockPages=48, authorizedAdditionalValuationPages=6,
           authorizedInsurancePages=4, legacyValuationPages=6, mobileConditions=192,
           externalRequestsAllowed=0, realAdClicks=0, realImpressions=0, navigationRetries=[])
    if inspection_key:
        fields(d, authorizedInspectionPages=0)
    require(type(d.get("blockedExternalRequests")) is int and d["blockedExternalRequests"] >= 192,
            "missing blocked advertising evidence")


def legacy(d, new):
    fields(d, hydratedApprovedPlacements=6, duplicatePlacements=0, gulliverPlacements=0,
           realAdClicks=0, realImpressions=0)
    if new:
        fields(d, navigationRetries=[], externalRequestsAllowed=0)


def check_previous(previous, pre):
    public = paths(previous["staged-sitemap.xml"])
    same(paths(pre["staged-sitemap.xml"]), public, "previous same-run sitemap")
    held = manifest(j(previous, "phase-n-release-manifest.json"), PREVIOUS, public)
    manifest(j(pre, "phase-n-release-manifest.json"), PREVIOUS, public, held)
    diff(j(previous, "release-diff.json"))
    proof = j(previous, "preapproval-proof.json")
    same(proof, j(pre, "proof.json"), "previous same-run proof")
    fields(proof, workflowSha=PINS["previous"][1], runId=str(PINS["previous"][0]),
           attempt="1", candidateSha=PREVIOUS, pathHash=PATH_HASH,
           previousWorker=previous["rollback-worker-version.txt"].decode().strip())
    same(previous["deployed-worker-version.txt"].decode().strip(), ROLLBACK, "previous deployed Worker")
    fields(j(previous, "1018-live-attempt-1.log"), origin="https://carvista.jp",
           urls=1018, fontFiles=3, checkedImages=364, errors=[], edgeFailures=[])
    browser(j(previous, "live-browser.json"))
    ads(j(previous, "live-managed-ads.json"), False)
    legacy(j(previous, "live-ads.json"), False)
    aliases(j(previous, "live-legacy-redirects.json"), "https://carvista.jp")
    return public, held


def check_qa(qa, public, held):
    same(paths(qa["live-sitemap.xml"]), public, "isolated live sitemap")
    same(paths(qa["staged-sitemap.xml"]), public, "isolated staged sitemap")
    manifest(j(qa, "phase-n-release-manifest.json"), SOURCE, public, held)
    diff(j(qa, "release-diff.json"))
    same(qa["new-indexing-urls.txt"], b"", "unexpected indexing plan")
    same(qa["build-summary.txt"].decode().splitlines(), ["# tests 1593", "# pass 1593", "# fail 0"], "build summary")
    expected = dict(source=SOURCE, workflowSha=PINS["qa"][1], runId=str(PINS["qa"][0]), attempt="1")
    fields(j(qa, "runtime.json"), **expected, networkEnumeration=True, platform="linux", arch="x64")
    p = j(qa, "package-proof.json")
    fields(p, **expected, review=REVIEW, packageHash=PACKAGE, publicationPerformed=False,
           formalProductionPreapproval=False)
    w = j(qa, "worker-proof.json")
    fields(w, **p, workerRuntimePassed=True, workerBrowser=1018, adConditions=192,
           decisionConditions=40, routeClicks=80, nativeReviewersPassed=True,
           networkNamespace="loopback-only", publicUrls=1018, heldUrls=25, images=364, fonts=3,
           aliasesPassed=True, productionChanged=False, realAdClicks=0, realImpressions=0)
    fields(j(qa, "worker-http.json"), published=1018, excluded=25, checked=1043,
           failureCount=0, failures=[])
    fields(j(qa, "worker-images-canonical.json"), origin="http://127.0.0.1:4183",
           urls=1018, fontFiles=3, checkedImages=364, errors=[], edgeFailures=[], transportRetries=[])
    browser(j(qa, "worker-browser.json"))
    ads(j(qa, "worker-ads.json"), True)
    aliases(j(qa, "worker-aliases.json"), "http://127.0.0.1:4183")
    results = j(qa, "worker-decisions.json")["results"]
    require(len(results)==40 and all(r.get("passed") is True for r in results), "decision results")
    fields(j(qa, "worker-reviewed-routes.json"), pages=50, expectedPages=50,
           clicks=80, expectedClicks=80, externalAllowed=0, adClicks=0, failures=[])
    legacy(j(qa, "worker-legacy-ads.json"), True)
    for filename, checks in {
        "worker-keep-replace.json": {"checked": 4},
        "worker-ownership.json": {"checked": 33, "handoffChecked": 3, "phevChecked": 9},
        "worker-funding.json": {"checked": 8},
        "worker-visibility.json": {"checked": 12},
    }.items():
        r = j(qa, filename)
        fields(r, navigationRetries=[], externalRequestsAllowed=0, realAdClicks=0)
        for key, count in checks.items():
            require(isinstance(r[key], list) and len(r[key]) == count, filename+" "+key)
    fields(j(qa, "worker-visibility.json"), decisionContextChecked=True, realAdImpressions=0)


def verify_archives(directory, now):
    directory = Path(directory)
    records = {}
    files = {}
    for key, pin in PINS.items():
        run_key = "previous" if key == "previous-pre" else key
        metadata(pin, read_json(directory / (run_key+"-run.json")),
                 read_json(directory / (key+"-artifact.json")), now)
        files[key] = archive(directory / (key+".zip"), pin)
        records[key] = {"run":pin[0], "workflowSha":pin[1], "artifact":pin[3], "zipSha256":pin[5]}
    public, held = check_previous(files["previous"], files["previous-pre"])
    check_qa(files["qa"], public, held)
    return {"source":SOURCE, "packageHash":PACKAGE, "pathHash":PATH_HASH,
            "publicUrls":1018, "heldUrls":25, "adSlots":64, "archives":records,
            "previousSource":PREVIOUS, "historicalRollbackWorker":ROLLBACK,
            "activeWorkerVerified":False, "formalProductionPreapproval":False,
            "publicationPerformed":False}


def package_digest(root):
    root = Path(root)
    require(root.is_dir() and not root.is_symlink(), "invalid package root")
    rows = []
    def visit(directory, prefix=""):
        # Node readdirSync(...).sort() sorts by UTF-16 code units.
        for p in sorted(directory.iterdir(), key=lambda x:x.name.encode("utf-16-be")):
            rel = prefix+p.name
            require(not p.is_symlink(), "symlink: "+rel)
            if not prefix and p.name == "phase-n-release-manifest.json":
                raise ValueError("audit manifest must not be in deployable root")
            if p.is_dir():
                visit(p,rel+"/")
            else:
                require(p.is_file(), "non-regular asset: "+rel)
                h = hashlib.sha256()
                with p.open("rb") as stream:
                    for chunk in iter(lambda:stream.read(1024*1024),b""):
                        h.update(chunk)
                rows.append([rel,p.stat().st_size,h.hexdigest()])
    visit(root)
    return {"files":len(rows),"digest":sha(canon(rows))}


def receipt(directory, now, workflow, run_id, attempt, ref, expected_sha, candidate_sha, rollback, live, package):
    require(now < EXPIRES, "pinned candidate artifact expired")
    require(SHA.fullmatch(workflow or "") and workflow == expected_sha, "wrong reviewed workflow SHA")
    require(RUN.fullmatch(run_id or "") and run_id != str(PINS["qa"][0]), "requires new same-run context")
    same(attempt, "1", "rerun forbidden")
    same(ref, "refs/heads/main", "main required")
    same(candidate_sha, SOURCE, "wrong fixed source")
    same(rollback, ROLLBACK, "wrong historical rollback pin")
    proof = verify_archives(directory, now)
    same(package_digest(package), PACKAGE, "reconstructed assets differ from isolated QA")
    paths(Path(live).read_bytes())
    same(paths((Path(package)/"sitemap.xml").read_bytes()), paths(Path(live).read_bytes()), "live sitemap path mismatch")
    return {**proof, "workflowSha":workflow, "runId":run_id, "attempt":attempt,
            "liveSitemapSha256":sha(Path(live).read_bytes()),
            "sameRunReconstructionVerified":True,
            "remainingGates":["protected OWNER approval", "active 100% Worker and rollback version availability",
                              "additional previously required guarded live/browser checks", "post-deploy inspection and rollback"]}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("directory",type=Path)
    sub = p.add_subparsers(dest="command",required=True)
    sub.add_parser("archive-check")
    inv=sub.add_parser("inventory-check")
    for arg in ("manifest","diff","live","staged"):
        inv.add_argument("--"+arg,type=Path,required=True)
    for mode in ("receipt-write","receipt-verify"):
        x = sub.add_parser(mode)
        for arg in ("workflow","run-id","attempt","ref","expected-sha","candidate-sha","rollback","live","package"):
            x.add_argument("--"+arg,required=True)
        x.add_argument("--receipt",type=Path,required=True)
    args = p.parse_args()
    now = datetime.now(timezone.utc)
    if args.command=="archive-check":
        print(json.dumps(verify_archives(args.directory,now),indent=2))
    elif args.command=="inventory-check":
        verify_archives(args.directory,now)
        qa=archive(args.directory/"qa.zip",PINS["qa"])
        public=paths(args.live.read_bytes())
        same(paths(args.staged.read_bytes()),public,"actual staged sitemap")
        same(paths(qa["staged-sitemap.xml"]),public,"reviewed staged sitemap")
        held=manifest(j(qa,"phase-n-release-manifest.json"),SOURCE,public)
        manifest(read_json(args.manifest),SOURCE,public,held)
        diff(read_json(args.diff))
        print("Fresh manifest, exact held/public paths and release diff match verified candidate.")
    else:
        result = receipt(args.directory,now,args.workflow,args.run_id,args.attempt,args.ref,args.expected_sha,
                         args.candidate_sha,args.rollback,args.live,args.package)
        if args.command=="receipt-write":
            args.receipt.write_bytes(canon(result)+b"\n")
        else:
            same(read_json(args.receipt),result,"same-run receipt mismatch")
        print("QA reuse receipt checked; this is not formal preapproval or deployment authorization")


if __name__=="__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, zipfile.BadZipFile, ET.ParseError) as error:
        print(f"BLOCKED: {error}",file=sys.stderr)
        sys.exit(1)
