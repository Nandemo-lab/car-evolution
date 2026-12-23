import base64,copy,hashlib,importlib.util,json,pathlib,sys,tempfile,unittest,shutil,ast,subprocess
from PIL import Image,ImageDraw
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from studio_floor_guard import *
from studio_render_compare import compare_art
sp=importlib.util.spec_from_file_location('monitor',ROOT/'scripts/verify-live-studio-floor.py')
m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
F=ROOT/'docs/operations/studio-catalogue-release-floor.json'
L=ROOT/'docs/operations/studio-catalogue-visual-lock-20261224.json'
REAL,LOCK=load_floor(F,L)
V={slug:{'image':f'/images/new/{slug}.webp','originalImage':f'/images/old/{slug}.webp','sha256':sha(('new:'+slug).encode()),'originalSha256':sha(('old:'+slug).encode())} for slug in REAL}
V['voxy']['originalImage']=V['voxy']['image'];V['voxy']['originalSha256']=V['voxy']['sha256']
STYLE='--cv-card-width:100%;--cv-card-left:0%;--cv-card-top:0%'
def card(s):
 return f'<a class="mini-card" href="/cars/{s}.html"><span class="cv-studio-card" data-cv-studio-slug="{s}"><img src="{V[s]["image"]}" style="{STYLE}" alt="{LOCK["labels"][s]}"></span></a>'
def homepage():return '<html><body><div id="maker-groups">'+''.join(card(s) for s in V)+'</div></body></html>'
def hero(s):
 v=V[s];im=f'<img id="hero-image" src="{v["image"]}" alt="{LOCK["labels"][s]}">'
 if v['image']!=v['originalImage']:im=f'<picture><source type="image/webp" srcset="{v["image"]}">{im}</picture>'
 return f'<html><head><link rel="preload" as="image" href="{v["image"]}"></head><body><div class="cv-hero-art">{im}</div><h1 id="hero-title">{LOCK["labels"][s]}</h1></body></html>'
def payload():
 d={'/':homepage().encode(),**{f'/cars/{s}.html':hero(s).encode() for s in V}}
 for s,v in V.items():d[v['image']]=('new:'+s).encode();d[v['originalImage']]=('new:' if s=='voxy' else 'old:').__add__(s).encode()
 return d
class Static(unittest.TestCase):
 def test_normal(self):
  home(homepage(),V,LOCK)
  for s in V:detail(hero(s),s,V,LOCK)
 def test_actual_ssr_alt_contract(self):
  html=hero('noah').replace('alt="NOAH"','alt=""')
  detail(html,'noah',V,LOCK)
  with self.assertRaises(ValueError):detail(html.replace('>NOAH</h1>','>VOXY</h1>'),'noah',V,LOCK)
 def test_floor_pins(self):
  for field,value in [('status','PENDING'),('approvedPayload','0'*64),('reference','noah')]:
   with self.subTest(field=field),tempfile.TemporaryDirectory() as d:
    x=json.loads(F.read_text());x[field]=value;p=pathlib.Path(d)/'floor.json';p.write_text(json.dumps(x))
    with self.assertRaises(ValueError):load_floor(p,L)
 def test_inventory_cannot_be_rebased(self):
  with tempfile.TemporaryDirectory() as d:
   x=json.loads(F.read_text());x['vehicles']['noah']['image']=x['vehicles']['noah']['originalImage'];x['vehicles']['noah']['sha256']=x['vehicles']['noah']['originalSha256']
   p=pathlib.Path(d)/'floor.json';p.write_text(json.dumps(x))
   with self.assertRaises(ValueError):load_floor(p,L)
 def test_visual_lock_cannot_be_self_rebased(self):
  with tempfile.TemporaryDirectory() as d:
   x=copy.deepcopy(LOCK);x['labels']['noah']='VOXY';x.pop('lockDigest');x['lockDigest']=sha(canonical(x));p=pathlib.Path(d)/'lock.json';p.write_text(json.dumps(x))
   with self.assertRaises(ValueError):load_floor(F,p)
 def test_recovery_floor(self):
  self.assertEqual(require_recovery_target(RECOVERY),RECOVERY)
  for target in [*FORBIDDEN,'00000000-0000-0000-0000-000000000000','',None]:
   with self.subTest(target=target),self.assertRaises(ValueError):require_recovery_target(target)
 def test_home_mutations(self):
  h=homepage();n=V['noah']['image'];o=V['noah']['originalImage'];c=card('noah')
  variants={
   'direct old':h.replace(n,o),
   'srcset old':h.replace(f'src="{n}"',f'src="{n}" srcset="{o} 2x"'),
   'first duplicate src':h.replace(f'src="{n}"',f'src="{o}" src="{n}"'),
   'duplicate srcset':h.replace(f'src="{n}"',f'src="{n}" srcset="{o}" srcset="{n}"'),
   'hidden template':h.replace(c,'<template>'+c+'</template>'),
   'wrong link':h.replace('/cars/noah.html','/cars/voxy.html'),
   'wrong label':h.replace(f'alt="{LOCK["labels"]["noah"]}"','alt="VOXY"'),
   'hidden attribute':h.replace(c,'<div hidden>'+c+'</div>'),
   'style hide':h.replace(c,'<div style="visibility:hidden">'+c+'</div>'),
   'old background transparency':h.replace(f'src="{n}" style="{STYLE}"',f'src="{n}" style="{STYLE};opacity:0;background-image:url({o})"'),
   'foreign base':h.replace('<html>','<html><head><base href="https://wrong.invalid"></head>'),
   'external same-path':h.replace(n,'https://wrong.invalid'+n),
   'picture alternate':h.replace(f'<img src="{n}"',f'<picture><source srcset="{o}"><img src="{n}"').replace(f'alt="{LOCK["labels"]["noah"]}"></span>',f'alt="{LOCK["labels"]["noah"]}"></picture></span>'),
   'event handler':h.replace(f'src="{n}"',f'src="{n}" onload="this.src=\'{o}\'"'),
   'untracked card':h.replace('</div></body>', '<a class="mini-card" href="/cars/noah.html">old</a></div></body>'),
   'missing':h.replace(c,''),'duplicate':h.replace(c,c+c),
  }
  for name,bad in variants.items():
   with self.subTest(name=name),self.assertRaises(ValueError):home(bad,V,LOCK)
 def test_hero_mutations(self):
  h=hero('noah');n=V['noah']['image'];o=V['noah']['originalImage']
  variants={
   'media excludes source':h.replace('<source','<source media="not all"'),
   'old fallback img srcset':h.replace('id="hero-image"','id="hero-image" srcset="'+o+' 2x"'),
   'old source':h.replace(f'srcset="{n}"',f'srcset="{o}"'),
   'duplicate source attr':h.replace(f'srcset="{n}"',f'srcset="{o}" srcset="{n}"'),
   'multiple sources':h.replace('<source',f'<source srcset="{o}"><source'),
   'preload points elsewhere':h.replace(f'href="{n}"',f'href="{o}"'),
   'image hidden':h.replace('id="hero-image"','id="hero-image" style="opacity:0"'),
   'bad alt':h.replace(f'alt="{LOCK["labels"]["noah"]}"','alt="VOXY"'),
   'duplicate ID':h.replace('</body>','<img id="hero-image"></body>'),
  }
  for name,bad in variants.items():
   with self.subTest(name=name),self.assertRaises(ValueError):detail(bad,'noah',V,LOCK)
 def test_stage_asset_bytes_and_digest(self):
  d=payload()
  with tempfile.TemporaryDirectory() as tmp:
   root=pathlib.Path(tmp)
   for k,b in d.items():
    p=root/('index.html' if k=='/' else k[1:]);p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
   self.assertEqual(verify_stage(root,V,LOCK)['models'],43)
   old=stage_digest(root);(root/V['noah']['image'][1:]).write_bytes(b'old')
   self.assertNotEqual(old,stage_digest(root))
   with self.assertRaises(ValueError):verify_stage(root,V,LOCK)
class Monitor(unittest.TestCase):
 def run_case(self,mutation=None):
  d=payload();seen={}
  def fetcher(p):
   seen[p]=seen.get(p,0)+1
   status,mime,body=200,'image/webp' if p.startswith('/images/') else 'text/html',d[p]
   if mutation:return mutation(p,seen[p],status,mime,body)
   return status,mime,body
  return m.check(V,LOCK,fetcher)
 def test_two_rounds_pass(self):
  r=self.run_case();self.assertTrue(r['pass']);self.assertEqual(r['count'],258)
 def test_js_css_content_pin(self):
  d=payload();js='/assets/main-test.js';css='/assets/main-test.css';d[js]=b'approved js';d[css]=b'approved css'
  entries={p:{'kind':'html','sha256':sha(b),'rawSha256':sha(b)} for p,b in d.items() if p=='/' or p.endswith('.html')}
  entries.update({js:{'kind':'js','sha256':sha(d[js]),'rawSha256':sha(d[js])},css:{'kind':'css','sha256':sha(d[css]),'rawSha256':sha(d[css])}})
  def fetcher(p):
   b=d[p];mime='image/webp' if p.startswith('/images/') else 'text/javascript' if p==js else 'text/css' if p==css else 'text/html'
   return 200,mime,b
  self.assertTrue(m.check(V,LOCK,fetcher,entries)['pass'])
  for path,b in [('/',b'<script>old()</script>'),(js,b'old js'),(css,b'img{opacity:0}')]:
   original=d[path];d[path]+=b;self.assertFalse(m.check(V,LOCK,fetcher,entries)['pass']);d[path]=original
 def test_fail_closed(self):
  n=V['noah']['image'];o=V['noah']['originalImage']
  for name,fn in {
   'old HTML':lambda p,i,s,t,b:(s,t,b.replace(n.encode(),o.encode())) if p=='/' else (s,t,b),
   'all old HTML':lambda p,i,s,t,b:(s,t,b'<html>old</html>') if not p.startswith('/images/') else (s,t,b),
   'swapped image':lambda p,i,s,t,b:(s,t,b'new:voxy') if p==n else (s,t,b),
   'missing asset':lambda p,i,s,t,b:(404,t,b'') if p==n else (s,t,b),
   'wrong MIME':lambda p,i,s,t,b:(s,'text/html',b) if p==n else (s,t,b),
   'redirect':lambda p,i,s,t,b:(302,t,b'') if p=='/' else (s,t,b),
   '403':lambda p,i,s,t,b:(403,t,b'') if p==n else (s,t,b),
   '429':lambda p,i,s,t,b:(429,t,b'') if p==n else (s,t,b),
   'cache first round old second good':lambda p,i,s,t,b:(s,t,b'wrong') if p==n and i==1 else (s,t,b),
   'cache first good second old':lambda p,i,s,t,b:(s,t,b'wrong') if p==n and i==2 else (s,t,b),
   'timeout':lambda p,i,s,t,b:(_ for _ in ()).throw(TimeoutError('test')) if p==n else (s,t,b)
  }.items():
   with self.subTest(name=name):
    r=self.run_case(fn);self.assertFalse(r['pass']);self.assertEqual(r['count'],258)
class RetiredWriters(unittest.TestCase):
 def test_inventory_stubs(self):
  spec=importlib.util.spec_from_file_location('inventory',ROOT/'scripts/verify-studio-workflow-inventory.py');i=importlib.util.module_from_spec(spec);spec.loader.exec_module(i)
  manifest=ROOT/'docs/operations/studio-retired-production-workflows-20261224.json'
  self.assertEqual(i.inspect(ROOT,manifest)['retired'],24)
  with tempfile.TemporaryDirectory() as d:
   tmp=pathlib.Path(d);shutil.copytree(ROOT/'.github',tmp/'.github');p=tmp/'.github/workflows/intruder.yml';p.write_text('jobs: {}')
   with self.assertRaises(ValueError):i.inspect(tmp,manifest)
   p.unlink();p=tmp/'.github/workflows/deploy-cloudflare-static.yml';p.write_text(p.read_text()+'\n# mutation')
   with self.assertRaises(ValueError):i.inspect(tmp,manifest)
 def test_old_recovery_paths(self):
  for rel in ('scripts/studio-v17-protected/asset-first-release.py','scripts/studio-catalogue-protected/asset-first-release.py'):
   tree=ast.parse((ROOT/rel).read_text())
   for name,args in [('rollback_decision',(None,None,None)),('publish',(None,None,None,None)),('compensate',(None,None,None))]:
    node=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name==name)
    env={};exec(compile(ast.Module(body=[node],type_ignores=[]),rel,'exec'),env)
    with self.assertRaises(RuntimeError):env[name](*args)
  for rel in ('scripts/heritage-v14-protected/deploy.sh','scripts/heritage-v14-protected/rollback.sh','scripts/studio-v17-protected/deploy.sh','scripts/studio-v17-protected/rollback.sh'):
   self.assertEqual(subprocess.run(['bash',str(ROOT/rel)],capture_output=True).returncode,1)
class Visual(unittest.TestCase):
 def test_locked_pixels(self):
  for key,ref in LOCK['renders'].items():
   with self.subTest(key=key):
    im=Image.frombytes('RGB',(24,18),base64.b64decode(ref['pixels']))
    self.assertEqual(compare_art(im,ref,ref['size'])['mean'],0)
 def test_visual_faults(self):
  ref=LOCK['renders']['catalogue/noah/390'];im=Image.frombytes('RGB',(24,18),base64.b64decode(ref['pixels']))
  variants=[Image.new('RGB',im.size,'black'),im.transpose(Image.Transpose.FLIP_LEFT_RIGHT),im.transpose(Image.Transpose.FLIP_TOP_BOTTOM),Image.frombytes('RGB',(24,18),base64.b64decode(LOCK['renders']['catalogue/voxy/390']['pixels']))]
  scaled=Image.new('RGB',(24,18),'black');scaled.paste(im.resize((16,12)),(4,3));variants.append(scaled)
  for i,bad in enumerate(variants):
   with self.subTest(i=i),self.assertRaises(ValueError):compare_art(bad,ref,ref['size'])
if __name__=='__main__':unittest.main(verbosity=2)
