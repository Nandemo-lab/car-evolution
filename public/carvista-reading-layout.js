/* Editorial restructuring. Original source text/links remain available; no new data, network, or calculation changes. */
(()=>{
 const main=document.querySelector('main');if(!main)return;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const details=(label)=>{const d=el('details','cv-reading-more');d.append(el('summary','',label),el('div'));return [d,d.lastChild]};
 const list=(sentences)=>{const ul=el('ul','cv-reading-points');for(const s of sentences)ul.append(el('li','',s));return ul};
 const sentences=t=>(t.match(/[^。！？]+[。！？]+|[^。！？]+$/g)||[]).map(x=>x.trim()).filter(Boolean);
 // This exact, source-backed block is editorially structured rather than automatically summarized.
 const target=main.querySelector('section[data-phase13-sixth="cars/alphard.html"]');
 if(target){
   const original=target.querySelector(':scope > p');const links=target.querySelector(':scope > p:nth-of-type(2)');
   if(original&&links&&original.textContent.includes('2002年5月のFFが1840kg、4WDが1940kg')&&original.textContent.includes('2005年4月のMZ')){
     const box=el('div','cv-reading-special');
     target.querySelector('h2').textContent='初代アルファード｜購入前のチェック';
     box.append(el('p','cv-reading-intro','同じ初代でも、定員・駆動方式・指定燃料は異なります。購入前に3つを確認。'));
     const checks=el('div','cv-reading-checks');
     for(const [a,b] of [['定員','7人／8人'],['駆動','FF／4WD'],['燃料','レギュラー／プレミアム']]){const d=el('div');d.append(el('strong','',a),el('span','',b));checks.append(d)}
     box.append(checks,el('h3','','2002年5月｜G MZ・3.0L・7人'));
     const table=el('table','cv-reading-table');table.setAttribute('aria-label','2002年5月 G MZ 7人の駆動と車重');
     const head=el('thead'),hr=el('tr');for(const h of ['駆動','車両重量','型式']){const th=el('th','',h);th.scope='col';hr.append(th)}head.append(hr);table.append(head);
     const tb=el('tbody');for(const row of [['FF','1,840 kg','MNH10W'],['4WD','1,940 kg','MNH15W']]){const tr=el('tr');row.forEach((v,i)=>{const td=el('td');td.append(i===1?el('strong','',v):document.createTextNode(v));tr.append(td)});tb.append(tr)}table.append(tb);
     box.append(table,el('p','cv-reading-note','両車の外寸：4,800 × 1,805 × 1,935 mm。外観画像だけでは駆動方式は判別できません。MZのFFには8人仕様もあります。'));
     box.append(el('h3','','ASとMS｜FF・8人'));
     const t2=el('table','cv-reading-table');t2.setAttribute('aria-label','ASとMSの指定燃料と車重');
     const h2=el('thead'),tr2=el('tr');for(const h of ['グレード','指定燃料','車両重量']){const th=el('th','',h);th.scope='col';tr2.append(th)}h2.append(tr2);t2.append(h2);
     const b2=el('tbody');for(const row of [['AS 2.4L','レギュラー','1,780 kg'],['MS 3.0L','プレミアム','1,850 kg']]){const tr=el('tr');row.forEach((v,i)=>{const td=el('td');td.append(i===2?el('strong','',v):document.createTextNode(v));tr.append(td)});b2.append(tr)}t2.append(b2);
     box.append(t2,el('p','cv-reading-note','両車の外寸：4,845 × 1,830 × 1,935 mm。'));
     const [later,laterBody]=details('2005年4月｜改良後の違い');
     const dl=el('dl','cv-reading-specs');
     for(const [a,b] of [['MZ／Gエディション','全長4,840 mm。室内高1,390／1,355 mm。2002年のMZ（4,800 mm）とは別に確認。'],['AX／MX L サイドリフト','FF・4WDともに7人。通常8人仕様より同駆動で50 kg重い。AXはレギュラー・4速AT、MXはプレミアム・5速AT。'],['AS／MS・7人','エアロ系は4,865 × 1,830 × 1,935 mm。通常MZより幅25 mm大きい。燃料・変速機も異なる。'],['AX／AX L・通常8人','同駆動で外寸・重量・燃費が同じ。Lは16インチアルミ標準、ムーンルーフはオプション。']]){const d=el('div');d.append(el('dt','',a),el('dd','',b));dl.append(d)}
     laterBody.append(dl);box.append(el('h3','','現車で確認すること'),list(['車検証：定員・駆動・型式。','立体駐車場：高さ・重量制限と車庫の横余白。','座席・荷室：7人は2＋2＋3、通常8人は2＋3＋3。必要席数と三列目使用時の荷物を確認。','乗降装置の動作・整備履歴・燃料単価。']));
     box.append(later);
     const [raw,rawBody]=details('元の解説・詳しい条件を読む');rawBody.append(original.cloneNode(true));box.append(raw);
     const [more,body]=details('関連する詳しい比較・メーカー資料');const ul=el('ul','cv-reading-links');for(const a of links.querySelectorAll('a')){const li=el('li');li.append(a.cloneNode(true));ul.append(li)}body.append(ul);box.append(more);
     original.replaceWith(box);links.remove();
   }
 }
 // Format the other dense paragraphs without inventing summaries or changing words.
 // Policy, form instructions, existing disclosure and embedded markup are not rewritten.
 for(const p of [...main.querySelectorAll('section>p,article>p')]){
   if(p.closest('.cv-reading-special,details,form,.policy,.policy-page-section,.static-crawl-fallback,[data-ownership-section],.offer-compare')||p.parentElement.querySelector(':scope > form')||p.children.length||p.hasAttribute('id')||p.hasAttribute('role')||p.hasAttribute('aria-live')||p.className)continue;
   const text=p.textContent.trim();if(text.length<180)continue;
   const parts=sentences(text);if(parts.length<3)continue;
   // Retain every sentence, in its original order. The first is the lead only on actual answer sections.
   const parent=p.parentElement;const isAnswer=parent.classList.contains('guide-answer')||parent.classList.contains('comparison-answer');
   const wrap=el('div','cv-reading-block');wrap.dataset.originalLength=String(text.length);
   if(isAnswer){wrap.append(el('p','cv-reading-lead',parts.shift()));}
   if(parts.length>4&&!isAnswer){wrap.append(list(parts.slice(0,3)));const [d,body]=details('続き・詳しい条件を読む');body.append(list(parts.slice(3)));wrap.append(d);}
   else{wrap.append(list(parts))}
   p.replaceWith(wrap);
 }
})();
