"""Validate formerly required supplemental reviewer reports; no deployment."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

SOURCE="7f541b8054e04752da6924e9f15b6b2e7e9e6797"
PACKAGE={"files":1596,"digest":"06c43f2d180ee63fea879249a22c6d2b3a99a0e5680b8b2c5f6973a8387fec77"}
NAMES=["official","seo","unplaced","handoff","entries","gsc","growth","evening"]
ENTRIES=["/noah-80-vs-90.html","/n-box-jf1-zenki-kouki.html","/cars/noah.html","/cars/voxy.html","/parking-clearance.html"]
GSC=["/cars/spacia.html","/rav4-50-vs-60.html","/serena-c28-2026-black-edition.html","/roomy-tank-thor-justy.html","/cars/n-box.html","/cars/vezel.html","/cars/sienta.html","/n-box-jf1-zenki-kouki.html","/used-car-estimate-repair-warranty-total.html"]
SEO=["/cars/"+x+".html" for x in ["prius","cx-5","hustler","solio","vellfire"]]


def check(ok, label):
    if not ok:
        raise ValueError(label)


def fields(row, **expected):
    for name,value in expected.items():
        v=row.get(name)
        check(type(v) is type(value) and v==value,name)


def expected_pairs(rows, paths, widths):
    pairs={(r["path"],r["width"]) for r in rows}
    expected={(path,width) for path in paths for width in widths}
    check(len(rows)==len(expected) and pairs==expected,"exact path-viewport coverage")
    return expected


def retries(report, pairs, origin):
    rows=report["navigationRetries"]
    check(isinstance(rows,list) and len(rows)<=(3 if origin=="https://carvista.jp" else 0),"bounded retries")
    seen=set()
    for r in rows:
        pair=(r["path"],r["width"])
        check(pair in pairs and pair not in seen,"retry path/width")
        seen.add(pair)
        fields(r,reason="navigation-timeout",passed=True)


def validate_all(reports,origin):
    check(origin in ["http://127.0.0.1:4182","https://carvista.jp"],"exact supplemented origin")
    check(set(reports)==set(NAMES),"eight supplemental report types required")
    r=reports["official"]
    fields(r,origin=origin,officialRenderedPages=7,selectedMobileConditions=24,failures=0,
           externalRequestsBlocked=True,externalRequestsAllowed=0,realAdClicks=0,realImpressions=0)
    r=reports["seo"]
    fields(r,origin=origin,externalRequestsAllowed=0,realAdClicks=0,realImpressions=0)
    pairs=expected_pairs(r["checked"],SEO,[390,1440])
    retries(r,pairs,origin)
    for row in r["checked"]:
        fields(row,terms=3,links=4 if row["path"]=="/cars/cx-5.html" else 2,
               metadata=True,canonical=True,noOverflow=True)
    r=reports["unplaced"]
    fields(r,checked=100,expected=100,routeChecks=132,cashChecks=4,expectedCashChecks=4,
           externalRequestsAllowed=0,realAdClicks=0,failureCount=0,failures=[])
    r=reports["handoff"]
    fields(r,externalRequestsAllowed=0,realAdClicks=0)
    expected_pairs(r["checked"],["/cars/sienta.html","/cars/vezel.html"],[390,1440])
    for row in r["checked"]:
        fields(row,links=2,noOverflow=True)
    for name,paths in [("entries",ENTRIES),("gsc",GSC)]:
        r=reports[name]
        fields(r,origin=origin,externalRequestsAllowed=0,realAdClicks=0)
        pairs=expected_pairs(r["checked"],paths,[375,390,1440])
        retries(r,pairs,origin)
        for row in r["checked"]:
            fields(row,noOverflow=True,metadata=True)
    fields(reports["growth"],source=SOURCE,carHubs=15,additionalHubWidths=39,
           indexValueWidths=6,privacyWidths=3,twoCarWidths=3,familyBudgetWidths=3,
           externalRequestsAllowed=0,realAdClicks=0,realImpressions=0)
    fields(reports["evening"],origin=origin,pageChecks=8,routeChecks=10,externalAllowed=0,
           realAdClicks=0,realImpressions=0,failures=[])


def build_proof(directory, receipt_path, workflow_sha,run_id,attempt,origin):
    check(re.fullmatch("[a-f0-9]{40}",workflow_sha) and re.fullmatch("[1-9][0-9]{0,19}",run_id)
          and attempt=="1","invalid current context")
    raw=Path(receipt_path).read_bytes()
    rec=json.loads(raw)
    fields(rec,workflowSha=workflow_sha,runId=run_id,attempt=attempt,source=SOURCE,
           packageHash=PACKAGE,formalProductionPreapproval=False,sameRunReconstructionVerified=True,
           publicationPerformed=False)
    check(origin=="http://127.0.0.1:4182","preapproval supplemental proof requires loopback origin")
    reports={name:(Path(directory)/(name+".json")).read_bytes() for name in NAMES}
    validate_all({name:json.loads(data) for name,data in reports.items()},origin)
    return {
        "workflowSha":workflow_sha,"runId":run_id,"attempt":attempt,"source":SOURCE,
        "packageHash":PACKAGE,"qaReuseReceiptSha256":hashlib.sha256(raw).hexdigest(),
        "reports":{name:hashlib.sha256(data).hexdigest() for name,data in reports.items()},
        "supplementalReviewPassed":True,"formalProductionPreapproval":False,
        "publicationPerformed":False,
    }


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode",choices=["write","verify","live-check"])
    p.add_argument("directory",type=Path)
    p.add_argument("--receipt",type=Path)
    p.add_argument("--workflow-sha")
    p.add_argument("--run-id")
    p.add_argument("--attempt")
    p.add_argument("--proof",type=Path)
    a=p.parse_args()
    if a.mode=="live-check":
        validate_all({name:json.loads((a.directory/(name+".json")).read_bytes()) for name in NAMES},"https://carvista.jp")
        print("Supplemental live reports pass; not the full production verification.")
        return
    check(all((a.receipt,a.workflow_sha,a.run_id,a.attempt,a.proof)),"missing same-run arguments")
    proof=build_proof(a.directory,a.receipt,a.workflow_sha,a.run_id,a.attempt,"http://127.0.0.1:4182")
    if a.mode=="write":
        a.proof.write_text(json.dumps(proof,separators=(",",":"))+"\n")
    else:
        check(json.loads(a.proof.read_bytes())==proof,"supplemental receipt identity mismatch")
    print("Supplemental report binding checked; protected environment remains required.")


if __name__=="__main__":
    try:
        main()
    except (ValueError,KeyError,TypeError,OSError) as error:
        print("BLOCKED: "+str(error),file=sys.stderr)
        sys.exit(1)
