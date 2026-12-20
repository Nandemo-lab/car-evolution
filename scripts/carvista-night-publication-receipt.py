"""Write a release-readout only after a protected job passes every live check."""
import argparse
from datetime import datetime,timezone,timedelta
import importlib.util
import json
import os
from pathlib import Path
import re
spec=importlib.util.spec_from_file_location("live",Path(__file__).with_name("verify-carvista-night-live.py"))
live=importlib.util.module_from_spec(spec);spec.loader.exec_module(live)
qa=live.qa
JST=timezone(timedelta(hours=9))
UUID=re.compile(r"^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$")
def parse_time(s):
    dt=datetime.fromisoformat(s)
    qa.require(dt.tzinfo is not None and dt.utcoffset()==timedelta(0),"UTC timestamp required")
    return dt
def make_receipt(e, now):
    e=Path(e)
    r=json.loads((e/"qa-reuse-receipt.json").read_bytes())
    qa.fields(r,source=qa.SOURCE,packageHash=qa.PACKAGE,workflowSha=os.environ["GITHUB_SHA"],
              runId=os.environ["GITHUB_RUN_ID"],attempt="1",sameRunReconstructionVerified=True)
    qa.require(os.environ["GITHUB_REF"]=="refs/heads/main" and os.environ["GITHUB_RUN_ATTEMPT"]=="1","reviewed run context")
    before=json.loads((e/"worker-immediately-before.json").read_bytes())
    published=json.loads((e/"worker-published.json").read_bytes())
    final=json.loads((e/"worker-final.json").read_bytes())
    qa.fields(before,worker="carvista-static",version=qa.ROLLBACK,percentage=100,versionAvailable=True)
    ver=(e/"deployed-worker-version.txt").read_text().strip()
    qa.require(UUID.fullmatch(ver) and ver!=qa.ROLLBACK,"exact new version required")
    qa.fields(published,worker="carvista-static",version=ver,percentage=100,versionAvailable=True)
    qa.same(published,final,"new deployment changed")
    for x in (before,published):qa.require(UUID.fullmatch(x["deploymentId"]),"exact deployment ID")
    live.check_reports(e/"published","published")
    start=parse_time((e/"deploy-attempt-started-at.txt").read_text().strip())
    active=parse_time((e/"first-active-verified-at.txt").read_text().strip())
    qa.require(start<=active<=now,"activation time chronology")
    first_day=(active.astimezone(JST).date()+timedelta(days=1)).isoformat()
    return {"site":"carvista.jp","sourceSha":qa.SOURCE,"previousSourceSha":qa.PREVIOUS,
            "workflowSha":r["workflowSha"],"runId":r["runId"],"attempt":"1","worker":"carvista-static",
            "previousVersion":qa.ROLLBACK,"newVersion":ver,"newDeploymentId":published["deploymentId"],
            "publicUrls":1018,"heldUrls":25,"adSlots":64,"inspectionSlots":0,"packageHash":qa.PACKAGE,
            "publishedPathsSha256":qa.PATH_HASH,"affiliateSourceBlobSha":"9bc2e274d02fda37fb17d60f45710080b5dca0a6",
            "deployAttemptStartedAtUtc":start.isoformat(),"firstVerifiedActiveAtUtc":active.isoformat(),
            "fullLiveVerificationCompletedAtUtc":now.isoformat(),"liveDay":active.astimezone(JST).date().isoformat(),
            "firstFullObservationDayJst":first_day,"routeScopeId":"fixed-40",
            "postDeployChecksPassed":True,"requiresSuccessfulWorkflowConclusion":True,
            "normalizationDetermined":False,"realAdClicksFromQa":0,"realAdImpressionsFromQa":0,
            "note":"Actual activation is bounded by deploy attempt and first verified active time; do not mix old and new scope or treat QA as human views. Verify run conclusion before updating production pin."}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("directory",type=Path);args=p.parse_args()
    target=args.directory/"publication-observation-receipt.json"
    value=make_receipt(args.directory,datetime.now(timezone.utc))
    with target.open("x") as f:json.dump(value,f,indent=2);f.write("\n")
