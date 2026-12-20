#!/usr/bin/env python3
"""Strict validation of the current isolated Worker and prior protected release archives."""
import argparse
import importlib.util
import json
from pathlib import Path

spec = importlib.util.spec_from_file_location("prior", Path(__file__).with_name("verify-carvista-64-evidence.py"))
prior = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prior)
PINS = {
    "candidate": {"run": 50612619689, "artifact": 17360991917, "sha256": "8ae29513fc18d4e9cf61a0cb24926b6c575267818c6ff4b634e2c0ce04d67e0d", "workflow": "d09867067e2f7127875cf2f74198cd1c486f1d8d", "source": "c8c691e7fc47df0e4b6baa8b8884818553fa29d0"},
    "production": {"run": 50563184372, "artifact": 17341221458, "sha256": "eb52e8ec6400d9e36f9a80fceb4d0b2ba7570fb535223ce281903c59831b392b", "workflow": "756488c9a9d2ae3c798a086a04dd1527be975b45", "source": "322ab9bf48d7e8d896a99a04a2b93c9a5c2c99db"},
    "previous_preapproval": {"run": 50563184372, "artifact": 17340516705, "sha256": "b77137017dc446928eb612f4c71ff507e0812e8e5ecf8452acd5b4c71bc50502"}
}
prior.PINS = PINS
WORKER = "f916af2a-3c6c-40f4-9733-9580ba0184c9"
DIGEST = "0c96d92cee1f52899b0edff6a9b35ae2f4e3efb0acffb15900a48f229896d6cb"
require, fields, read, sitemap, manifest = prior.require, prior.fields, prior.read, prior.sitemap, prior.manifest

def verify(candidate, production, previous_preapproval):
    with prior.open_pin(candidate, "candidate") as c, prior.open_pin(production, "production") as p, prior.open_pin(previous_preapproval, "previous_preapproval") as b:
        # The existing pin check authenticates the ZIP bytes. Only read explicitly named entries.
        cs, ps, bs = [sitemap(z.read("staged-sitemap.xml")) for z in (c,p,b)]
        require(cs == ps == bs == sitemap(c.read("live-sitemap.xml")), "published path sets differ")
        ch, ph, bh = [manifest(z, src, paths) for z,src,paths in ((c,PINS["candidate"]["source"],cs),(p,PINS["production"]["source"],ps),(b,PINS["production"]["source"],bs))]
        require(ch == ph == bh, "held set changed")
        require(p.read("deployed-worker-version.txt").decode().strip() == WORKER, "previous Worker differs")
        require(p.read("preapproval-proof.json") == b.read("proof.json"), "previous proof bytes differ")
        require(p.read("preapproval-stage-proof.json") == b.read("stage-proof.json"), "previous stage proof bytes differ")
        fields(read(p,"preapproval-proof.json"),{"runId":"50563184372","attempt":"1","workflowSha":PINS["production"]["workflow"],"candidateSha":PINS["production"]["source"],"pathHash":prior.PATH_HASH}, "prior same-run proof")
        for z,name in ((p,"live-browser.json"),(b,"staged-browser.json")):
            fields(read(z,name),{"stagedPages":1018,"deferredPages":25,"failureCount":0,"browserFailures":[]},name)
        for z,name in ((p,"live-managed-ads.json"),(b,"staged-managed-ads.json")):
            prior.ads(z,name,4,192)
        for z,name in ((p,"live-ads.json"),(b,"staged-ads.json")):
            fields(read(z,name),{"hydratedApprovedPlacements":6,"duplicatePlacements":0,"gulliverPlacements":0,"externalRequestsAllowed":0,"realAdClicks":0,"realImpressions":0},name)
        proof = read(c,"worker-proof.json")
        fields(proof,{"source":PINS["candidate"]["source"],"review":PINS["candidate"]["workflow"],"workflowSha":PINS["candidate"]["workflow"],"runId":"50612619689","attempt":"1","packageHash":{"files":1596,"digest":DIGEST},"packageDigestAlgorithm":"review/scripts/insurance-growth-production-evidence.mjs packageDigest (manifest excluded)","eveningPageConditions":8,"eveningRouteConditions":10,"decisionConditions":40,"routeClicks":66,"workerRuntimePassed":True,"publicUrls":1018,"heldUrls":25,"images":364,"fonts":3,"aliasesPassed":True,"productionChanged":False,"publicationPerformed":False,"formalProductionPreapproval":False,"realAdClicks":0,"realImpressions":0},"new isolated Worker")
        fields(read(c,"package-proof.json"),{k:proof[k] for k in ("source","review","workflowSha","runId","attempt","packageHash","packageDigestAlgorithm","publicationPerformed","formalProductionPreapproval")},"isolated package")
        fields(read(c,"worker-evening-content.json"),{"origin":"http://127.0.0.1:4183","pageChecks":8,"routeChecks":10,"externalAllowed":0,"realAdClicks":0,"realImpressions":0,"failures":[]},"new content")
        fields(read(c,"worker-reviewed-routes.json"),{"pages":46,"expectedPages":46,"clicks":66,"expectedClicks":66,"externalAllowed":0,"adClicks":0,"failures":[]},"reviewed routes")
        fields(read(c,"worker-browser.json"),{"stagedPages":1018,"deferredPages":25,"failureCount":0,"browserFailures":[]},"Worker browser")
        prior.ads(c,"worker-ads.json",4,192)
        decisions=read(c,"worker-decisions.json")["results"]
        slugs = ("trade-in-vs-separate-sale","voxy-80-used-check","n-box-jf1-used-check","tanto-l375s-vs-la600s","solio-ma36s-vs-ma37s","alphard-20-vs-30","harrier-30-vs-60","noah-70-vs-80","n-box-jf1-vs-jf3","parking-clearance")
        require(len(decisions)==40 and all(x.get("passed") is True for x in decisions) and {(x.get("slug"),x.get("width")) for x in decisions} == {(s,w) for s in slugs for w in (375,390,430,1440)}, "decision conditions")
        fields(read(c,"worker-http.json"),{"published":1018,"excluded":25,"checked":1043,"failureCount":0,"failures":[]},"Worker HTTP")
        fields(read(c,"worker-images-canonical.json"),{"origin":"http://127.0.0.1:4183","urls":1018,"fontFiles":3,"checkedImages":364,"errors":[],"edgeFailures":[]},"Worker runtime")
        fields(read(c,"worker-aliases.json"),{"sources":["/voxy-70-80-90.html","/voxy-generations.html"],"target":"/cars/voxy.html","status":308,"origin":"http://127.0.0.1:4183","verifiedHttp":True},"Worker aliases")
        fields(read(c,"runtime.json"),{"networkEnumeration":True,"platform":"linux","arch":"x64","source":PINS["candidate"]["source"],"workflowSha":PINS["candidate"]["workflow"],"runId":"50612619689","attempt":"1"},"runner")
        require(read(c,"runtime.json")["node"].startswith("v22."),"not reviewed Node 22")
        require(c.read("build-summary.txt").decode().split()==["#","tests","1588","#","pass","1588","#","fail","0"],"build summary mismatch")
    return {"offlineArchiveChain":"verified","pins":PINS,"protectedPathHash":prior.PATH_HASH,"publicPaths":1018,"heldPaths":25,"previousSlots":64,"candidateSlots":64,"candidateAdConditions":192,"isolatedPackageDigestVerified":True,"packageDigestAlgorithm":"review/scripts/insurance-growth-production-evidence.mjs packageDigest (manifest excluded)","eveningPageConditions":8,"eveningRouteConditions":10,"decisionConditions":40,"routeClicks":66,"candidatePackageHash":{"files":1596,"digest":DIGEST},"workerRuntimePassed":True,"previousApprovalProofByteIdentical":True,"previousStageProofByteIdentical":True,"lastVerifiedWorker":WORKER,"realAdClicks":0,"realImpressions":0,"formalProductionPreapproval":False,"publicationPerformed":False,"note":"Isolated Worker and prior release archive verification only; no current approval or publication."}

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("candidate");p.add_argument("production");p.add_argument("previous_preapproval")
    a=p.parse_args()
    print(json.dumps(verify(a.candidate,a.production,a.previous_preapproval),indent=2))
