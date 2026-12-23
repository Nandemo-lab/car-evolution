#!/usr/bin/env python3
"""Exact-C baseline receipt + preserved 27 locks/input assets, no production IO."""
from pathlib import Path
import argparse, hashlib, json, os, re, shutil, subprocess, tempfile
C='f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b'
TREE='bc90947140c0fbca6a02dca6e2c7f5faf5b4b444'
def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for data in iter(lambda:f.read(1024*1024),b''):h.update(data)
    return h.hexdigest()
def inventory(root):
    if not root.is_dir():raise RuntimeError('missing output directory')
    inv={}
    for f in sorted(root.rglob('*')):
        if f.is_symlink():raise RuntimeError('symlink not allowed in package')
        if f.is_file():
            rel=f.relative_to(root).as_posix()
            inv[rel]={'size':f.stat().st_size,'sha256':sha(f)}
    return inv
def digest(inv):
    return hashlib.sha256(''.join(f'{k}\t{v["size"]}\t{v["sha256"]}\n' for k,v in sorted(inv.items())).encode()).hexdigest()
def jdump(path,val):path.write_text(json.dumps(val,ensure_ascii=False,indent=2)+'\n')
def create_baseline_receipt(checkout,dist,receipt):
    def git(*a):return subprocess.check_output(['git','-C',str(checkout),*a],text=True).strip()
    if git('rev-parse','HEAD')!=C or git('rev-parse','HEAD^{tree}')!=TREE or git('status','--porcelain','--untracked-files=no'):
        raise RuntimeError('exact clean C source required')
    if not dist.resolve().is_relative_to(checkout.resolve()) or receipt.resolve().is_relative_to(dist.resolve()):
        raise RuntimeError('dist must be isolated checkout child and receipt outside dist')
    inv=inventory(dist)
    if len([p for p in inv if p.endswith('.html')])<1018 or 'sitemap.xml' not in inv:
        raise RuntimeError('incomplete exact-C output')
    if receipt.exists():raise RuntimeError('refusing receipt overwrite')
    jdump(receipt,{'C':C,'tree':TREE,'provenance':'local git exact approved catalogue checkout; composed V17+approved catalogue package verified independently against official payload','digest':digest(inv),'files':inv,'releaseAllowed':False})
def copy_exact(src,dest):
    dest.parent.mkdir(parents=True,exist_ok=True)
    fd,tmp=tempfile.mkstemp(dir=dest.parent,prefix='.preserve-')
    os.close(fd)
    try:shutil.copyfile(src,tmp);os.replace(tmp,dest)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
def verify(baseline, receipt_path, stage, locks,report,preview):
    if baseline.resolve()==stage.resolve() or baseline.resolve().is_relative_to(stage.resolve()) or stage.resolve().is_relative_to(baseline.resolve()):
        raise RuntimeError('baseline and candidate must not overlap')
    receipt=json.loads(receipt_path.read_text()); old=inventory(baseline); new=inventory(stage)
    if receipt.get('C')!=C or receipt.get('tree')!=TREE or receipt.get('files')!=old or receipt.get('digest')!=digest(old):
        raise RuntimeError('baseline provenance/hash mismatch')
    if old.get('sitemap.xml')!=new.get('sitemap.xml'):raise RuntimeError('sitemap binary drift')
    if sorted(k for k in old if k.endswith('.html'))!=sorted(k for k in new if k.endswith('.html')):raise RuntimeError('HTML route inventory drift')
    paths=[r['path'].lstrip('/') for r in json.loads(locks.read_text())['lockReview']]
    if len(set(paths))!=27:raise RuntimeError('expected 27 SEO locks')
    mutable_html=[k for k in old if k.endswith('.html') and old[k]!=new[k]]
    old_assets=[k for k in old if not k.endswith('.html')]
    altered=[k for k in old_assets if k in new and old[k]!=new[k]]
    if altered:raise RuntimeError('existing unversioned or same-name static assets changed: '+', '.join(altered[:8]))
    missing=[k for k in old_assets if k not in new]
    if any(not re.fullmatch(r'assets/[\w.-]+\.(js|css)',k) for k in missing):
        raise RuntimeError('old non-hashed static asset missing')
    for name in paths:
        if name not in old or name not in new:raise RuntimeError('protected path missing: '+name)
    for name in missing:copy_exact(baseline/name,stage/name)
    changed=[name for name in paths if old[name]!=new[name]]
    if not preview:
        for name in changed:copy_exact(baseline/name,stage/name)
    final=inventory(stage)
    if any(final[n]!=old[n] for n in old_assets):raise RuntimeError('baseline asset failed preservation')
    if not preview and any(final[n]!=old[n] for n in paths):raise RuntimeError('protected route restore failed')
    jdump(report,{'baseC':C,'baselineDigest':digest(old),'candidateDigest':digest(final),'releaseAllowed':False,'previewOnlyLocks':preview,'routeSetPreserved':True,'sitemapByteExact':True,'oldNonHTMLAssetsByteExact':True,'lockedPages':27,'lockedPagesChangedBeforeRestoration':changed,'lockedPagesRestored':[] if preview else changed,'missingHashedAssetsRetained':missing,'htmlChangedBeforeRestoration':len(mutable_html),'lockStatus':'PREVIEW_ONLY' if preview else 'BYTE_EXACT'})
if __name__=='__main__':
    a=argparse.ArgumentParser(); sub=a.add_subparsers(dest='cmd',required=True)
    b=sub.add_parser('baseline-receipt');b.add_argument('--checkout',required=True,type=Path);b.add_argument('--dist',required=True,type=Path);b.add_argument('--receipt',required=True,type=Path)
    v=sub.add_parser('verify');v.add_argument('--baseline',required=True,type=Path);v.add_argument('--receipt',required=True,type=Path);v.add_argument('--stage',required=True,type=Path);v.add_argument('--locks',required=True,type=Path);v.add_argument('--report',required=True,type=Path);v.add_argument('--preview-only-locks',action='store_true')
    x=a.parse_args()
    if x.cmd=='baseline-receipt':create_baseline_receipt(x.checkout,x.dist,x.receipt)
    else:verify(x.baseline,x.receipt,x.stage,x.locks,x.report,x.preview_only_locks)
