/** Isolated, design-only locked route review; never copy into release directory. */
import {readFileSync,writeFileSync,unlinkSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {compileRouteCss} from './candidate-src/scripts/ux-performance.mjs';
const root='stage-locked-preview',src='stage-heritage';
const paths=JSON.parse(readFileSync('candidate-src/docs/operations/seo-growth-27-lock-review-20261220.json')).lockReview.map(x=>x.path)
const css=readFileSync('candidate-src/src/ux-renewal.css','utf8')+readFileSync('candidate-src/src/ux-adventure.css','utf8')
const digest=x=>createHash('sha256').update(x).digest('hex')
const report=[]
for(const path of paths){
 const rel=path.slice(1),before=readFileSync(src+'/'+rel,'utf8');
 const kind=path.startsWith('/cars/')?'vehicle':before.includes('comparison-hero')?'comparison':'guide';
 const style='<style data-cv-d-locked-preview>'+compileRouteCss(css,kind)+'</style>';
 const after=before.replace(/<!--[\s\S]*?-->|<main\b[^>]*>/gi,tag=>tag.startsWith('<!--')?tag:tag.replace('<main','<main data-cv-ux="'+kind+'"')).replace(/<body(?=[\s>])/i,'<body data-cv-adventure').replace(/<\/head\s*>/i,style+'</head>');
 if(after.replace(style,'').replace(' data-cv-ux="'+kind+'"','').replace(' data-cv-adventure','')!==before)throw Error('Non-design change '+path)
 unlinkSync(root+'/'+rel);writeFileSync(root+'/'+rel,after);
 report.push({path,kind,original_sha256:digest(before),preview_sha256:digest(after),release_untouched:digest(readFileSync(src+'/'+rel))===digest(before)});
}
writeFileSync('evidence/locked-preview.json',JSON.stringify({scope:'EXCLUDED FROM RELEASE; style-only isolated preview',pages:report.length,all_release_unchanged:report.every(x=>x.release_untouched),routes:report},null,2)+'\n');
