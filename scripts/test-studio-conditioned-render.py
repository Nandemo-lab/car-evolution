#!/usr/bin/env python3
"""Negative regression tests using the exact independently approved artifact."""
import base64, importlib.util, io, json, pathlib, sys, tempfile, types, unittest, zipfile, zlib
from PIL import Image, ImageDraw, ImageFilter
spec=importlib.util.spec_from_file_location('paired',pathlib.Path(__file__).with_name('verify-studio-conditioned-render.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Guard(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  artifact=ARTIFACT
  assert m.sha(artifact.read_bytes())=='9d1c3c23c845fe2727008fc316da0b92e834f5bbde508c8050bb9792724c2fdd'
  with zipfile.ZipFile(artifact) as z:
   cls.im=Image.open(io.BytesIO(z.read('catalogue-screenshots/n-box-375.png'))).convert('RGB')
  w,h=cls.im.size;cls.data={'r':[0,0,w,h],'img':[0,0,w,h],'fit':'contain'}
 def test_identity(self):
  self.assertEqual(m.compare_pair((self.im,self.data),(self.im,self.data))['mean'],0)
 def reject(self,im,data=None):
  with self.assertRaises(ValueError):m.compare_pair((self.im,self.data),(im,data or self.data))
 def test_blank(self):self.reject(Image.new('RGB',self.im.size,'black'))
 def test_blur(self):self.reject(self.im.filter(ImageFilter.GaussianBlur(4)))
 def test_local_patch(self):
  im=self.im.copy(); w,h=im.size;ImageDraw.Draw(im).rectangle((w//2,h//3,w//2+30,h//3+30),fill='black');self.reject(im)
 def test_geometry(self):
  w,h=self.im.size;self.reject(self.im,{**self.data,'img':[3,0,w,h]})
 def test_fit(self):self.reject(self.im,{**self.data,'fit':'cover'})
 def test_historical_hero_crop_provenance(self):
  root=pathlib.Path(__file__).parent.parent/'docs/operations'
  lock=json.loads((root/'studio-catalogue-visual-lock-20261224.json').read_text())
  detail=json.loads((root/'studio-catalogue-detail-lock-20261224.json').read_text())
  checked=0
  with zipfile.ZipFile(ARTIFACT) as z:
   for key,ref in lock['renders'].items():
    if not key.startswith('hero/'):continue
    _,slug,width=key.split('/');raw=z.read(f'hero-screenshots/{slug}-{width}.png')
    self.assertEqual(m.sha(raw),ref['originalPngSha256'],key)
    with Image.open(io.BytesIO(raw)) as im:
     im=im.convert('RGB');w,h=ref['size'];left=0 if width=='390' else im.width-w
     art=im.crop((left,0,left+w,h))
     self.assertEqual(art.resize((24,18),Image.Resampling.BOX).tobytes(),base64.b64decode(ref['pixels']),key)
     self.assertEqual(art.convert('L').resize((48,36),Image.Resampling.BOX).tobytes(),zlib.decompress(base64.b64decode(detail['renders'][key]['gray'])),key)
    checked+=1
  self.assertEqual(checked,86)
 def test_atomic_partial_checkpoint(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=pathlib.Path(tmp)/'check.json'
   m.write_json_atomic(p,{'complete':False,'releaseAllowed':False,'rows':1})
   m.write_json_atomic(p,{'complete':False,'releaseAllowed':False,'rows':2})
   self.assertEqual(json.loads(p.read_text()),{'complete':False,'releaseAllowed':False,'rows':2})
   self.assertFalse(p.with_suffix('.json.tmp').exists())
 def test_http_lock_tampering(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=pathlib.Path(tmp)/'http.json';p.write_text('{}')
   with self.assertRaisesRegex(ValueError,'HTTP lock changed'):m.reference_inventory(types.SimpleNamespace(http=p),{})
 def test_visibility_tampering(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=pathlib.Path(tmp)/'visibility.js';p.write_text('malicious')
   lock=pathlib.Path(__file__).parent.parent/'docs/operations/studio-catalogue-http-lock-20261224.json'
   with self.assertRaisesRegex(ValueError,'visibility script changed'):m.reference_inventory(types.SimpleNamespace(http=lock,reference_visibility=p),{})
if __name__=='__main__':
 ARTIFACT=pathlib.Path(sys.argv.pop(1))
 unittest.main()
