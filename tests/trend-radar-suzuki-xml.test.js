import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSuzukiReleaseXml } from '../scripts/trend-radar-suzuki-xml.mjs';
const item=(year,md,title='新型車発売',cls='car',link=`/release/a/${year}/${md}/`)=>`<item class="${cls}"><link>${link}</link><date>${year}年${Number(md.slice(0,2))}月${Number(md.slice(2))}日</date><ttl>${title}</ttl></item>`;
const group=(year,...items)=>`<year id="ad${year}"><h1>${year}年4月～</h1>${items.join('')}</year>`;
const xml=(...groups)=>`<?xml version="1.0" encoding="UTF-8"?><!-- template <item> --><release>${groups.join('')}</release>`;
const now=new Date('2026-12-18T09:00:00+09:00');
const good=xml(group(2026,item(2026,'1211','<![CDATA[新型<br>車 &amp; 発売]]>'),item(2026,'1101')));
test('official XML accounts for the fiscal items and gives only recent links',()=>{
 const r=parseSuzukiReleaseXml(good,now,28); assert.equal(r.coverage.complete,true); assert.equal(r.coverage.recentLinks,1); assert.equal(r.coverage.archiveItems,2); assert.equal(r.coverage.oldest,'2026-11-01'); assert.match(r.html,/新型 車 &amp; 発売/); assert.doesNotMatch(r.html,/1101/);
});
test('April lookback requires both fiscal years',()=>{
 const april=new Date('2026-04-03T09:00:00+09:00'); const fresh=group(2026,item(2026,'0402')),previous=group(2025,item(2026,'0331'),item(2026,'0301'));
 assert.equal(parseSuzukiReleaseXml(xml(fresh,previous),april,28).coverage.fiscalYears.length,2);
 assert.throws(()=>parseSuzukiReleaseXml(xml(fresh),april,28),/fiscal year missing/);
});
test('truncation, invalid fields, coverage gap and unsafe links fail closed',()=>{
 for(const v of [good.replace('</release>',''),good.replace('<ttl>新型車発売</ttl>',''),good.replace('2026年12月11日','2026年12月32日'),good.replace('/release/a/2026/1211/','https://example.com/x'),good.replace('/release/a/2026/1211/','/release/a/2026/1210/'),xml(group(2026,item(2026,'1211'))),xml(group(2026,item(2026,'1211'),item(2026,'1211'),item(2026,'1101')))]) assert.throws(()=>parseSuzukiReleaseXml(v,now,28));
});
