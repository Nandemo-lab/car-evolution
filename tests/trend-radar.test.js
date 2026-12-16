import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';

const execFileAsync = promisify(execFile);

test('fixture run creates an evidence-separated candidate report without network access', async () => {
  const output = await mkdtemp(path.join(tmpdir(), 'carvista-trend-radar-'));
  await execFileAsync(process.execPath, ['scripts/trend-radar.mjs', '--fixture'], {
    cwd: process.cwd(),
    env: { ...process.env, TREND_RADAR_OUTPUT: output, TREND_RADAR_NOW: '2026-10-29T00:00:00Z' },
  });
  const result = JSON.parse(await readFile(path.join(output, 'result.json'), 'utf8'));
  assert.equal(result.due, true);
  assert.equal(result.candidates.length, 1);
  assert.equal(result.candidates[0].model, 'VEZEL');
  assert.equal(result.candidates[0].score.socialBuzz, 0);
  assert.match(result.candidates[0].productionSpec.publish, /本人承認/);
});

test('weekly wake-up is skipped on the off week', async () => {
  const output = await mkdtemp(path.join(tmpdir(), 'carvista-trend-radar-'));
  await execFileAsync(process.execPath, ['scripts/trend-radar.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, TREND_RADAR_OUTPUT: output, TREND_RADAR_NOW: '2026-11-04T00:17:00Z' },
  });
  const result = JSON.parse(await readFile(path.join(output, 'result.json'), 'utf8'));
  assert.equal(result.due, false);
  assert.equal(result.candidates.length, 0);
});

test('Wednesday 00:17 JST is due on the planned alternate week, even without schedule delay', async () => {
  const output = await mkdtemp(path.join(tmpdir(), 'carvista-trend-radar-'));
  await execFileAsync(process.execPath, ['scripts/trend-radar.mjs', '--fixture'], {
    cwd: process.cwd(),
    env: { ...process.env, TREND_RADAR_OUTPUT: output, TREND_RADAR_NOW: '2026-12-08T15:17:00Z' },
  });
  const result = JSON.parse(await readFile(path.join(output, 'result.json'), 'utf8'));
  assert.equal(result.due, true);
  assert.equal(result.candidates.length, 1);
});


import { verifyDetail, discoverLinks, dateFromUrl, dateJst, detectModels, listingCoverage } from '../scripts/trend-radar-evidence.mjs'
const config = JSON.parse(await readFile('config/trend-radar-sources.json','utf8'))
const honda = config.officialSources.find(s=>s.maker==='Honda')
const nissan = config.officialSources.find(s=>s.maker==='Nissan')
const dec9 = new Date('2026-12-09T01:18:00Z')
test('Honda release URL preserves Japanese announcement date',()=>{
  assert.equal(dateJst(dateFromUrl('https://global.honda/jp/news/2026/4261126-integra.html')), '2026-11-26')
})
test('domestic price change accepted without a search trend',()=>{
  const r = verifyDetail('<h1>「N-BOX」の価格改定を発表</h1><p>国内仕様</p>','https://global.honda/jp/news/2026/4261201.html',honda,config,dec9)
  assert.equal(r.items[0].date,'2026-12-01')
  assert.ok(r.items[0].categories.includes('価格改定'))
})
test('overseas-only NX7 and Latin America cannot become domestic candidates',()=>{
  for(const title of ['中国合弁会社が新型PHEV SUV「NX7」を発売','ラテンアメリカ市場向けの新型EVセダン「プリメーラ」を発表']){
    assert.equal(verifyDetail('<h1>'+title+'</h1>','https://global.nissannews.com/ja-JP/releases/261201-01-j',nissan,config,dec9).reason,'overseas')
  }
})
test('Acura produced in America but explicitly launched in Japan is accepted',()=>{
  const r = verifyDetail('<h1>「Acura INTEGRA Type S」を2026年12月に発売</h1><p>米国で生産する乗用車を日本で発売します。米国向け仕様です。</p>','https://global.honda/jp/news/2026/4261126-integra.html',honda,config,dec9)
  assert.equal(r.items[0].model,'ACURA INTEGRA TYPE S')
})
test('motorcycles and awards cannot be candidates; unverified publication dates are held',()=>{
  assert.equal(verifyDetail('<h1>大型スポーツツアラー「CB1000GT」を発売</h1>','https://global.honda/jp/news/2026/2261201-x.html',honda,config,dec9).reason,'not-vehicle-change')
  assert.equal(verifyDetail('<h1>N-BOXの新型を発表</h1>','https://global.honda/jp/news/unknown.html',honda,config,dec9).reason,'publication-date-unverified')
})
test('official link allowlist and maker scoping reject foreign links and ambiguous names',()=>{
  const links=discoverLinks('<a href="https://other.invalid/a">N-BOX発売</a><a href="/jp/news/2026/4261201.html">N-BOXの価格改定</a>',honda,config)
  assert.equal(links.length,1)
  assert.equal(detectModels('N-BOX発売','Toyota',config.models).length,0)
})
test('different actual launch date is not inferred from URL publication date',()=>{
  const r=verifyDetail('<h1>N-BOXを発売</h1><p>2027年1月15日発売予定</p>','https://global.honda/jp/news/2026/4261202.html',honda,config,dec9)
  assert.equal(r.items[0].date,'2026-12-02')
  assert.equal('releaseDate' in r.items[0],false)
})
test('editorial packet holds unverified fixture data and creates only verified non-public drafts',async()=>{
  const {writeFile}=await import('node:fs/promises')
  const output=await mkdtemp(path.join(tmpdir(),'carvista-packet-'))
  await writeFile(path.join(output,'result.json'),JSON.stringify({due:true,mode:'live',generatedAt:dec9.toISOString(),errors:[],candidates:[
    {model:'N-BOX',maker:'Honda',url:'https://global.honda/jp/news/2026/4261201.html',date:'2026-12-01',categories:['価格改定'],evidence:'official-detail'},
    {model:'UNKNOWN',maker:'Honda',url:'https://global.honda/jp/news/unknown.html',date:'2026-12-01',categories:['発売']}
  ]}))
  await execFileAsync(process.execPath,['scripts/trend-radar-editorial.mjs'],{env:{...process.env,TREND_RADAR_OUTPUT:output}})
  const packet=JSON.parse(await readFile(path.join(output,'review-packet.json'),'utf8'))
  assert.equal(packet.rows.length,1)
  assert.equal(packet.rows[0].productionStatus,'NOT_PUBLISHED')
  assert.match(await readFile(path.join(output,'drafts',packet.rows[0].id+'.md'),'utf8'),/公開不可/)
})

test('reject video and historic links; detect Mazda YYMMDD dates',()=>{
  assert.equal(discoverLinks('<a href="/ja-JP/videos/old">新型エルグランド</a>',nissan,config).length,0)
  assert.equal(dateJst(dateFromUrl('https://newsroom.mazda.com/ja/publicity/release/2026/202606/260626a.html')),'2026-06-26')
})
test('Toyota numerical URL uses date next to headline, not todays date',()=>{
  const source=config.officialSources.find(s=>s.maker==='Toyota')
  const r=verifyDetail('<div>2026年05月14日</div><h1>ランドクルーザー、新型車を発売</h1>','https://global.toyota/jp/newsroom/toyota/44331089.html',source,config,dec9)
  assert.equal(r.reason,'outside-window')
})
test('ZR-V prior reservation is not treated as actual launch',()=>{
  const r=verifyDetail('<h1>「ZR-V e:HEV RS」をホームページで先行公開</h1><p>2027年1月に追加予定。全国のHonda Carsで先行予約。</p>','https://global.honda/jp/news/2026/4261210.html',honda,config,new Date('2026-12-16'))
  assert.equal(r.items[0].model,'ZR-V')
  assert.deepEqual(r.items[0].categories,['発表・先行公開'])
})

test('world premiere in Europe does not inherit domestic sales from donor vehicle',()=>{
  const source=config.officialSources.find(s=>s.maker==='Suzuki')
  const r=verifyDetail('<h1>スズキ、初のコンパクトEV新型「イグニス」を世界初公開</h1><p>2027年夏頃より、欧州をはじめ各国で順次販売を開始します。2026年11月に日本で発売を開始した「e SKY」の車体をベースに開発した自動車です。</p>','https://www.suzuki.co.jp/release/d/2026/1125/',source,{...config,lookbackDays:28},new Date('2026-12-16'))
  assert.equal(r.reason,'model-or-domestic-scope-unverified')
})
test('explicit Japanese market among international markets is accepted without inventing a launch date',()=>{
  const r=verifyDetail('<h1>新型SUV「AVANCIER」を世界初公開</h1><p>日本やタイ、中国など、アジアを中心に順次発売を予定しています。</p>','https://global.honda/jp/news/2026/4261120.html',honda,{...config,lookbackDays:28},new Date('2026-12-16'))
  assert.equal(r.items[0].model,'AVANCIER')
  assert.equal('releaseDate' in r.items[0],false)
})

test('Mitsubishi direct official listing catches both changed models and flags limited windows',()=>{
  const source=config.officialSources.find(s=>s.maker==='Mitsubishi')
  const title='三菱自動車、軽スーパーハイトワゴン『デリカミニ』『eKスペース』を一部改良'
  const url='https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261203_1.html'
  const html='<a href="'+url+'">'+title+'</a>'
  assert.equal(discoverLinks(html,source,config).length,1)
  assert.deepEqual(verifyDetail('<h1>'+title+'</h1>',url,source,config,new Date('2026-12-16')).items.map(x=>x.model).sort(),['DELICA MINI','EK SPACE'])
  assert.equal(listingCoverage(html,source,new Date('2026-12-16'),28).complete,false)
  assert.equal(listingCoverage(html,source,new Date('2026-12-16'),28).oldest,'2026-12-03')
})
test('Subaru limited Japan introduction and unquoted REX model are identified',()=>{
  const source=config.officialSources.find(s=>s.maker==='Subaru')
  const title='SUBARU 米国生産 3列SUV「アセント」を日本市場に150台限定で導入'
  const url='https://www.subaru.co.jp/news/2026_11_19_153939/'
  assert.equal(discoverLinks('<a href="'+url+'">'+title+'</a>',source,config).length,1)
  assert.equal(verifyDetail('<h1>'+title+'</h1>',url,source,{...config,lookbackDays:28},new Date('2026-12-16')).items[0].model,'ASCENT')
  assert.equal(detectModels('SUBARU REX改良モデルを発表','Subaru',config.models)[0].name,'REX')
})
test('Mitsubishi Australian launch does not become a Japanese release',()=>{
  const source=config.officialSources.find(s=>s.maker==='Mitsubishi')
  const r=verifyDetail('<h1>三菱自動車、新型『パジェロ』をオーストラリア・ニュージーランドで発売</h1>','https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261215_1.html',source,config,new Date('2026-12-16'))
  assert.equal(r.reason,'overseas')
})

test('domestic unconfirmed announcement stays on hold, and motorcycles cannot become a model',()=>{
  const r=verifyDetail('<h1>新型ZR-Vを発表</h1><p>日本での発売時期は未定です。</p>','https://global.honda/jp/news/2026/4261210.html',honda,config,new Date('2026-12-16'))
  assert.equal(r.reason,'model-or-domestic-scope-unverified')
  assert.equal(verifyDetail('<h1>新型スクーターを発売</h1>','https://global.honda/jp/news/2026/4261210.html',honda,config,new Date('2026-12-16')).reason,'not-vehicle-change')
})
test('body reveals equipment and price evidence; corrections change digest',()=>{
  const make=price=>verifyDetail('<h1>「FREED」を一部改良</h1><p>国内発売。装備変更。メーカー希望小売価格'+price+'円。</p>','https://global.honda/jp/news/2026/4261210.html',honda,config,new Date('2026-12-16')).items[0]
  const a=make('1000000'),b=make('1100000')
  assert.ok(a.priceTablePresent)
  assert.ok(a.categories.includes('グレード・装備・諸元'))
  assert.notEqual(a.evidenceRevision,b.evidenceRevision)
})

test('same completed revision is suppressed, missing or revised facts and deferred items are reviewed',async()=>{
  const {isProcessedRevision}=await import('../scripts/trend-radar-ledger.mjs')
  const revision='a'.repeat(64)
  assert.equal(isProcessedRevision({status:'pending-release',evidenceRevision:revision,proof:'fixed SHA'},revision),true)
  assert.equal(isProcessedRevision({status:'published',evidenceRevision:revision,proof:'actual production run'},'b'.repeat(64)),false)
  assert.equal(isProcessedRevision({status:'deferred',evidenceRevision:revision,proof:'hold'},revision),false)
  assert.equal(isProcessedRevision({status:'published',evidenceRevision:null,proof:'missing'},null),false)
  assert.equal(isProcessedRevision({status:'published',evidenceRevision:revision},revision),false)
})

test('Mitsubishi CHAMONIX special edition in official archive becomes a domestic review candidate',()=>{
  const source=config.officialSources.find(s=>s.maker==='Mitsubishi');
  const url='https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261119_1.html'
  const title='三菱自動車、『デリカD:5』の特別仕様車「CHAMONIX（シャモニー）」を発売'
  const html='<a href="'+url+'">'+title+'</a>';
  assert.equal(discoverLinks(html,source,config).length,1);
  const row=verifyDetail('<h1>'+title+'</h1><p>全国の系列販売会社で販売を開始します。メーカー希望小売価格。</p>',url,source,{...config,lookbackDays:28},new Date('2026-12-16')).items[0];
  assert.equal(row.model,'DELICA');assert.ok(row.priceTablePresent);assert.ok(row.categories.includes('グレード・装備・諸元'));
});
