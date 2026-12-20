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
    "candidate": {"run": 50561904193, "artifact": 17339935643, "sha256": "72ac4a8ce0885953477d733bd11e0dfeca204ef21b00dde521a28c563cb666cc", "workflow": "f1cbc6022043f42ef70843ff39965fefc97cc579", "source": "322ab9bf48d7e8d896a99a04a2b93c9a5c2c99db"},
    "production": {"run": 50411849100, "artifact": 17280238269, "sha256": "050e8925b6907c010f1b4d856923fc19fe6b55cd55f7d332cf09fbd2f0ea6ed6", "workflow": "a6b02701a3195e6a727a5517987e626cf4fe8750", "source": "d1e6eb6465a6c5a66255acb163c2f3e621303bbf"},
    "previous_preapproval": {"run": 50411849100, "artifact": 17277218923, "sha256": "57d703f3292f8bc78350796bbdba41b7b0c6ca695655fe27d17d824f79fc134b"}
}
prior.PINS = PINS
WORKER = "1719941a-446a-49ab-ba9f-108af94e59cc"
DIGEST = "a4b35404d9e0438c14f54db648ad0714af4164a1dde18f649e8efa29faab13d0"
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
        fields(read(p,"preapproval-proof.json"),{"runId":"50411849100","attempt":"1","workflowSha":PINS["production"]["workflow"],"candidateSha":PINS["production"]["source"],"pathHash":prior.PATH_HASH}, "prior same-run proof")
        for z,name in ((p,"live-browser.json"),(b,"staged-browser.json")):
            fields(read(z,name),{"stagedPages":1018,"deferredPages":25,"failureCount":0,"browserFailures":[]},name)
        for z,name in ((p,"live-managed-ads.json"),(b,"staged-managed-ads.json")):
            prior.ads(z,name,4,192)
        for z,name in ((p,"live-ads.json"),(b,"staged-ads.json")):
            fields(read(z,name),{"hydratedApprovedPlacements":6,"duplicatePlacements":0,"gulliverPlacements":0,"externalRequestsAllowed":0,"realAdClicks":0,"realImpressions":0},name)
        proof = read(c,"worker-proof.json")
        fields(proof,{"source":PINS["candidate"]["source"],"review":"86257d9747cafdb92b9781350351e5473b90b297","workflowSha":PINS["candidate"]["workflow"],"runId":"50561904193","attempt":"1","packageHash":{"files":1596,"digest":DIGEST},"localDigest":DIGEST,"localPackageBytesMatch":True,"workerRuntimePassed":True,"publicUrls":1018,"heldUrls":25,"images":364,"fonts":3,"aliasesPassed":True,"productionChanged":False,"publicationPerformed":False,"formalProductionPreapproval":False,"realAdClicks":0,"realImpressions":0},"new isolated Worker")
        fields(read(c,"package-proof.json"),{k:proof[k] for k in ("source","review","workflowSha","runId","attempt","packageHash","localDigest","localPackageBytesMatch","publicationPerformed","formalProductionPreapproval")},"isolated package")
        fields(read(c,"worker-http.json"),{"published":1018,"excluded":25,"checked":1043,"failureCount":0,"failures":[]},"Worker HTTP")
        fields(read(c,"worker-images-canonical.json"),{"origin":"http://127.0.0.1:4183","urls":1018,"fontFiles":3,"checkedImages":364,"errors":[],"edgeFailures":[]},"Worker runtime")
        fields(read(c,"worker-aliases.json"),{"sources":["/voxy-70-80-90.html","/voxy-generations.html"],"target":"/cars/voxy.html","status":308,"origin":"http://127.0.0.1:4183","verifiedHttp":True},"Worker aliases")
        fields(read(c,"runtime.json"),{"networkEnumeration":True,"platform":"linux","arch":"x64","source":PINS["candidate"]["source"],"workflowSha":PINS["candidate"]["workflow"],"runId":"50561904193","attempt":"1"},"runner")
        require(read(c,"runtime.json")["node"].startswith("v22."),"not reviewed Node 22")
        require(c.read("build-summary.txt").decode().split()==["#","tests","1548","#","pass","1548","#","fail","0"],"build summary mismatch")
    return {"offlineArchiveChain":"verified","pins":PINS,"protectedPathHash":prior.PATH_HASH,"publicPaths":1018,"heldPaths":25,"previousSlots":64,"candidateSlots":64,"candidateAdConditions":192,"localPackageBytesMatch":True,"candidatePackageHash":{"files":1596,"digest":DIGEST},"workerRuntimePassed":True,"previousApprovalProofByteIdentical":True,"previousStageProofByteIdentical":True,"lastVerifiedWorker":WORKER,"realAdClicks":0,"realImpressions":0,"formalProductionPreapproval":False,"publicationPerformed":False,"note":"Isolated Worker and prior release archive verification only; no current approval or publication."}

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("candidate");p.add_argument("production");p.add_argument("previous_preapproval")
    a=p.parse_args()
    print(json.dumps(verify(a.candidate,a.production,a.previous_preapproval),indent=2))
