#!/usr/bin/env python3
"""Fail-closed release floor for approved catalogue images; never deploys.
Run on the actually composed and staged directory, not on source previews.
A future replacement requires a newly approved floor and full visual receipt."""
import argparse,hashlib,json,pathlib,re
from html.parser import HTMLParser
def must(x,m):
 if not x:raise ValueError(m)
class Page(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True);self.cards={};self.wait=None;self.hero=[];self.picture=None;self.preloads=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='picture':self.picture=[]
  if tag=='source' and self.picture is not None:self.picture.append(a.get('srcset'))
  if tag=='link' and a.get('rel')=='preload' and a.get('as')=='image':self.preloads.append(a.get('href'))
  if 'data-cv-studio-slug' in a:
   key=a['data-cv-studio-slug'];must(self.wait is None and key not in self.cards,'duplicate or empty card '+key);self.wait=key
  if tag=='img':
   if self.wait is not None:self.cards[self.wait]=a;self.wait=None
   if a.get('id')=='hero-image':self.hero.append((a,list(self.picture or [])))
 def handle_endtag(self,tag):
  if tag=='picture':self.picture=None
  if tag=='span' and self.wait is not None:raise ValueError('catalogue image missing '+self.wait)
def read_page(p):
 parser=Page();parser.feed(p.read_text(encoding='utf-8'));parser.close();must(parser.wait is None,'unfinished image');return parser
def verify(root,floor):
 vehicles=floor['vehicles'];must(len(vehicles)>=43 and floor['reference']=='voxy','missing floor coverage')
 public=read_page(root/'index.html')
 must(set(public.cards)==set(vehicles),'catalogue inventory does not exactly match the approved floor')
 for slug,v in vehicles.items():
  must(re.fullmatch(r'[a-z0-9-]+',slug),'bad slug')
  card=public.cards[slug];must(card.get('src')==v['image'] and card.get('alt'),'home image reverted: '+slug)
  detail=read_page(root/'cars'/(slug+'.html'))
  must(len(detail.hero)==1,'detail hero absent/duplicate '+slug);hero,sources=detail.hero[0]
  must(hero.get('src')==v['originalImage'] and hero.get('alt') and (sources==[v['image']] if v['image']!=v['originalImage'] else not sources) and detail.preloads==[v['image']],'detail hero reverted: '+slug)
  for key,hashkey in [('image','sha256'),('originalImage','originalSha256')]:
   path=v[key];must(path.startswith('/images/') and '..' not in pathlib.PurePosixPath(path).parts,'unsafe image path')
   b=(root/path.lstrip('/')).read_bytes()
   must(hashlib.sha256(b).hexdigest()==v[hashkey],'image bytes changed: '+slug+' '+key)
 return {'pass':True,'models':len(vehicles),'source':floor['approvedSource'],'payloadFloor':floor['approvedPayload'],'allHomeAndDetailSourcesEqual':True}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('stage',type=pathlib.Path);p.add_argument('floor',type=pathlib.Path);p.add_argument('--output',type=pathlib.Path);a=p.parse_args()
 r=verify(a.stage,json.loads(a.floor.read_text()));print(json.dumps(r))
 if a.output:a.output.write_text(json.dumps(r,indent=2)+'\n')
