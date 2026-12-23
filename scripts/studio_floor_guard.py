"""Immutable approval inventory and fail-closed HTML/asset admission checks.

This module is read-only. It intentionally cannot authorize a production write.
A new floor must be separately approved and re-pinned, never inferred from a stage.
"""
import hashlib,json,re,pathlib
from html.parser import HTMLParser

INVENTORY_SHA256='b44a17dd624ac13e323a3643b55cbfa09157bc57ea384ea500c53131d08c04cd'
SOURCE='f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b'
PAYLOAD='880ecdf84b164eedace9eaac18ba7c364ba5cdb1e02a34a2cba5a579926f6659'
RECOVERY='ee8f97b0-a1b6-4b12-81ef-5d02aea4c6a2'
FORBIDDEN={'6440df5b-accd-421f-91ae-51e3c257e21e','c698044e-808e-45b1-9419-4a7242808439'}
RUN=51444245918
def require(ok,msg):
 if not ok: raise ValueError(msg)
def sha(data): return hashlib.sha256(data).hexdigest()
def canonical(data):return json.dumps(data,sort_keys=True,separators=(',',':'),ensure_ascii=True).encode()
def load_floor(floor_path,lock_path):
 floor=json.loads(pathlib.Path(floor_path).read_text())
 lock=json.loads(pathlib.Path(lock_path).read_text())
 require(floor.get('status')=='PRODUCTION_VERIFIED' and floor.get('reference')=='voxy','unverified floor')
 require(floor.get('approvedSource')==SOURCE and floor.get('approvedPayload')==PAYLOAD,'wrong approved release')
 vehicles=floor['vehicles'];require(len(vehicles)==43 and 'voxy' in vehicles and sha(canonical(vehicles))==INVENTORY_SHA256,'immutable inventory changed')
 p=floor.get('production',{})
 require(p.get('runId')==RUN and p.get('normalRecoveryFloor')==RECOVERY and p.get('workerVersion')==RECOVERY and p.get('activeTrafficPercent')==100 and set(p.get('forbiddenNormalRollbackWorkers',[]))==FORBIDDEN,'recovery floor mismatch')
 require(lock.get('inventoryDigest')==INVENTORY_SHA256 and lock.get('approvedSource')==SOURCE and lock.get('approvedPayload')==PAYLOAD and lock.get('runId')==RUN,'wrong visual lock')
 # Independently fixed digest: lock cannot be replaced with self-selected baseline.
 require(sha(canonical({k:v for k,v in lock.items() if k!='lockDigest'}))==LOCK_SHA256 and lock.get('lockDigest')==LOCK_SHA256,'reference lock changed')
 require(set(lock['labels'])==set(vehicles) and set(lock['natural'])==set(vehicles),'lock coverage')
 return vehicles,lock

VOID=set('area base br col embed hr img input link meta param source track wbr'.split())
INACTIVE=set('template noscript script style textarea title head select option'.split())
class Node:
 def __init__(self,tag,attrs,parent):
  self.tag=tag;self.attrs=dict(attrs);self.duplicates=len(attrs)!=len(self.attrs);self.parent=parent;self.children=[];self.text=[]
 def ancestors(self):
  n=self
  while n is not None:yield n;n=n.parent
 def has(self,cls):return cls in self.attrs.get('class','').split()
class Page(HTMLParser):
 def __init__(self,html):
  super().__init__(convert_charrefs=True);self.root=Node('document',[],None);self.stack=[self.root];self.nodes=[]
  self.feed(html);self.close()
 def handle_starttag(self,tag,attrs):
  n=Node(tag,attrs,self.stack[-1]);self.stack[-1].children.append(n);self.nodes.append(n)
  if tag not in VOID:self.stack.append(n)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i].tag==tag:self.stack=self.stack[:i];return
 def handle_startendtag(self,tag,attrs):
  self.handle_starttag(tag,attrs)
  if tag not in VOID:self.handle_endtag(tag)
 def handle_data(self,data):self.stack[-1].text.append(data)
 def select(self,predicate):return [n for n in self.nodes if predicate(n)]
def one(nodes,msg):
 require(len(nodes)==1,msg);return nodes[0]
def descendants(node):
 for n in node.children:
  yield n
  yield from descendants(n)
def visible_markup(n):
 for a in n.ancestors():
  require(not a.duplicates,'ambiguous attribute')
  require(a.tag not in INACTIVE and 'hidden' not in a.attrs and 'inert' not in a.attrs and a.attrs.get('aria-hidden')!='true','inactive/hidden image')
  # Only presentation variables on the approved element are allowed below.
  for k in a.attrs:
   require(not k.startswith('on'),'event-handler on image ancestry')
  require(not re.search(r'(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\s*;|\s*$)|background(?:-image)?\s*:[^;]*url\()',a.attrs.get('style',''),re.I),'style masks image')
def check_base(page):
 require(not page.select(lambda a:a.tag=='base' and ('href' in a.attrs or 'target' in a.attrs)),'HTML base can redirect relative assets')
def check_img(img,expected,alt,card=False,ssr_hero=False):
 visible_markup(img);a=img.attrs
 require(a.get('src')==expected and (a.get('alt')==alt or (ssr_hero and a.get('alt')=='')),'wrong src or vehicle label')
 require(not any(x in a for x in ['srcset','sizes','data-src','data-srcset']),'unreviewed alternate img source')
 if card:
  style=a.get('style','')
  props=style.rstrip(';').split(';')
  require(len(props)==3 and set(p.split(':',1)[0].strip() for p in props)=={'--cv-card-width','--cv-card-left','--cv-card-top'} and all(re.fullmatch(r'--cv-card-(?:width|left|top):[-+]?\d+(?:\.\d+)?%',p.strip()) for p in props),'unexpected card inline presentation')
def home(html,vehicles,lock):
 p=Page(html);check_base(p)
 groups=one(p.select(lambda n:n.attrs.get('id')=='maker-groups'),'catalogue group absent/duplicate')
 cards=p.select(lambda n:'data-cv-studio-slug' in n.attrs)
 slugs=[c.attrs['data-cv-studio-slug'] for c in cards]
 require(len(cards)==len(vehicles) and set(slugs)==set(vehicles),'wrong/duplicate catalogue inventory')
 for c in cards:
  slug=c.attrs['data-cv-studio-slug'];v=vehicles[slug];visible_markup(c)
  require(groups in c.ancestors() and c.has('cv-studio-card'),'card outside visible catalogue')
  a=one([n for n in c.ancestors() if n.tag=='a'],'card not one link')
  require(a.has('mini-card') and not a.has('mini-card--soon') and a.attrs.get('href')=='/cars/'+slug+'.html','wrong vehicle link')
  require(not any(n.tag in ('picture','source','object','embed','canvas','svg') for n in descendants(c)),'unexpected visual alternative')
  img=one([n for n in descendants(c) if n.tag=='img'],'missing/duplicate card img')
  check_img(img,v['image'],lock['labels'][slug],True)
 # Disallow extra visible untracked published cards.
 links=[n for n in descendants(groups) if n.tag=='a' and n.has('mini-card') and not n.has('mini-card--soon')]
 require(len(links)==len(vehicles),'untracked catalogue card')
def detail(html,slug,vehicles,lock):
 p=Page(html);check_base(p)
 v=vehicles[slug];img=one(p.select(lambda n:n.attrs.get('id')=='hero-image'),'missing/duplicate hero')
 require(img.tag=='img','hero is not img')
 check_img(img,v['image'],lock['labels'][slug],ssr_hero=True)
 title=one(p.select(lambda n:n.attrs.get('id')=='hero-title'),'missing/duplicate hero title')
 visible_markup(title)
 require(title.tag=='h1' and ''.join(title.text+[t for n in descendants(title) for t in n.text]).strip()==lock['labels'][slug],'wrong SSR hero title')
 pics=[n for n in img.ancestors() if n.tag=='picture']
 if v['image']!=v['originalImage']:
  pic=one(pics,'expected one picture')
  source=one([n for n in descendants(pic) if n.tag=='source'],'expected one source')
  require(not source.duplicates and source.parent==pic and not any(x in source.attrs for x in ['media','sizes','src']) and source.attrs.get('srcset')==v['image'] and source.attrs.get('type','image/webp')=='image/webp','conditional or wrong hero source')
  require([n for n in descendants(pic) if n.tag=='img']==[img],'extra img in picture')
 else:require(not any(n.tag=='source' for pic in pics for n in descendants(pic)),'reference unexpectedly has alternate source')
 preloads=p.select(lambda n:n.tag=='link' and n.attrs.get('rel')=='preload' and n.attrs.get('as')=='image')
 preload=one(preloads,'missing/duplicate hero preload')
 require(not preload.duplicates and preload.attrs.get('href')==v['image'] and not any(x in preload.attrs for x in ['imagesrcset','imagesizes','media']),'preload mismatch')
def assets(vehicles):
 result={}
 for slug,v in vehicles.items():
  for path,key in ((v['image'],'sha256'),(v['originalImage'],'originalSha256')):
   require(re.fullmatch(r'/images/[a-zA-Z0-9._/-]+\.webp',path) and '..' not in path.split('/') and '//' not in path,'unsafe image path')
   value=v[key];require(bool(re.fullmatch(r'[a-f0-9]{64}',value)),'invalid hash')
   require(path not in result or result[path]==value,'asset hash conflict')
   result[path]=value
 return result
def file_under(root,name):
 p=root/name.lstrip('/')
 require(not p.is_symlink() and p.resolve().is_relative_to(root.resolve()) and p.is_file(),'missing or unsafe staged file '+name)
 return p
def verify_stage(root,vehicles,lock):
 root=pathlib.Path(root)
 home(file_under(root,'index.html').read_text(),vehicles,lock)
 for slug in vehicles:detail(file_under(root,'cars/'+slug+'.html').read_text(),slug,vehicles,lock)
 for path,h in assets(vehicles).items():require(sha(file_under(root,path).read_bytes())==h,'asset mismatch: '+path)
 return {'pass':True,'models':len(vehicles),'imagePaths':len(assets(vehicles)),'inventoryDigest':INVENTORY_SHA256,'stageOnly':True}
def stage_digest(root):
 root=pathlib.Path(root);items=[]
 for p in sorted(root.rglob('*')):
  require(not p.is_symlink(),'symlink in stage')
  if p.is_file():items.append([p.relative_to(root).as_posix(),p.stat().st_size,sha(p.read_bytes())])
 require(bool(items),'empty stage')
 return sha(canonical(items))
def require_recovery_target(version):
 # Until a new authenticated production receipt is explicitly approved, only C.
 require(version==RECOVERY and version not in FORBIDDEN,'recovery target not the verified production floor')
 return version

LOCK_SHA256='a10c13679f487b30f2ace6cd71c9ef7b5066a18468013fff9062deb6ebae3ed4'
