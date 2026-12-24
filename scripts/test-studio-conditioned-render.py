#!/usr/bin/env python3
"""Negative regression tests using the exact independently approved artifact."""
import importlib.util, io, pathlib, sys, tempfile, types, unittest, zipfile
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
