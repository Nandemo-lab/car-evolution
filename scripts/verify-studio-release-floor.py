#!/usr/bin/env python3
"""Fail-closed preflight on the actual composed stage. Does not deploy."""
import argparse,json,pathlib
from studio_floor_guard import load_floor,verify_stage,stage_digest
def main():
 p=argparse.ArgumentParser();p.add_argument('stage',type=pathlib.Path);p.add_argument('floor',type=pathlib.Path)
 p.add_argument('--lock',type=pathlib.Path);p.add_argument('--output',type=pathlib.Path);a=p.parse_args()
 lock=a.lock or a.floor.with_name('studio-catalogue-visual-lock-20261224.json')
 v,l=load_floor(a.floor,lock)
 r=verify_stage(a.stage,v,l);r['stageInventorySha256']=stage_digest(a.stage);r['releaseAllowed']=False
 print(json.dumps(r))
 if a.output:a.output.write_text(json.dumps(r,indent=2)+'\n')
if __name__=='__main__':main()
