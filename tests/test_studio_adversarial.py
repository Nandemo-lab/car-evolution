import base64,copy,hashlib,importlib.util,json,os,pathlib,subprocess,sys,tempfile,unittest
from PIL import Image,ImageDraw
from test_studio_floor_hardening import ROOT,LOCK,V,payload
sys.path.insert(0,str(ROOT/'scripts'))
from studio_floor_guard import stage_digest
from studio_render_compare import compare_art,load_detail_lock
spec=importlib.util.spec_from_file_location('gate',ROOT/'scripts/verify-studio-candidate-package.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
class Adversarial(unittest.TestCase):
 def test_local_regression(self):
  ref=LOCK['renders']['catalogue/noah/390']
  im=Image.frombytes('RGB',(24,18),base64.b64decode(ref['pixels'])).resize(tuple(ref['size']),Image.Resampling.NEAREST)
  w,h=im.size;ImageDraw.Draw(im).rectangle((int(w*.52),int(h*.55),int(w*.65),int(h*.67)),fill=(255,0,255))
  with self.assertRaises(ValueError):compare_art(im,ref,ref['size'])
 def test_high_resolution_lock(self):
  path=ROOT/'docs/operations/studio-catalogue-detail-lock-20261224.json'
  self.assertEqual(len(load_detail_lock(path,LOCK)),258)
  with tempfile.TemporaryDirectory() as d:
   t=pathlib.Path(d)/'tampered.json';t.write_bytes(path.read_bytes()+b' ')
   with self.assertRaises(ValueError):load_detail_lock(t,LOCK)
 def test_wrapper_and_config_bound(self):
  with tempfile.TemporaryDirectory() as d:
   root=pathlib.Path(d);stage=root/'public';stage.mkdir()
   for k,b in payload().items():
    p=stage/('index.html' if k=='/' else k[1:]);p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
   (root/'worker.js').write_text('approved worker');(root/'wrangler.toml').write_text(json.dumps({'name':'carvista-static','compatibility_date':'2026-11-04','workers_dev':False,'preview_urls':False,'main':'./worker.js','assets':{'directory':'./public','html_handling':'none','not_found_handling':'404-page'}}))
   digest=stage_digest(root)
   self.assertTrue(g.verify_package(root,'public','worker.js','wrangler.toml',digest,V,LOCK)['pass'])
   for f in ('worker.js','wrangler.toml'):
    p=root/f;old=p.read_bytes();p.write_text('OLD')
    with self.assertRaises(ValueError):g.verify_package(root,'public','worker.js','wrangler.toml',digest,V,LOCK)
    p.write_bytes(old)
   config=root/'wrangler.toml';good=json.loads(config.read_text())
   for patch in ({'name':'another-worker'},{'preview_urls':True},{'main':'./wrong.js'},{'assets':{**good['assets'],'directory':'./wrong'}},{'routes':['other.invalid/*']}):
    config.write_text(json.dumps({**good,**patch}))
    with self.assertRaises(ValueError):g.verify_package(root,'public','worker.js','wrangler.toml',stage_digest(root),V,LOCK)
   del good['main'];(root/'worker.js').unlink();config.write_text(json.dumps(good))
   self.assertTrue(g.verify_package(root,'public',None,'wrangler.toml',stage_digest(root),V,LOCK)['pass'])
 def test_source_wrong_ref_and_ancestry(self):
  with tempfile.TemporaryDirectory() as d:
   root=pathlib.Path(d)
   def git(*args):return subprocess.check_output(['git','-C',d,*args],stderr=subprocess.STDOUT,text=True).strip()
   git('init','-b','release/studio-approved');git('config','user.email','audit@example.invalid');git('config','user.name','audit')
   (root/'x').write_text('C');git('add','x');git('commit','-m','C');c=git('rev-parse','HEAD')
   (root/'x').write_text('C+');git('add','x');git('commit','-m','C+');head=git('rev-parse','HEAD')
   self.assertEqual(g.verify_source(root,head,'refs/heads/release/studio-approved',c),head)
   for ref,sha in [('refs/heads/wrong-old-app',head),('refs/heads/release/studio-approved',c)]:
    with self.assertRaises(ValueError):g.verify_source(root,sha,ref,c)
   git('switch','--orphan','release/studio-old');(root/'x').write_text('A');git('add','x');git('commit','-m','A')
   with self.assertRaises(ValueError):g.verify_source(root,git('rev-parse','HEAD'),'refs/heads/release/studio-old',c)
   git('switch','release/studio-approved');(root/'x').write_text('uncommitted')
   with self.assertRaises(ValueError):g.verify_source(root,head,'refs/heads/release/studio-approved',c)
if __name__=='__main__':unittest.main()
