#!/usr/bin/env python3
"""Read-only public HTML capture. Fetch only sitemap URL documents, no JS/assets."""
from pathlib import Path
from urllib.parse import urlparse, unquote
from xml.etree import ElementTree as ET
import concurrent.futures, json, subprocess, time
ROOT=Path(__file__).resolve().parent
SITEMAP=ROOT/'sitemap.xml'
urls=list(dict.fromkeys(e.text for e in ET.parse(SITEMAP).iter() if e.tag.endswith('loc')))
assert len(urls)==1018, len(urls)
def relpath(url):
    p=urlparse(url)
    assert p.scheme=='https' and p.netloc=='carvista.jp' and not p.query
    result=Path(unquote(p.path).lstrip('/') or 'index.html')
    assert '..' not in result.parts
    return result
for url in urls: (ROOT/'raw'/relpath(url)).parent.mkdir(parents=True,exist_ok=True)
def download(url):
    p=ROOT/'raw'/relpath(url)
    if p.exists() and p.stat().st_size>0: return {'url':url,'file':str(p.relative_to(ROOT)),'status':'200_reused','bytes':p.stat().st_size,'attempts':0}
    tmp=p.with_suffix('.html.part')
    for attempt in range(1,3):
        try:
            result=subprocess.run(['curl','-sS','-L','--fail','--connect-timeout','10','--max-time','25','--user-agent','CarVista-OWNER-HTML-Audit/1.0 (single document; no assets)','-w','%{http_code}\t%{content_type}\t%{url_effective}','-o',str(tmp),url],capture_output=True,text=True,timeout=29)
            parts=result.stdout.split('\t')
            if result.returncode==0 and len(parts)==3 and parts[0]=='200' and parts[2]==url and tmp.exists() and 'text/html' in parts[1]:
                tmp.replace(p)
                return {'url':url,'file':str(p.relative_to(ROOT)),'status':'200','bytes':p.stat().st_size,'attempts':attempt}
            error=(result.stdout+' '+result.stderr).strip()[:250]
        except Exception as e: error=str(e)[:250]
        tmp.unlink(missing_ok=True)
        if attempt<2: time.sleep(2)
    return {'url':url,'file':str(p.relative_to(ROOT)),'status':'failed','bytes':0,'attempts':2,'error':error}
if __name__=='__main__':
    start=time.time(); count=0; ok=0
    with (ROOT/'fetch-results.jsonl').open('w',encoding='utf-8',buffering=1) as log:
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            for result in pool.map(download,urls):
                log.write(json.dumps(result,ensure_ascii=False)+'\n'); count+=1; ok+=result['status'].startswith('200')
                if count%20==0 or count==len(urls): print(f'{count}/{len(urls)} success {ok}; elapsed {time.time()-start:.0f}s',flush=True)
    print('COMPLETE',count,ok,flush=True)
