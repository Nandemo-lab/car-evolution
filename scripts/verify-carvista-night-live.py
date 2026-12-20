"""Fail-closed validation of actual baseline/post-release reports and same-run upload."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path

spec=importlib.util.spec_from_file_location("qa",Path(__file__).with_name("verify-carvista-night-qa-reuse.py"))
qa=importlib.util.module_from_spec(spec)
spec.loader.exec_module(qa)
spec2=importlib.util.spec_from_file_location("supp",Path(__file__).with_name("verify-carvista-night-supplemental.py"))
supp=importlib.util.module_from_spec(spec2)
spec2.loader.exec_module(supp)

def check_reports(directory,mode):
    d=Path(directory)
    read=lambda name:json.loads((d/(name+".json")).read_bytes())
    qa.fields(read("images-canonical"),origin="https://carvista.jp",urls=1018,fontFiles=3,checkedImages=364,errors=[],edgeFailures=[])
    qa.fields(read("http"),published=1018,excluded=25,checked=1043,failureCount=0,failures=[])
    qa.aliases(read("aliases"),"https://carvista.jp")
    if mode=="predeploy": return
    qa.browser(read("browser"))
    qa.ads(read("ads"),True)
    qa.legacy(read("legacy-ads"),True)
    if mode!="published":
        qa.fields(read("official"),origin="https://carvista.jp",selectedMobileConditions=0,officialRenderedPages=7,failures=0,
                  externalRequestsBlocked=True,externalRequestsAllowed=0,realAdClicks=0,realImpressions=0)
        return
    results=read("decisions")["results"]
    qa.require(len(results)==40 and len({(x["slug"],x["width"]) for x in results})==40 and all(x.get("passed") is True for x in results),"40 decision conditions")
    qa.fields(read("reviewed-routes"),pages=50,expectedPages=50,clicks=80,expectedClicks=80,externalAllowed=0,adClicks=0,failures=[])
    for name,counts in {"keep-replace":{"checked":4},"ownership":{"checked":33,"handoffChecked":3,"phevChecked":9},"funding":{"checked":8},"visibility":{"checked":12}}.items():
        r=read(name)
        qa.fields(r,navigationRetries=[],externalRequestsAllowed=0,realAdClicks=0)
        for key,count in counts.items():
            qa.require(isinstance(r[key],list) and len(r[key])==count,name+" "+key)
    qa.fields(read("visibility"),decisionContextChecked=True,realAdImpressions=0)
    supp.validate_all({name:json.loads((d/"supplemental"/(name+".json")).read_bytes()) for name in supp.NAMES},"https://carvista.jp")

def hashes(directory):
    """Only explicit evidence files; never include workflow logs or credentials."""
    d=Path(directory)
    exact=["archive-check.json","qa-reuse-receipt.json","supplemental-proof.json","build-summary.txt","live-sitemap.xml","staged-sitemap.xml","phase-n-release-manifest.json","release-diff.json"]
    exact.extend("supplemental/"+n+".json" for n in supp.NAMES)
    exact.extend("baseline-reports/"+n+".json" for n in ["images-canonical","http","aliases","browser","ads","legacy-ads","official"])
    root=d/"live-baseline"
    qa.require(root.is_dir() and not root.is_symlink(),"missing captured baseline")
    baseline=[p.relative_to(d).as_posix() for p in root.rglob("*") if p.is_file()]
    needed={"live-baseline/"+n for n in ["sitemap.xml","phase-n-release-manifest.json","index.html","phase-n-visibility.js"]} | {"live-baseline/fonts/ZenKakuGothicNew-"+n+".woff2" for n in ["Regular","Medium","Bold"]}
    others=set(baseline)-needed
    qa.require(needed.issubset(baseline) and len(others)==3 and all(n.startswith("live-baseline/assets/voxy-90-forest-20261202-") for n in others),"baseline asset paths")
    exact.extend(baseline)
    return {name:hashlib.sha256((d/name).read_bytes()).hexdigest() for name in sorted(exact)}

def proof(directory):
    d=Path(directory)
    r=json.loads((d/"qa-reuse-receipt.json").read_bytes())
    qa.fields(r,runId=os.environ["GITHUB_RUN_ID"],workflowSha=os.environ["GITHUB_SHA"],attempt="1",source=qa.SOURCE,
              packageHash=qa.PACKAGE,sameRunReconstructionVerified=True,formalProductionPreapproval=False,publicationPerformed=False)
    qa.require(os.environ["GITHUB_REF"]=="refs/heads/main" and os.environ["GITHUB_RUN_ATTEMPT"]=="1","same-run context")
    qa.same(qa.paths((d/"live-sitemap.xml").read_bytes()),qa.paths((d/"live-baseline/sitemap.xml").read_bytes()),"baseline sitemap")
    qa.same((d/"live-sitemap.xml").read_bytes(),(d/"live-baseline/sitemap.xml").read_bytes(),"baseline sitemap bytes")
    qa.manifest(json.loads((d/"live-baseline/phase-n-release-manifest.json").read_bytes()),qa.PREVIOUS,qa.paths((d/"live-sitemap.xml").read_bytes()))
    check_reports(d/"baseline-reports","baseline")
    return {"runId":r["runId"],"workflowSha":r["workflowSha"],"attempt":"1","source":qa.SOURCE,"packageHash":qa.PACKAGE,
            "sameRunCandidateAndBaselineEvidence":True,"requiresOwnerApproval":True,"activeWorkerVerified":False,"publicationPerformed":False,"files":hashes(d)}

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("mode",choices=["write","verify","baseline","predeploy","published","restored"])
    p.add_argument("directory",type=Path)
    a=p.parse_args()
    if a.mode in ("write","verify"):
        file=a.directory/"same-run-handoff.json"
        value=proof(a.directory)
        if a.mode=="write": file.write_text(json.dumps(value,sort_keys=True,separators=(",",":"))+"\n")
        else: qa.same(json.loads(file.read_bytes()),value,"same-run preapproval handoff changed")
    else: check_reports(a.directory,a.mode)
    print("Live report evidence scope and binding validated; no authorization by this script.")
