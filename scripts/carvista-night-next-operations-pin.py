"""Propose the next Trend Radar source pin, never change main or start tasks.
Use only actual completed protected workflow metadata and its downloaded ZIP.
"""
import argparse
from datetime import datetime,timezone
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import zipfile
spec=importlib.util.spec_from_file_location("qa",Path(__file__).with_name("verify-carvista-night-qa-reuse.py"))
qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
REPO="Nandemo-lab/car-evolution"
WORKFLOW=".github/workflows/carvista-night-protected-production.yml"
ARTIFACT="carvista-night-guarded-production-evidence"
BLOB="9bc2e274d02fda37fb17d60f45710080b5dca0a6"

def proposed_pin(pin,run,artifact,archive_bytes,now):
    qa.fields(pin,sourceSha=qa.PREVIOUS,urlCount=1018,publishedPathsSha256=qa.PATH_HASH,managedAffiliate=True)
    qa.require(len(pin["approvedValuationPaths"])==12 and len(pin["approvedPurchasePaths"])==48 and len(pin["approvedInsurancePaths"])==4,"previous 64-slot scope")
    for key,digest in {
        "approvedValuationPaths":"516248ab540ddb5fe5d7acc0a8b453beeb540ed398dc3be34dd76af8830523d2",
        "approvedPurchasePaths":"83b472fd6cf97575e1bfa40fdd498e3fd0c2701d9376ee7a2eb0948030e17df6",
        "approvedInsurancePaths":"ea8dc26b7abcaa12e96becf7e1af265a3f628a1cb2f22e8dac56fb83f1d8dd35",
    }.items():
        qa.require(len(set(pin[key]))==len(pin[key]),"duplicate placement scope")
        qa.same(hashlib.sha256(("\n".join(sorted(pin[key]))+"\n").encode()).hexdigest(),digest,"exact approved placement scope")
    qa.fields(run,event="workflow_dispatch",status="completed",conclusion="success",run_attempt=1,head_branch="main")
    qa.require(run["path"].split("@",1)[0]==WORKFLOW and run["repository"]["full_name"]==REPO and run["head_repository"]["full_name"]==REPO,"protected workflow identity")
    qa.require(qa.SHA.fullmatch(run["head_sha"]) and qa.RUN.fullmatch(str(run["id"])),"run identity")
    qa.fields(artifact,name=ARTIFACT,expired=False)
    qa.require(artifact["workflow_run"]["id"]==run["id"] and artifact["workflow_run"]["head_sha"]==run["head_sha"],"same run evidence")
    qa.require(datetime.fromisoformat(artifact["expires_at"].replace("Z","+00:00"))>now,"artifact expired")
    qa.same(artifact["digest"],"sha256:"+hashlib.sha256(archive_bytes).hexdigest(),"actual artifact ZIP hash")
    from io import BytesIO
    with zipfile.ZipFile(BytesIO(archive_bytes)) as z:
        names=z.namelist()
        qa.require(len(names)==len(set(names)) and all(not n.startswith("/") and ".." not in n.split("/") for n in names),"unsafe artifact paths")
        def read(n):
            qa.require(names.count(n)==1 and z.getinfo(n).file_size<1024*1024,"missing or oversized release evidence")
            return json.loads(z.read(n))
        r=read("publication-observation-receipt.json")
        qa.fields(r,site="carvista.jp",sourceSha=qa.SOURCE,previousSourceSha=qa.PREVIOUS,workflowSha=run["head_sha"],
                  runId=str(run["id"]),attempt="1",worker="carvista-static",previousVersion=qa.ROLLBACK,
                  publicUrls=1018,heldUrls=25,adSlots=64,inspectionSlots=0,packageHash=qa.PACKAGE,
                  publishedPathsSha256=qa.PATH_HASH,affiliateSourceBlobSha=BLOB,postDeployChecksPassed=True,
                  requiresSuccessfulWorkflowConclusion=True,normalizationDetermined=False,realAdClicksFromQa=0,realAdImpressionsFromQa=0)
        w=read("worker-final.json")
        qa.fields(w,worker="carvista-static",version=r["newVersion"],percentage=100,versionAvailable=True,deploymentId=r["newDeploymentId"])
        qa.require(r["newVersion"]!=qa.ROLLBACK and re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",r["newVersion"]),"new version required")
        time=datetime.fromisoformat(r["fullLiveVerificationCompletedAtUtc"].replace("Z","+00:00"))
        qa.require(time<=now and time>datetime.fromisoformat(pin["confirmedAt"].replace("Z","+00:00")),"confirmed time")
        # The exact affiliate source blob and the previous scope are retained.
        # This proposed object cannot itself prove the current live Worker; the
        # caller must verify the latest main and Worker before committing it.
        return {**pin,"sourceSha":qa.SOURCE,"releaseEvidence":f"https://github.com/{REPO}/actions/runs/{run['id']}",
                "confirmedAt":time.isoformat().replace("+00:00","Z")}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    for arg in ("old_pin","run_json","artifact_json","artifact_zip"):parser.add_argument(arg,type=Path)
    a=parser.parse_args()
    data=proposed_pin(json.loads(a.old_pin.read_bytes()),json.loads(a.run_json.read_bytes()),json.loads(a.artifact_json.read_bytes()),a.artifact_zip.read_bytes(),datetime.now(timezone.utc))
    print(json.dumps(data,ensure_ascii=False,indent=2))
