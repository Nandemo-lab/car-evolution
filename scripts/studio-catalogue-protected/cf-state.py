#!/usr/bin/env python3
"""Exact active version read; version attribution for bounded rollback only."""
import argparse,json,os,re,urllib.request
ACCOUNT='7c95490ce685c0d13ba1a6adc7573624'
ROOT='https://api.cloudflare.com/client/v4/accounts/'+ACCOUNT+'/workers/scripts/carvista-static/'
UUID=re.compile(r'^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$')
def must(cond,msg):
 if not cond:raise ValueError(msg)
def get(path):
 must(os.environ.get('CLOUDFLARE_ACCOUNT_ID')==ACCOUNT and os.environ.get('CLOUDFLARE_API_TOKEN'),'protected account mismatch/credentials unavailable')
 req=urllib.request.Request(ROOT+path,headers={'Authorization':'Bearer '+os.environ['CLOUDFLARE_API_TOKEN'],'Accept':'application/json'})
 with urllib.request.urlopen(req,timeout=20) as f:r=json.load(f)
 must(r['success'] is True,'Cloudflare read failed');return r['result']
def active():
 v=get('deployments?per_page=1')['deployments'][0]['versions']
 must(len(v)==1 and v[0]['percentage']==100 and UUID.fullmatch(v[0]['version_id']),'not sole 100% active version')
 return v[0]['version_id']
def main():
 p=argparse.ArgumentParser();p.add_argument('action',choices=['active','assert','attributed']);p.add_argument('value',nargs='?');a=p.parse_args()
 v=active()
 if a.action=='assert':must(v==a.value,'active Worker drift')
 if a.action=='attributed':
  r=get('versions/'+v)
  must(r.get('id')==v and r.get('annotations',{}).get('workers/message')==a.value,'active version not attributed to this deployment')
 print(v)
if __name__=='__main__':main()
