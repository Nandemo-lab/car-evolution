import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { readOfficialListing } from './trend-radar-listing-recovery.mjs';
import process from 'node:process';
import { normalize, verifyDetail, discoverLinks, listingCoverage, dateFromUrl, officialUrl, parseDate, dateJst } from './trend-radar-evidence.mjs';

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const force = args.has('--force');
const fixture = args.has('--fixture');
const outputDir = path.resolve(root, process.env.TREND_RADAR_OUTPUT || 'outputs/trend-radar');
const config = JSON.parse(await readFile(path.join(root, 'config/trend-radar-sources.json'), 'utf8'));
if (args.has('--catch-up')) config.lookbackDays = Math.max(config.lookbackDays, 28);
const now = process.env.TREND_RADAR_NOW ? new Date(process.env.TREND_RADAR_NOW) : new Date();
// The schedule is Wednesday 00:17 Asia/Tokyo, not Wednesday 00:17 UTC.
const anchor = Date.parse('2026-10-27T15:17:00Z');
const elapsedWeeks = Math.floor((now.getTime() - anchor) / (7 * 86400000));
const due = force || fixture || args.has('--catch-up') || (elapsedWeeks >= 0 && elapsedWeeks % 2 === 0);

await mkdir(outputDir, { recursive: true });

function decodeHtml(value = '') {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function detectModel(text) {
  const haystack = normalize(text);
  const known = config.models.find((model) => model.aliases.some((alias) => haystack.includes(normalize(alias))));
  if (known) return known;
  const quoted = text.match(/[「『]([^」』]{2,30})[」』]/)?.[1]?.trim();
  if (!quoted || /^(新型|特別仕様|モデル|車両|商品)/.test(quoted)) return null;
  return { name: quoted, aliases: [quoted], discovered: true };
}

function isPassengerCarAnnouncement(title, model) {
  // Official newsrooms also cover motorcycles, simulators, awards and overseas-only launches.
  // A new model must have an explicit passenger-car context before entering the review queue.
  if (/二輪|バイク|ライディング|シミュレーター|ジャーナリスト|研究者|RJC/.test(title)) return false;
  if (/中国合弁|中国市場|欧州市場|米国市場|インド市場|タイ市場|海外専用/.test(title)) return false;
  if (config.models.some((known) => known.name === model.name)) return true;
  return /乗用車|軽乗用車|SUV|ミニバン|セダン|乗用EV|PHEV/.test(title)
    && /日本|国内|発売/.test(title);
}

function isRecent(date) {
  if (!date) return false;
  const age = now.getTime() - date.getTime();
  return age >= -86400000 && age <= config.lookbackDays * 86400000;
}

async function fetchText(url, officialBase) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let current = url;
      for (let redirect = 0; redirect < 4; redirect++) {
        const response = await fetch(current, {
          headers: { 'user-agent': 'CarVista-Trend-Radar/1.0 (+https://carvista.jp/)' },
          signal: AbortSignal.timeout(12000),
          redirect: officialBase ? 'manual' : 'follow',
        });
        if ([301,302,303,307,308].includes(response.status) && officialBase) {
          current = officialUrl(response.headers.get('location'), officialBase);
          if (!current) throw new Error('Redirect outside official source');
          continue;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const content = await response.text();
        if (content.length > 5_000_000) throw new Error('Response exceeds source size limit');
        return content;
      }
      throw new Error('Too many redirects');
    } catch (error) {
      if (attempt) throw error;
      await new Promise(r => setTimeout(r, 500));
    }
  }
}

function extractTrendItems(xml) {
  const items = [];
  for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const block = match[1];
    const title = decodeHtml((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const model = detectModel(title);
    if (!model) continue;
    const traffic = decodeHtml((block.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/i) || [])[1] || '');
    const published = decodeHtml((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    items.push({ model: model.name, title, traffic, published });
  }
  return items;
}

async function repositoryCorpus() {
  const entries = await readdir(root, { withFileTypes: true });
  const htmlFiles = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.html')).map((entry) => entry.name);
  const srcFiles = [];
  for (const directory of ['src/cars', 'src/data/comparisons']) {
    try {
      for (const entry of await readdir(path.join(root, directory), { withFileTypes: true })) {
        if (entry.isFile()) srcFiles.push(path.join(directory, entry.name));
      }
    } catch {}
  }
  return normalize([...htmlFiles, ...srcFiles].join(' '));
}

function fixtureData() {
  return {
    official: [
      { maker: 'Honda', title: '新型「TEST CAR」を発売', url: 'https://example.invalid/test-car', date: now.toISOString().slice(0, 10), model: 'VEZEL' },
      { maker: 'Honda', title: '大型二輪車「TEST BIKE」を発売', url: 'https://example.invalid/test-bike', date: now.toISOString().slice(0, 10), model: 'TEST BIKE' },
      { maker: 'Nissan', title: '中国合弁会社が新型PHEV SUV「NX7」を発売', url: 'https://example.invalid/nx7', date: now.toISOString().slice(0, 10), model: 'NX7' },
    ],
    trends: [{ model: 'VEZEL', title: '新型ヴェゼル', traffic: '1,000+', published: now.toUTCString() }],
  };
}

const status = {
  generatedAt: now.toISOString(),
  due,
  mode: fixture ? 'fixture' : 'live',
  lookbackDays: config.lookbackDays,
  sources: [],
  socialSignals: {
    x: '取得なし（認証不要で安定した公式検索APIがないため）',
    instagram: '取得なし（認証不要で安定した公式検索APIがないため）',
    youtube: '取得なし（APIキー不要の横断検索を使用しないため）',
  },
  candidates: [],
  holds: [],
  errors: [],
};

if (!due) {
  await writeFile(path.join(outputDir, 'result.json'), JSON.stringify(status, null, 2));
  console.log(JSON.stringify({ due: false, candidateCount: 0, reason: '14-day gate' }));
  process.exit(0);
}

let official = [];
let trends = [];
if (fixture) {
  ({ official, trends } = fixtureData());
} else {
  for (const source of config.officialSources) {
    try {
      const listing = await readOfficialListing(source, async()=>{
        let html = await fetchText(source.url, source.url);
        if (source.renderedListing) {
          // The public Suzuki listing loads release links dynamically. Use an
          // ordinary Chromium render on the same official origin; do not treat
          // the static navigation shell as an empty successful research run.
          if (!process.env.RADAR_PLAYWRIGHT_MODULE) throw new Error('Rendered newsroom requires installed Chromium');
          const { chromium } = await import(process.env.RADAR_PLAYWRIGHT_MODULE);
          const browser = await chromium.launch({headless:true});
          try {
            const page = await browser.newPage({serviceWorkers:'block'});
            await page.route('**/*', route => {
              const url = route.request().url();
              return officialUrl(url,source.url) ? route.continue() : route.abort();
            });
            await page.goto(source.url,{waitUntil:'domcontentloaded',timeout:30000});
            await page.locator('dl a[href*="/release/"]').first().waitFor({ timeout: 20000 });
            html = await page.content();
          } finally { await browser.close(); }
        }
        return html;
      }, url=>fetchText(url,source.url));
      let html=listing.html;
      if(listing.partial){
        status.errors.push(`${source.maker}: primary newsroom coverage unproven; ${listing.primaryError}`);
        status.holds.push({maker:source.maker,url:listing.source,reason:'supplementary-official-homepage-partial-coverage-only'});
      }
      let coverage = listingCoverage(html,source,now,config.lookbackDays);
      if (coverage && !coverage.complete && source.manualFullListing) {
        // The official product-news search sends result links through its explicitly
        // delegated search provider. Only that HTTPS host can resolve a search
        // result; the final destination MUST be the maker's own release URL.
        try {
          if (!officialUrl(source.manualFullListing,source.url) || !process.env.RADAR_PLAYWRIGHT_MODULE) throw Error('Official archive unavailable');
          if (source.maker !== 'Mitsubishi') throw Error('No verified archive adapter');
          const listing = new URL(source.manualFullListing);
          for (const [key,value] of Object.entries({kw:'',page:'1',ie:'u',target:'all','newstag[]':'商品・技術情報',newsyear:'',newsmonth:'',ord:'d',disp_num:'20'})) listing.searchParams.set(key,value);
          const delegated = 'search-mmc.dga.jp';
          const { chromium }=await import(process.env.RADAR_PLAYWRIGHT_MODULE);
          const browser=await chromium.launch({headless:true});
          try {
            const page=await browser.newPage();
            await page.route('**/*', route=>{
              const request = new URL(route.request().url());
              return officialUrl(request.href,source.url) || (request.protocol==='https:' && request.hostname===delegated && !request.port && !request.username && !request.password) ? route.continue():route.abort();
            });
            await page.goto(listing.href,{waitUntil:'domcontentloaded',timeout:30000});
            const links=page.locator('a[href^="https://search-mmc.dga.jp/api/search_result_api.php?go="]');
            await links.first().waitFor({timeout:30000});
            const rows=await links.evaluateAll(nodes=>nodes.map(n=>({href:n.href,text:n.textContent})));
            const dated=rows.map(row=>({...row,date:parseDate(row.text)})).filter(r=>r.date);
            if (!dated.length) throw Error('No dated official archive results');
            const oldest=dated.reduce((a,b)=>a.date<b.date?a:b).date;
            const requestedCutoff=new Date(now.getTime()-config.lookbackDays*86400000);
            const inWindow=dated.filter(r=>dateJst(r.date)>=dateJst(requestedCutoff) && dateJst(r.date)<=dateJst(now));
            if (inWindow.length>20) throw Error('Archive discovery limit reached');
            const safeLinks=[];
            for (const row of inWindow) {
              // The delegated links originate in the maker's actual rendered UI.
              const tracker=new URL(row.href);
              if (tracker.protocol!=='https:' || tracker.hostname!==delegated || tracker.pathname!=='/api/search_result_api.php' || tracker.username || tracker.password || tracker.port) throw Error('Unapproved archive link');
              const response=await fetch(tracker.href,{redirect:'manual',signal:AbortSignal.timeout(10000)});
              const target=officialUrl(response.headers.get('location'),source.url);
              if (![301,302,303,307,308].includes(response.status) || !target || !new URL(target).pathname.startsWith(source.detailPathPrefix) || !dateFromUrl(target)) throw Error('Archive result did not resolve to official release');
              if (dateJst(dateFromUrl(target))!==dateJst(row.date)) throw Error('Archive and release dates differ');
              const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
              safeLinks.push('<a href="'+escape(target)+'">'+escape(row.text)+'</a>');
            }
            html += safeLinks.join('');
            coverage={oldest:dateJst(oldest),complete:dateJst(oldest)<=dateJst(requestedCutoff)};
          } finally { await browser.close(); }
        } catch(error) {
          status.holds.push({maker:source.maker,url:source.manualFullListing,reason:'official-archive-fetch-failed',detail:error.message});
        }
      }
      if (coverage && !coverage.complete) {
        status.holds.push({maker:source.maker,url:source.manualFullListing,reason:'limited-newsroom-listing-window-manual-review-required',oldest:coverage.oldest});
        status.errors.push(source.maker+': entire lookback window not proven; recovery required');
      }
      const discovered = discoverLinks(html, source, config).filter(item => {
        const date = dateFromUrl(item.url);
        const oldYear = new URL(item.url).pathname.match(/\/(20\d{2})\//)?.[1];
        if (oldYear && Number(oldYear) < now.getFullYear()-1) return false;
        return !date || isRecent(date) || now - date <= (config.lookbackDays + 1) * 86400000;
      });
      const queue = discovered.slice(0, 20);
      if (!/<a\b/i.test(html)) throw new Error('No links in official newsroom response');
      if (discovered.length > queue.length) status.errors.push(`${source.maker}: detail discovery limit reached; manual coverage review needed`);
      const items = [];
      const holds = [];
      // Bounded parallelism; respect official hosts, never fetch arbitrary linked domains.
      for (let i = 0; i < queue.length; i += 3) {
        const checks = await Promise.all(queue.slice(i, i + 3).map(async candidate => {
          try {
            return { candidate, ...verifyDetail(await fetchText(candidate.url, source.url), candidate.url, source, config, now) };
          } catch (error) {
            status.errors.push(`${source.maker}: official detail fetch failed: ${candidate.url} ${error.message}`);
            return { candidate, reason: 'detail-fetch-failed' };
          }
        }));
        for (const check of checks) {
          if (check.items) items.push(...check.items);
          else if (!['outside-window', 'not-vehicle-change', 'overseas'].includes(check.reason)) holds.push({url:check.candidate.url, reason:check.reason});
        }
      }
      status.holds.push(...holds.map(h => ({...h,maker:source.maker})));
      official.push(...items);
      status.sources.push({ type: 'official', name: source.maker, url: source.url, ok: !listing.partial, ...(listing.partial ? {partialRecovery:listing.source} : {}), discovered: discovered.length, checked:queue.length, matches: items.length, holdCount:holds.length, ...(coverage ? {listingCoverage:coverage} : {}) });
    } catch (error) {
      status.sources.push({ type: 'official', name: source.maker, url: source.url, ok: false, matches: 0 });
      status.errors.push(`${source.maker}: ${error.message}`);
    }
  }
  for (const source of config.trendSources) {
    try {
      const xml = await fetchText(source.url);
      const items = extractTrendItems(xml);
      trends.push(...items);
      status.sources.push({ type: 'search-trend', name: source.name, url: source.url, ok: true, matches: items.length });
    } catch (error) {
      status.sources.push({ type: 'search-trend', name: source.name, url: source.url, ok: false, matches: 0 });
      status.errors.push(`${source.name}: ${error.message}`);
    }
  }
}

const corpus = await repositoryCorpus();
for (const item of official) {
  const model = config.models.find((entry) => entry.name === item.model) || { name: item.model, aliases: [item.model] };
  if (fixture && !isPassengerCarAnnouncement(item.title, model)) continue;
  if (!fixture && item.evidence !== 'official-detail') continue;
  const trendMatches = trends.filter((trend) => trend.model === item.model);
  const overlap = model.aliases.some((alias) => corpus.includes(normalize(alias)));
  const score = {
    officialEvidence: 40,
    searchDemand: trendMatches.length ? 20 : 0,
    socialBuzz: 0,
    uniqueValue: overlap ? 5 : 15,
    monetization: 5,
    assetEfficiency: overlap ? 5 : 2,
  };
  const total = Object.values(score).reduce((sum, value) => sum + value, 0);
  // Official changes must be reviewed even when an existing model is not trending.
  // Popularity ranks the queue; it must never suppress maintenance.
  status.candidates.push({
    ...item,
    total,
    priority: total >= config.candidateThreshold ? 'high' : 'maintenance',
    score,
    existingCoverage: overlap ? 'あり（既存ページとの差分確認が必要）' : '明確な一致なし',
    searchTrendEvidence: trendMatches,
    socialEvidence: '未取得。SNS話題性は加点していない。',
    productionSpec: {
      required: ['公式発表の変更点整理', '既存URLとの検索意図重複確認', '比較対象の年式・型式・グレード固定', '既存Master Assetの適合確認'],
      imagePolicy: overlap ? '既存Assetを優先。適合しなければ制作前HOLD。' : '公式外観資料を確定できるまでAsset制作禁止。',
      publish: '本人承認まで非公開',
    },
  });
}

status.candidates.sort((a, b) => b.total - a.total || a.model.localeCompare(b.model, 'ja'));
const fingerprint = createHash('sha256')
  .update(status.candidates.map((candidate) => `${candidate.model}|${candidate.url}|${candidate.date}|${candidate.evidenceRevision || 'fixture'}`).join('\n'))
  .digest('hex')
  .slice(0, 16);
status.fingerprint = fingerprint;

const report = [
  '# CarVista Trend Radar',
  '',
  `- 調査日時: ${status.generatedAt}`,
  `- 対象期間: 過去${status.lookbackDays}日`,
  `- 有力候補: ${status.candidates.length}件`,
  `- Fingerprint: ${fingerprint}`,
  '',
  '## 信号の扱い',
  '',
  '- 公式発表: メーカー公式ページのみを根拠に採用',
  '- 検索需要: Google Trends Japan RSSに車名が現れた場合のみ加点',
  '- SNS: 認証不要で安定取得できないため未取得・未加点',
  '',
  ...(status.candidates.length ? status.candidates.flatMap((candidate, index) => [
    `## ${index + 1}. ${candidate.model}（${candidate.total}/100）`,
    '',
    `- 公式発表: [${candidate.title}](${candidate.url})`,
    `- 発表日: ${candidate.date}`,
    `- 変更分類: ${candidate.categories?.join(' / ') || '要確認'}`,
    `- 既存重複: ${candidate.existingCoverage}`,
    `- 検索トレンド: ${candidate.searchTrendEvidence.length ? candidate.searchTrendEvidence.map((item) => item.title).join(' / ') : '確認なし'}`,
    `- SNS: ${candidate.socialEvidence}`,
    `- 画像方針: ${candidate.productionSpec.imagePolicy}`,
    '- 公開: 本人承認まで行わない',
    '',
  ]) : ['## 結果', '', '有力候補なし。Issue・画像・ページ制作は行わない。', '']),
  '## 確認保留（公式詳細の証拠不足）',
  ...status.holds.map(h => `- ${h.maker}: ${h.reason} — ${h.url}`),
  '',
  '## 取得エラー',
  '',
  ...(status.errors.length ? status.errors.map((error) => `- ${error}`) : ['- なし']),
  '',
].join('\n');

await Promise.all([
  writeFile(path.join(outputDir, 'result.json'), JSON.stringify(status, null, 2)),
  writeFile(path.join(outputDir, 'report.md'), report),
]);
console.log(JSON.stringify({ due: true, candidateCount: status.candidates.length, fingerprint, errors: status.errors.length }));

const healthyOfficialSources = status.sources.filter((source) => source.type === 'official' && source.ok).length;
if (!fixture && (healthyOfficialSources !== config.officialSources.length || status.errors.length)) {
  console.error(`Source health degraded: ${healthyOfficialSources}/${config.officialSources.length}`);
  process.exitCode = 2;
}



