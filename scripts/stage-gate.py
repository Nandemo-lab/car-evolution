#!/usr/bin/env python3
"""Isolated-only CarVista package preservation and SEO/route comparison.

Never use an unverified baseline or mutate the raw review stage. No network,
deployment or indexing actions. The overlay is a separate review artifact;
approval cannot be granted by this script.
"""
import argparse, collections, hashlib, json, os, pathlib, re, shutil, sys, tempfile
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

BASES = {
    "V14": ("391c0813e8c10af75e7298bd25c0e338e11e6a04", "bdd42a1cf1b8da3c3af78798a43319691170233909bee21c5ab3b36ff3bdbd27", 1596),
    "V17": ("de64090f01a3f55bc449d6ba1bad2280bf117dc6", "4e05841e3c477ae40494e6580a445e918327977d953ebeada434df9e7f335775", 1638),
}
CANON = "https://carvista.jp"
PATH_DIGEST = "98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6"
LOCK_DIGEST = "4b2c34129d0c6df155f4eba471eeaad9c86e5ca94ec85fcd610a6c35c0e738c5"
MANIFEST = "phase-n-release-manifest.json"
OFFICIAL_HOSTS = ('toyota.jp', 'global.toyota', 'honda.co.jp', 'global.honda', 'nissan.co.jp', 'nissannews.com', 'subaru.jp', 'subaru.co.jp', 'suzuki.co.jp', 'daihatsu.co.jp', 'mazda.co.jp', 'newsroom.mazda.com', 'mitsubishi-motors.co.jp', 'mitsubishi-motors.com')
SEO_NAMES = {'description', 'keywords', 'robots', 'googlebot', 'bingbot', 'author'}
def require(value, message):
    if not value: raise ValueError(message)
def sha(data): return hashlib.sha256(data).hexdigest()
def inventory(root):
    inv={}
    for p in root.rglob('*'):
        require(not p.is_symlink(), f'Unexpected symlink: {p}')
        if p.is_file() and p.name != MANIFEST:
            name=p.relative_to(root).as_posix()
            inv[name]=(p.stat().st_size,sha(p.read_bytes()))
    return inv
def payload(inv):
    h=hashlib.sha256()
    for name in sorted(inv,key=lambda p:pathlib.PurePosixPath(p).parts):
        size,s=inv[name];h.update(f'{name}\t{size}\t{s}\n'.encode())
    return h.hexdigest()
def paths(root):
    entries = ET.parse(root/'sitemap.xml').findall('.//{*}loc')
    values=[]
    for elem in entries:
        u=urlsplit(elem.text or '')
        require(u.scheme=='https' and u.netloc=='carvista.jp' and not u.query and not u.fragment, f'Unexpected sitemap entry {elem.text}')
        values.append(u.path)
    require(len(values)==1018 and len(set(values))==1018, 'Expected exact 1018 distinct sitemap paths')
    require(sha(('\n'.join(sorted(values))+'\n').encode())==PATH_DIGEST,'Frozen 1018 path digest mismatch')
    return values
def rel(p): return 'index.html' if p=='/' else p.lstrip('/')
def manifest(root,src,public):
    m=json.loads((root/MANIFEST).read_text())
    require(m['candidateSha']==src,'Manifest does not bind exact requested source')
    require(m['approvalState']=='OWNER_APPROVAL_REQUIRED' and m['publicationPerformed'] is False and m['indexingPerformed'] is False,'Unsafe manifest approval/publication/indexing state')
    require(m['releaseType']=='production-repair' and m['liveUrlCount']==m['stagedUrlCount']==1018 and m['addedUrlCount']==0 and m['deferredUrlCount']==25 and m['deferredRedirects']==0,'Manifest counts changed')
    hold=m['deferredWithoutRedirect']
    require(len(set(hold))==25 and not set(hold)&set(public),'Held route leakage')
    require(set(x['path'] for x in m['evidence'])==set(public),'Manifest evidence path mismatch')
    return m
class Document(HTMLParser):
    def __init__(self,html,path):
        super().__init__(convert_charrefs=True);self.path=path
        self.meta=collections.Counter();self.official=collections.Counter();self.ads=collections.Counter();self.canon=[]
        self.titles=[];self.structured=collections.Counter();self.in_title=False;self.ld=None;self.head=False
        self.srcs=[];self.deferred=set();self.feed(html);self.close()
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if tag=='head': self.head=True
        if tag=='title' and self.head: self.in_title=True;self.titles.append('')
        if tag=='meta':
            name=(d.get('name') or d.get('property') or d.get('itemprop') or '').lower()
            if name in SEO_NAMES or name.startswith(('og:', 'twitter:')):
                self.meta[(name,d.get('content') or '')]+=1
        if tag=='link' and 'canonical' in (d.get('rel') or '').lower().split():self.canon.append(d.get('href'))
        if tag=='script' and (d.get('type') or '').lower()=='application/ld+json':self.ld=''
        if tag=='a':
            href=d.get('href')
            if href:
                u=urlsplit(urljoin(CANON+self.path,href));host=(u.hostname or '').lower()
                if any(host==h or host.endswith('.'+h) for h in OFFICIAL_HOSTS):self.official[href]+=1
                if host=='a8.net' or host.endswith('.a8.net'):self.ads[href]+=1
                if host=='carvista.jp':self.deferred.add(u.path)
        if tag in ('img','script','source','link'):
            href=d.get('src') or (d.get('href') if tag=='link' and (d.get('rel') or '').lower() not in ('canonical','alternate','dns-prefetch','preconnect') else None)
            if href:
                u=urlsplit(urljoin(CANON+self.path,href))
                if u.hostname=='carvista.jp' and u.path not in ('/',self.path) and re.search(r'\.(?:js|mjs|css|png|webp|jpe?g|avif|svg|ico|woff2?|ttf|otf|json)$',u.path,re.I):
                    self.srcs.append(rel(u.path))
    def handle_endtag(self,tag):
        if tag=='head':self.head=False
        if tag=='title':self.in_title=False
        if tag=='script' and self.ld is not None:
            try: normalized=json.dumps(json.loads(self.ld),sort_keys=True,ensure_ascii=False,separators=(',',':'))
            except ValueError: normalized=self.ld.strip()
            self.structured[normalized]+=1;self.ld=None
    def handle_data(self,data):
        if self.in_title:self.titles[-1]+=data
        if self.ld is not None:self.ld+=data
def compare(base,stage,public,held):
    result={"public":len(public),"canonicalFailures":[],"metaDrift":[],"officialLinksLost":[],"staticAdDrift":[],"missingLocalReferences":[],"heldLinks":[]}
    for p in public:
        a=Document((base/rel(p)).read_text(),p);b=Document((stage/rel(p)).read_text(),p)
        if b.canon != [CANON+p] or any(k[0] in ('robots','googlebot','bingbot') and 'noindex' in k[1].lower() for k in b.meta):
            result['canonicalFailures'].append(p)
        diff=[]
        if a.titles!=b.titles:diff.append('title')
        if a.meta!=b.meta:diff.append('meta')
        if a.structured!=b.structured:diff.append('JSON-LD')
        if diff:result['metaDrift'].append({'path':p,'fields':diff})
        lost=a.official-b.official
        if lost:result['officialLinksLost'].append({'path':p,'count':sum(lost.values())})
        if a.ads!=b.ads:result['staticAdDrift'].append({'path':p,'before':sum(a.ads.values()),'after':sum(b.ads.values())})
        missing=sorted({s for s in b.srcs if not (stage/s).is_file()})
        if missing:result['missingLocalReferences'].append({'path':p,'files':missing})
        leakage=sorted(b.deferred & held)
        if leakage:result['heldLinks'].append({'path':p,'held':leakage})
    result['pass']=all(not result[k] for k in ('canonicalFailures','metaDrift','officialLinksLost','staticAdDrift','missingLocalReferences','heldLinks'))
    return result
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--baseline',required=True,type=pathlib.Path);p.add_argument('--baseline-version',required=True,choices=BASES.keys());p.add_argument('--stage',required=True,type=pathlib.Path);p.add_argument('--output',required=True,type=pathlib.Path);p.add_argument('--locks',required=True,type=pathlib.Path);p.add_argument('--candidate-sha',required=True);p.add_argument('--report',required=True,type=pathlib.Path)
    a=p.parse_args()
    report={'releaseAllowed':False,'publicationPerformed':False,'indexingPerformed':False,'mode':'isolated-only','baselineVersion':a.baseline_version,'candidateSha':a.candidate_sha,'pass':False}
    try:
        require(re.fullmatch(r'[0-9a-f]{40}',a.candidate_sha),'Candidate SHA must be immutable full commit SHA')
        A,B,C=map(pathlib.Path.resolve,(a.baseline,a.stage,a.output))
        require(len({A,B,C})==3 and all(x not in y.parents for x in (A,B,C) for y in (A,B,C) if x!=y),'Stages must be disjoint trees')
        require(A.is_dir() and B.is_dir() and not C.exists(),'Both inputs must exist and output is newly created')
        ref,digest,count=BASES[a.baseline_version]
        before,raw=inventory(A),inventory(B)
        report.update(baselineSourceSha=ref,baselinePayload=payload(before),candidateRawPayload=payload(raw),baselineFiles=len(before),candidateRawFiles=len(raw))
        require(len(before)==count and payload(before)==digest,'Baseline is not exact approved/isolated package')
        pub=paths(A);require(paths(B)==pub and (A/'sitemap.xml').read_bytes()==(B/'sitemap.xml').read_bytes(),'Candidate sitemap is not byte-identical to baseline')
        base_manifest=manifest(A,ref,pub);raw_manifest=manifest(B,a.candidate_sha,pub)
        held=set(base_manifest['deferredWithoutRedirect']);require(set(raw_manifest['deferredWithoutRedirect'])==held,'25 held path set drift')
        lock_obj=json.loads(a.locks.read_text())
        lock_rows=lock_obj.get('lockReview') if isinstance(lock_obj,dict) else lock_obj
        lock_paths=[r['path'] for r in lock_rows]
        require(len(lock_paths)==27 and len(set(lock_paths))==27 and set(lock_paths)<=set(pub),'Bad SEO lock set')
        require(sha(('\n'.join(sorted(lock_paths))+'\n').encode())==LOCK_DIGEST,'Exact 27-path SEO lock set drift')
        new_html={n for n in raw if n.endswith('.html')};old_html={n for n in before if n.endswith('.html')}
        require(new_html==old_html=={rel(x) for x in pub}|{'404.html'},'Unexpected public or support HTML inventory change')
        drift=sorted(n for n in before if not n.endswith('.html') and n in raw and before[n]!=raw[n])
        missing=sorted(set(before)-set(raw))
        report.update(sitemapByteExact=True,publicPaths=len(pub),heldPaths=len(held),sameNameAssetDrift=drift,missingBaselineAssets=missing)
        require(not drift,'Same-name static asset drift: '+', '.join(drift[:10]))
        # Old content-addressed JS/CSS may be absent in the new Vite bundle. Keep exact
        # copies for protected HTML; all other missing files are unexpected.
        require(all(n.startswith('assets/') and n.endswith(('.js','.css')) for n in missing),'Unexpected baseline asset removal')
        raw_seo=compare(A,B,pub,held);report['rawReview']=raw_seo
        # Copy via hard links for efficiency, then replace links atomically. Do not
        # edit file contents through a hard link or touch baseline/raw stage.
        C.parent.mkdir(parents=True,exist_ok=True);shutil.copytree(B,C,copy_function=os.link)
        replaced=[]
        for n in missing:
            t=C/n;t.parent.mkdir(parents=True,exist_ok=True);os.link(A/n,t)
        for pth in lock_paths:
            n=rel(pth)
            if before[n]!=raw[n]:
                t=C/n;tmp=t.with_name(t.name+'.protected.tmp');os.link(A/n,tmp);os.replace(tmp,t);replaced.append(pth)
        final=inventory(C)
        require(all(final[rel(pth)]==before[rel(pth)] for pth in lock_paths),'Protected HTML not byte-identical')
        require(all(final[n]==v for n,v in before.items() if not n.endswith('.html')),'Original static bytes not preserved')
        require(inventory(A)==before and inventory(B)==raw,'Input stage changed')
        final_seo=compare(A,C,pub,held)
        # Mark the overlay distinctly from the source build. Manifest's evidence of
        # raw pre-filter link removals is retained, not misrepresented as overlay evidence.
        overlay_manifest={**raw_manifest,"releaseAllowed":False,"protectionOverlay":{"baselineSourceSha":ref,"baselineVersion":a.baseline_version,"baselinePayload":digest,"rawCandidatePayload":payload(raw),"overlayPayload":payload(final),"lockCount":27,"restoredPaths":replaced,"retainedAssets":missing,"rawManifestEvidence":True}}
        tmp=C/(MANIFEST+'.tmp');tmp.write_text(json.dumps(overlay_manifest,ensure_ascii=False,indent=2)+'\n');os.replace(tmp,C/MANIFEST)
        report.update(protectedCount=27,protectedByteExact=True,protectedReplacements=replaced,baselineStaticByteExact=True,retainedBaselineAssets=missing,overlayPayload=payload(final),overlayFiles=len(final),overlaySEO=final_seo,rawInputUnchanged=True,pass_=final_seo['pass'])
        report['pass']=final_seo['pass'];report.pop('pass_')
        if not report['pass']: report['error']='SEO, ad, official-link, or local-reference preservation drift; HOLD'
    except Exception as exc:
        report['error']=str(exc)
    finally:
        a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
        print(json.dumps({k:v for k,v in report.items() if k not in ('rawReview','overlaySEO','retainedBaselineAssets','missingBaselineAssets')},ensure_ascii=False)[:8000],flush=True)
    return 0 if report['pass'] else 1
if __name__=='__main__': sys.exit(main())
