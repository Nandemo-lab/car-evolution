#!/usr/bin/env python3
"""Offline, read-only evidence-chain verification. Never deploys, fetches ads or approves."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
from zipfile import ZipFile

PINS = {
    "candidate": {"run": 50407596873, "artifact": 17275023738, "sha256": "2077da87c9fd70178691d3fa28f4214397df1adc1f97b57ea12b3cac642a92e1", "workflow": "d56f9e781e2bffc18b11246e59fad493f81caca3", "source": "d1e6eb6465a6c5a66255acb163c2f3e621303bbf"},
    "production": {"run": 50296599135, "artifact": 17231465229, "sha256": "fd3dbc7e7852615dcba68f337cd628d894621b02fb7a505d4f215074cdfd600c", "workflow": "fce8e65240b6d6d51ad387194c58bdc9977ae884", "source": "c6f42fe4939f9cc9082fcbe9216b837d4309b236"},
    "previous_preapproval": {"run": 50296599135, "artifact": 17226999592, "sha256": "a2257164c06b960ac923504f1e6f4b9aa331a2bd9019ea3958000eb44e86488d"}
}
PATH_HASH = "98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6"
WORKER = "9460255d-5dff-46b3-897f-b8519bef6353"
def require(ok, message):
    if not ok:
        raise ValueError(message)
def digest(data):
    return hashlib.sha256(data).hexdigest()
def open_pin(path, name):
    path = Path(path)
    require(0 < path.stat().st_size < 10_000_000, name + " unexpected archive size")
    require(digest(path.read_bytes()) == PINS[name]["sha256"], name + " archive digest mismatch")
    z = ZipFile(path)
    require(len(z.namelist()) == len(set(z.namelist())), name+" duplicate archive entry")
    return z
def read(z, name):
    return json.loads(z.read(name))
def fields(obj, expect, label):
    for key, value in expect.items():
        require(key in obj and type(obj[key]) is type(value) and obj[key] == value, label+" mismatch: "+key)
def sitemap(data):
    root = ET.fromstring(data)
    ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    require(root.tag == ns+"urlset", "unexpected sitemap root")
    paths = []
    for elem in root.findall(ns+"url"):
        loc = elem.findtext(ns+"loc") or ""
        u = urlsplit(loc)
        require(u.scheme == "https" and u.netloc == "carvista.jp" and u.path.startswith("/") and not u.query and not u.fragment, "noncanonical sitemap path")
        paths.append(u.path)
    require(len(paths) == len(set(paths)) == 1018, "sitemap count or duplicate mismatch")
    require(digest(("\n".join(sorted(paths))+"\n").encode()) == PATH_HASH, "protected path hash mismatch")
    return set(paths)
def manifest(z, source, routes):
    m = read(z,"phase-n-release-manifest.json")
    fields(m, {"candidateSha":source,"releaseType":"production-repair","approvalState":"OWNER_APPROVAL_REQUIRED","publicationPerformed":False,"indexingPerformed":False,"liveUrlCount":1018,"addedUrlCount":0,"stagedUrlCount":1018,"deferredUrlCount":25,"selectedPaths":[],"deferredRedirects":0}, "manifest")
    held = m["deferredWithoutRedirect"]
    require(isinstance(held,list) and len(held)==len(set(held))==25 and not set(held)&routes, "held path mismatch")
    require(not z.read("new-indexing-urls.txt").strip(), "nonempty indexing queue")
    fields(read(z,"release-diff.json"), {"previousUrlCount":1018,"previousPathsSha256":PATH_HASH,"candidateUrlCount":1018,"newUrlCount":0,"indexingQueue":[],"removed":[]}, "release diff")
    return set(held)
def ads(z, name, insurance, mobile):
    a=read(z,name)
    fields(a,{"authorizedStockPages":48,"authorizedAdditionalValuationPages":6,"authorizedInsurancePages":insurance,"legacyValuationPages":6,"mobileConditions":mobile,"realAdClicks":0,"realImpressions":0},name)
    require(a.get("blockedExternalRequests",0)>=mobile,name+" insufficient blocked requests")
    require(a.get("externalRequestsAllowed",0)==0,name+" external requests allowed")
def verify(candidate, production, previous_preapproval):
    with open_pin(candidate,"candidate") as c, open_pin(production,"production") as p, open_pin(previous_preapproval,"previous_preapproval") as b:
        cs=sitemap(c.read("sitemap.xml")); ps=sitemap(p.read("staged-sitemap.xml")); bs=sitemap(b.read("staged-sitemap.xml"))
        require(cs==ps==bs,"production and candidate public path sets differ")
        ch=manifest(c,PINS["candidate"]["source"],cs); ph=manifest(p,PINS["production"]["source"],ps); bh=manifest(b,PINS["production"]["source"],bs)
        require(ch==ph==bh,"held set changed")
        require(p.read("deployed-worker-version.txt").decode().strip()==WORKER,"previous production Worker differs")
        require(p.read("preapproval-proof.json")==b.read("proof.json"),"previous approval proof bytes differ")
        require(p.read("preapproval-stage-proof.json")==b.read("stage-proof.json"),"previous stage proof bytes differ")
        fields(read(p,"preapproval-proof.json"),{"runId":"50296599135","workflowSha":PINS["production"]["workflow"],"candidateSha":PINS["production"]["source"],"pathHash":PATH_HASH},"old same-run proof")
        fields(read(c,"stage-proof.json"),{"source":PINS["candidate"]["source"],"published":1018,"held":25,"slots":64,"mobileConditions":192,"additionalHubConditions":39,"publicDeployment":False,"adClicks":0,"realImpressions":0},"new stage proof")
        fields(read(c,"staged-http.json"),{"published":1018,"excluded":25,"checked":1043,"failureCount":0,"failures":[]},"HTTP")
        for z, name in [(c,"staged-browser.json"),(p,"live-browser.json")]:
            fields(read(z,name),{"stagedPages":1018,"deferredPages":25,"failureCount":0,"browserFailures":[]},name)
        ads(c,"staged-managed-ads.json",4,192); ads(p,"live-managed-ads.json",3,189); ads(b,"staged-managed-ads.json",3,189)
        for z,name in [(c,"staged-legacy-ads.json"),(p,"live-ads.json"),(b,"staged-ads.json")]:
            fields(read(z,name),{"hydratedApprovedPlacements":6,"duplicatePlacements":0},name)
        fields(read(c,"staged-new-growth-interactions.json"),{"source":PINS["candidate"]["source"],"carHubs":15,"additionalHubWidths":39,"indexValueWidths":6,"privacyWidths":3,"twoCarWidths":3,"familyBudgetWidths":3,"externalRequestsAllowed":0,"realAdClicks":0,"realImpressions":0},"new interactions")
    return {"offlineArchiveChain":"verified","pins":PINS,"protectedPathHash":PATH_HASH,"publicPaths":1018,"heldPaths":25,"previousSlots":63,"candidateSlots":64,"candidateAdConditions":192,"additionalHubConditions":39,"previousApprovalProofByteIdentical":True,"previousStageProofByteIdentical":True,"lastVerifiedWorker":WORKER,"realAdClicks":0,"realImpressions":0,"formalProductionPreapproval":False,"publicationPerformed":False,"note":"This verifies archived evidence only, not a fresh Worker check or production permission. A new protected same-run package/rollback gate is still required."}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("candidate");p.add_argument("production");p.add_argument("previous_preapproval")
    a=p.parse_args()
    print(json.dumps(verify(a.candidate,a.production,a.previous_preapproval),indent=2))
if __name__=="__main__":
    main()
