#!/usr/bin/env python3
"""Non-deploying gate: trusted control checkout, exact source ancestry and complete Worker upload package.

The caller must checkout the separately approved operational SHA and candidate ref
before building. A GitHub environment release contract must supply the exact
expected hashes; never derive authorization from this script or candidate data.
This check cannot replace browser/Worker integration or independent visual review.
"""
import argparse,json,pathlib,re,subprocess
from studio_floor_guard import SOURCE,require,sha,stage_digest,verify_stage,load_floor
def git(root,*args):
 r=subprocess.run(['git','-C',str(root),*args],capture_output=True,text=True)
 require(r.returncode==0,'git check failed: '+args[0]);return r.stdout.strip()
def verify_source(root,expected_sha,expected_ref,ancestor=SOURCE):
 require(bool(re.fullmatch('[a-f0-9]{40}',expected_sha)),'candidate SHA is not exact')
 require(expected_ref=='refs/heads/production/verified-studio-catalogue-20261224' or bool(re.fullmatch(r'refs/heads/release/studio-[a-z0-9-]+',expected_ref)),'candidate ref not approved release family')
 require(git(root,'rev-parse','HEAD')==expected_sha,'candidate checkout mismatch')
 require(git(root,'rev-parse',expected_ref)==expected_sha,'candidate ref does not resolve to expected SHA')
 git(root,'merge-base','--is-ancestor',ancestor,expected_sha)
 require(not git(root,'status','--porcelain','--untracked-files=all'),'dirty candidate checkout')
 return expected_sha

def verify_package(package,stage_relative,wrapper_relative,config_relative,expected_digest,vehicles,lock):
 package=pathlib.Path(package).resolve()
 def path(name,directory=False):
  rel=pathlib.PurePosixPath(name)
  require(not rel.is_absolute() and '..' not in rel.parts,'package path not relative')
  p=package/rel;require(p.resolve().is_relative_to(package) and not p.is_symlink() and (p.is_dir() if directory else p.is_file()),'missing package member '+name)
  return p
 stage=path(stage_relative,True);config=path(config_relative)
 require(not config.is_relative_to(stage) and config.stat().st_size>0,'Worker config must be a separate package member')
 def unique_pairs(pairs):
  result={}
  for k,v in pairs:
   require(k not in result,'duplicate Worker config key '+k);result[k]=v
  return result
 cfg=json.loads(config.read_text(),object_pairs_hook=unique_pairs)
 allowed={'$schema','name','compatibility_date','workers_dev','preview_urls','assets','main'}
 require(isinstance(cfg,dict) and set(cfg)<=allowed,'unapproved Worker config key (including routes, bindings or environments)')
 require(cfg.get('name')=='carvista-static' and cfg.get('workers_dev') is False and cfg.get('preview_urls') is False,'wrong Worker or public preview setting')
 require(isinstance(cfg.get('compatibility_date'),str) and bool(re.fullmatch(r'\d{4}-\d{2}-\d{2}',cfg['compatibility_date'])),'invalid Worker compatibility date')
 assets_cfg=cfg.get('assets')
 require(isinstance(assets_cfg,dict) and set(assets_cfg)=={'directory','html_handling','not_found_handling'},'wrong asset configuration')
 require(assets_cfg['html_handling']=='none' and assets_cfg['not_found_handling']=='404-page','asset routing changed')
 def resolve_member(f):
  require(isinstance(f,str) and not pathlib.PurePosixPath(f).is_absolute() and '..' not in pathlib.PurePosixPath(f).parts,'unsafe config relative path')
  return (config.parent/f).resolve()
 require(resolve_member(assets_cfg['directory'])==stage.resolve(),'config serves a different public directory')
 if wrapper_relative:
  wrapper=path(wrapper_relative)
  require(not wrapper.is_relative_to(stage) and wrapper!=config and wrapper.stat().st_size>0,'invalid Worker wrapper')
  require(resolve_member(cfg.get('main'))==wrapper.resolve(),'config executes a different Worker entrypoint')
 else:
  # The verified C release is static-assets-only, so no wrapper is expected.
  require('main' not in cfg,'unexpected Worker wrapper in static-only configuration')
  require({p for p in package.rglob('*') if p.is_file() and not p.is_relative_to(stage)}=={config},'unexpected file outside static-only stage')
 # Hash every package file, including wrapper and configuration, not just public files.
 before=stage_digest(package)
 require(before==expected_digest,'entire Worker upload package changed')
 result=verify_stage(stage,vehicles,lock)
 require(stage_digest(package)==before,'package mutated during inspection')
 return {'pass':True,'releaseAllowed':False,'packageSha256':before,'publicStageSha256':stage_digest(stage),'stage':result,
  'scope':'static source/package evidence only; exact Worker runtime and browser, signed-owner protected release and separate visual review mandatory'}

if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('--source',required=True,type=pathlib.Path);p.add_argument('--source-sha',required=True);p.add_argument('--source-ref',required=True)
 p.add_argument('--package',required=True,type=pathlib.Path);p.add_argument('--stage',required=True);p.add_argument('--worker');p.add_argument('--config',required=True);p.add_argument('--approved-package-sha',required=True)
 p.add_argument('--floor',required=True,type=pathlib.Path);p.add_argument('--visual-lock',required=True,type=pathlib.Path)
 a=p.parse_args();verify_source(a.source,a.source_sha,a.source_ref);v,l=load_floor(a.floor,a.visual_lock)
 print(json.dumps(verify_package(a.package,a.stage,a.worker,a.config,a.approved_package_sha,v,l)))
