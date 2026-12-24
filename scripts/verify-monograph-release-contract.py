#!/usr/bin/env python3
"""Credential-free admission of exact approved packages. Never a production writer."""
import argparse,hashlib,importlib.util,json,subprocess,pathlib
P=pathlib.Path
def require(ok,msg):
 if not ok:raise SystemExit('HOLD: '+msg)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def load(p):return json.loads(p.read_text())
spec=importlib.util.spec_from_file_location('compose',P(__file__).with_name('compose-monograph-protected-stage.py'))
comp=importlib.util.module_from_spec(spec);spec.loader.exec_module(comp)
def main(a):
 expected={'C':(1686,'880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659'),'bridge':(1851,'66973902a655cc341387486c6583d49d1a12261af81878a097a244f402fde322'),'final':(1851,'003e8ada28d0e38904d0f47c4ec3a7e5e455038ad7a6318bf6401e65e1108906')}
 inventories={k:comp.inventory(p) for k,p in [('C',a.baseline),('bridge',a.bridge),('final',a.final)]}
 require(all((len(v),comp.payload(v))==expected[k] for k,v in inventories.items()),'exact payload drift')
 c,b,f=(inventories[k] for k in ('C','bridge','final'))
 require(all(b.get(p)==v for p,v in c.items()) and set(b)==set(f) and all(f[p]==v for p,v in b.items() if not p.endswith('.html')),'rollback safety')
 require(all(not(p/'phase-n-release-manifest.json').exists() for p in (a.baseline,a.bridge,a.final)),'private manifest exposure')
 ref=a.preview.resolve()
 if (ref.parent/'.git').exists():
  require(subprocess.check_output(['git','-C',str(ref.parent),'rev-parse','HEAD'],text=True).strip()=='fa21c1e037106b2171c8dd45d9cdb9f4e6a49d42','reference commit')
  require(not subprocess.check_output(['git','-C',str(ref.parent),'status','--porcelain'],text=True).strip(),'reference dirty')
 ref_rows=[]
 for p in sorted(ref.rglob('*')):
  require(not p.is_symlink(),'reference symlink')
  if p.is_file():ref_rows.append([p.relative_to(ref).as_posix(),p.stat().st_size,sha(p)])
 require(hashlib.sha256(json.dumps(ref_rows,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()=='9ad0aeb9694add15c5fc517c694dd83767ba6dd9f4ffa3ee02d1a6aac9f44096','independent approved reference digest mismatch')
 require(sha(a.floor)=='4ae8837d8f387e2c66d79c2a49ae8ba32f97453446f81e70c4b6172dd00e572e','old floor drift')
 require(sha(a.config)==a.config_sha=='5671b9f62634754f9ed74a321fb87bc5cc1fb337c7bbc2ae9196b25b3d0ffcc3','config drift')
 config=load(a.config);require(config['name']=='carvista-static' and config['compatibility_date']=='2026-11-04' and config['workers_dev'] is False and config['preview_urls'] is False and config['assets']=={'directory':'./dist','html_handling':'none','not_found_handling':'404-page'} and 'routes' not in config,'config semantics')
 require(a.art.is_file(),'art observations unavailable')
 rows=[json.loads(x) for x in a.art.read_text().splitlines()]
 floor=load(a.floor);keys=lambda r:(r['kind'],r['width'],r['dpr'],r['js'],r['slug'],r['sample'])
 expected_keys={(k,w,d,j,s,i) for k in ('catalogue','detail') for w,d in [(375,1),(390,1),(430,1),(1440,1),(390,2),(390,3)] for j in (False,True) for s in floor['vehicles'] for i in (0,1)}
 require(len({keys(r) for r in rows})==len(rows) and all(keys(r) in expected_keys for r in rows),'duplicate or unknown art observations')
 for r in rows:
  if r['passed'] is not True:continue
  a0,b0=r.get('reference',{}),r.get('candidate',{})
  correct='none' if r['kind']=='catalogue' else 'brightness(1.19) contrast(0.94)'
  require(a0.get('src')==b0.get('src')==floor['vehicles'][r['slug']]['image'] and a0.get('filter')==b0.get('filter')==correct and all(a0.get(k) is True and b0.get(k) is True for k in ('valid','hit','decoded')),'art row lacks real source/render evidence')
  require(0<=r.get('mae',999)<=1 and 0<=r.get('geometry',999)<=1 and 0<=r.get('aspectError',999)<=.015 and 0<=r.get('localRGB',999)<=18 and 0<=r.get('localGray',999)<=17 and .80<=r.get('edgeRatio',0)<=1.35,'art row metrics exceed limits')
 passed=sum(r['passed'] is True for r in rows)
 missing=len(expected_keys)-len(rows);failed=len(rows)-passed
 if not failed and not missing:
  receipt=a.art.parent/'receipt.json'
  require(receipt.is_file(),'art receipt missing')
  rec=load(receipt)
  require(rec.get('referenceCommit')=='fa21c1e037106b2171c8dd45d9cdb9f4e6a49d42' and rec.get('referenceDigest')=='9ad0aeb9694add15c5fc517c694dd83767ba6dd9f4ffa3ee02d1a6aac9f44096' and rec.get('stageDigest')=='876fe8ea5360800e7a2154db41394229ba527950fbcbfd5471fe0425152c014c' and rec.get('passed')==rec.get('expected')==2064 and rec.get('releaseAllowed') is False,'art receipt binding mismatch')
 result={'payloadsVerified':expected,'referenceCommit':'fa21c1e037106b2171c8dd45d9cdb9f4e6a49d42','oldQualityFloorRetained':True,'configSha256':a.config_sha,'artExpected':len(expected_keys),'artPassed':passed,'artFailed':failed,'artMissing':missing,'releaseAllowed':False,'publicationPerformed':False,'gate':'HOLD' if failed or missing else 'LOCAL_ART_COMPLETE_REMOTE_NOT_PROVEN'}
 a.output.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
 if failed or missing:raise SystemExit(2)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for k in ('baseline','bridge','final','preview','floor','config','art','output'):p.add_argument('--'+k,type=P,required=True)
 p.add_argument('--config-sha',required=True);main(p.parse_args())
