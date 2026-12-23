"""Local-only vehicle design overlay. Never overwrite a source or distribution.
Requires immutable staged HERITAGE V15 with current vehicle styling on VOXY.
This prototype does not lift SEO observation locks or create release payloads.
"""
from pathlib import Path
import argparse,hashlib,json,re
def digest(x):return hashlib.sha256(x).hexdigest()
def main():
 a=argparse.ArgumentParser();a.add_argument('--stage',type=Path,required=True);a.add_argument('--output',type=Path,required=True);args=a.parse_args()
 stage=args.stage.resolve();out=args.output.resolve()
 if stage==out or stage in out.parents or out.exists():raise SystemExit('fresh separate output required')
 ref=(stage/'cars/voxy.html').read_text()
 style=re.search(r'<style data-cv-ux-style="20261222">.*?</style>',ref,re.S).group()
 runtime=re.search(r'<script data-cv-ux-vehicle-runtime>.*?</script>',ref,re.S).group()
 files=sorted((stage/'cars').glob('*.html'));assert len(files)==43
 out.mkdir(parents=True);(out/'cars').mkdir()
 rows=[]
 for f in files:
  raw=f.read_bytes();s=raw.decode();legacy='<main id="car-page">' in s
  if legacy:
   assert s.count('<main id="car-page">')==1 and s.count('<body>')==1
   assert s.count('<style data-cv-hero-presentation="20261223">')==1
   assert s.count('</body>')==1
   n=s.replace('<body>','<body data-cv-adventure>',1).replace('<main id="car-page">','<main data-cv-ux="vehicle" id="car-page">',1).replace('<style data-cv-hero-presentation="20261223">',style+'\n<style data-cv-hero-presentation="20261223">',1).replace('</body>',runtime+'\n</body>',1)
   reversed=n.replace(runtime+'\n','',1).replace(style+'\n','',1).replace('<body data-cv-adventure>','<body>',1).replace('<main data-cv-ux="vehicle" id="car-page">','<main id="car-page">',1)
   assert reversed==s
   (out/'cars'/f.name).write_bytes(n.encode())
  else:
   assert '<main data-cv-ux="vehicle" id="car-page">' in s
   n=s
  rows.append({'slug':f.stem,'legacy':legacy,'source_sha256':digest(raw),'preview_sha256':digest(n.encode()),'exact_inverse':True})
 assert sum(x['legacy'] for x in rows)==23
 (out/'vehicle-design-ledger.json').write_text(json.dumps({'releaseAllowed':False,'prototypeOnly':True,'count':len(rows),'protectedLegacyPrototypes':23,'rows':rows},indent=2))
 print('43 vehicles, 23 separate overlay files, source untouched')
if __name__=='__main__':main()
