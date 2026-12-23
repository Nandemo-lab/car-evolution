#!/usr/bin/env python3
import unittest, pathlib, tempfile, importlib.util, hashlib, json, copy
ROOT=pathlib.Path(__file__).parent
def load(path):
 s=importlib.util.spec_from_file_location(path.stem,path);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
r=load(ROOT/'asset-first-release.py');a=r.a;f=load(ROOT.parent/'verify-studio-release-floor.py')
A=r.ORIGINAL;B='12345678-1234-1234-1234-123456789abc';C='22345678-1234-1234-1234-123456789abc';X='32345678-1234-1234-1234-123456789abc'
class Safety(unittest.TestCase):
 def setUp(self):
  self.s=dict(original=A,bridgeAttempted=False,candidateAttempted=False,rollbackAttempted=False,bridgeVersion=B,candidateVersion=C,bridgeMessage='b',candidateMessage='c',bridgeConfirmed=False)
  self.attrib=lambda v,m:(v,m) in [(B,'b'),(C,'c')]
 def test_before_bridge(self):self.assertEqual(r.rollback_decision(self.s,A,self.attrib),(A,False))
 def test_foreign(self):
  with self.assertRaises(ValueError):r.rollback_decision(self.s,X,self.attrib)
 def test_bridge(self):
  self.s['bridgeAttempted']=True
  self.assertEqual(r.rollback_decision(self.s,B,self.attrib),(A,True))
 def test_c_requires_b(self):
  self.assertFalse(r.can_publish_candidate(self.s));self.s.update(bridgeAttempted=True,bridgeConfirmed=True);self.assertTrue(r.can_publish_candidate(self.s))
 def test_c_rollback_only_b(self):
  self.s.update(bridgeAttempted=True,bridgeConfirmed=True,candidateAttempted=True)
  self.assertEqual(r.rollback_decision(self.s,C,self.attrib),(B,True))
  self.assertEqual(r.rollback_decision(self.s,B,self.attrib),(B,False))
  with self.assertRaises(ValueError):r.rollback_decision(self.s,A,self.attrib)
 def test_rollback_once(self):
  self.s['rollbackAttempted']=True
  with self.assertRaises(ValueError):r.rollback_decision(self.s,A,self.attrib)
 def test_unattributed_candidate(self):
  self.s.update(bridgeAttempted=True,bridgeConfirmed=True,candidateAttempted=True)
  with self.assertRaises(ValueError):r.rollback_decision(self.s,C,lambda *x:False)
 def test_inventory(self):
  old={('old/'+str(i)):(1,'0'*64) for i in range(1635)};old.update({n:(1,'0'*64) for n in a.CONTRACT['changed']})
  new=dict(old);new.update({n:(2,'1'*64) for n in a.CONTRACT['newFiles']+a.CONTRACT['changed']})
  orig=(a.A,a.B,a.C)
  try:
   a.A=a.live.payload_hash(old);a.C=a.live.payload_hash(new);a.B=''
   bridge=a.check_inventories(old,new);self.assertEqual(len(bridge),1686);self.assertTrue(all(bridge[n]==old[n] for n in old))
   wrong=dict(new);wrong['old/0']=(3,'2'*64);a.C=a.live.payload_hash(wrong)
   with self.assertRaises(ValueError):a.check_inventories(old,wrong)
  finally:a.A,a.B,a.C=orig
class Floor(unittest.TestCase):
 def test_floor_good_then_reverts(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'cars').mkdir();(p/'images').mkdir();floor={'reference':'voxy','approvedSource':'test','approvedPayload':'test','vehicles':{}};cards=[]
   for slug in ['voxy']+['model-'+str(x) for x in range(42)]:
    b=slug.encode();h=hashlib.sha256(b).hexdigest();old='/images/'+slug+'-legacy.webp';new=old if slug=='voxy' else '/images/'+slug+'.webp'
    for name in (old,new):(p/name[1:]).write_bytes(b)
    floor['vehicles'][slug]=dict(image=new,originalImage=old,sha256=h,originalSha256=h)
    cards.append(f'<span data-cv-studio-slug="{slug}"><img src="{new}" alt="{slug}"></span>')
    img=f'<img id="hero-image" src="{old}" alt="{slug}">'
    picture=img if old==new else f'<picture><source srcset="{new}" type="image/webp">{img}</picture>'
    (p/'cars'/f'{slug}.html').write_text(f'<link rel="preload" as="image" href="{new}">{picture}')
   home=p/'index.html';good=''.join(cards);home.write_text(good);self.assertEqual(f.verify(p,floor)['models'],43)
   home.write_text(good.replace('/images/model-0.webp','/images/model-0-legacy.webp'))
   with self.assertRaises(ValueError):f.verify(p,floor)
   home.write_text(good);detail=p/'cars/model-0.html';s=detail.read_text();detail.write_text(s.replace('srcset="/images/model-0.webp"','srcset="/images/model-0-legacy.webp"'))
   with self.assertRaises(ValueError):f.verify(p,floor)
   detail.write_text(s);(p/'images/model-0.webp').write_bytes(b'corrupt')
   with self.assertRaises(ValueError):f.verify(p,floor)
 def test_contract(self):
  floor=json.loads((ROOT.parent.parent/'docs/operations/studio-catalogue-release-floor.json').read_text())
  self.assertEqual(len(floor['vehicles']),43);self.assertEqual(floor['approvedSource'],a.CONTRACT['candidateSource']);self.assertEqual(floor['approvedPayload'],a.C)
if __name__=='__main__':unittest.main(verbosity=2)
