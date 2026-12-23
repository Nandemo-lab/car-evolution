#!/usr/bin/env python3
"""Offline reference derivation from the exact verified production artifact, never from a candidate."""
import argparse,base64,hashlib,io,json,pathlib,zipfile,zlib
from PIL import Image
from studio_floor_guard import load_floor,require,sha
from studio_render_compare import sharpness
p=argparse.ArgumentParser();p.add_argument('artifact',type=pathlib.Path);p.add_argument('floor',type=pathlib.Path);p.add_argument('lock',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);a=p.parse_args()
_,l=load_floor(a.floor,a.lock)
require(sha(a.artifact.read_bytes())==l['artifactSha256'],'wrong production screenshot artifact')
rows={}
with zipfile.ZipFile(a.artifact) as z:
 for k,v in l['renders'].items():
  t,s,w=k.split('/');raw=z.read(f'{t}-screenshots/{s}-{w}.png')
  require(sha(raw)==v['originalPngSha256'],'reference PNG hash mismatch '+k)
  im=Image.open(io.BytesIO(raw)).convert('RGB');ww,hh=v['size']
  positions=[(0,0)]
  if t=='hero' and w=='1440':
   x=im.width-ww;positions=[(xx,yy) for xx in range(max(0,x-5),x+1) for yy in range(im.height-hh+1)]
  found=None
  for x,y in positions:
   crop=im.crop((x,y,x+ww,y+hh))
   if crop.resize((24,18),Image.Resampling.BOX).tobytes()==base64.b64decode(v['pixels']):
    found=crop;break
  require(found is not None,'reference crop could not reproduce approved visual lock '+k)
  gray=found.convert('L').resize((48,36),Image.Resampling.BOX).tobytes()
  rows[k]={'png':v['originalPngSha256'],'gray':base64.b64encode(zlib.compress(gray,9)).decode(),'edge':round(sharpness(found),6)}
a.output.write_text(json.dumps({'schema':1,'artifactSha256':l['artifactSha256'],'renders':rows},sort_keys=True,separators=(',',':'))+'\n')
print(len(rows),sha(a.output.read_bytes()),a.output.stat().st_size)
