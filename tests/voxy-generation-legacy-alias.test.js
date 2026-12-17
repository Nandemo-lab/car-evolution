import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

test('GSC discovered Voxy generations legacy URL uses direct, consistent permanent redirect',()=>{
  const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf-8'));
  const cf=readFileSync(new URL('../public/_redirects',import.meta.url),'utf-8').trim().split(/\r?\n/).map(line=>line.trim().split(/\s+/));
  const legacy='/voxy-generations.html', target='/cars/voxy.html';
  for(const source of [legacy,'/voxy-70-80-90.html']){
    assert.deepEqual(config.redirects.filter(r=>r.source===source),[{source,destination:target,permanent:true}]);
    assert.deepEqual(cf.filter(r=>r[0]===source),[[source,target,'308']]);
  }
  assert.ok(!config.redirects.some(r=>r.source===target));
  assert.ok(!cf.some(r=>r[0]===target));
  assert.ok(existsSync(new URL('../cars/voxy.html',import.meta.url)));
  assert.ok(!existsSync(new URL('../voxy-generations.html',import.meta.url)));
});
