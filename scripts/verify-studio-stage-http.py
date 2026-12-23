"""Read-only loopback HTTP check of all retained public URLs and stage assets."""
import pathlib,sys,json,hashlib,concurrent.futures,urllib.request,urllib.parse,xml.etree.ElementTree as ET
stage=pathlib.Path(sys.argv[1]);origin=sys.argv[2];out=pathlib.Path(sys.argv[3])
urls=[urllib.parse.urlsplit(x.text).path for x in ET.parse(stage/'sitemap.xml').getroot().iter() if x.tag.endswith('}loc')]
assert len(urls)==1018 and len(set(urls))==1018
paths=set(urls)
for p in stage.rglob('*'):
 if p.is_file() and p.suffix!='.html' and p.name not in ('phase-n-release-manifest.json','_redirects'):
  paths.add('/'+p.relative_to(stage).as_posix())
def check(path):
 f=stage/('index.html' if path=='/' else path.lstrip('/'))
 try:
  expected=f.read_bytes()
  with urllib.request.urlopen(origin+urllib.parse.quote(path,safe="/-._~"),timeout=20) as r:
   actual=r.read();return [path,r.status,len(actual),hashlib.sha256(actual).hexdigest(),actual==expected]
 except Exception as e:return [path,0,0,str(e),False]
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:rows=list(pool.map(check,sorted(paths)))
bad=[r for r in rows if not r[-1] or r[1]!=200]
report={'pass':not bad,'publicUrls':len(urls),'observations':len(rows),'failures':bad,'externalRequests':0,'publicationPerformed':False}
out.write_text(json.dumps(report,indent=2)+'\n');print(report)
assert not bad
