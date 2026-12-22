// Individual editorial diagrams, anchored to the same published page's
// dated source statements. Do not infer individual seat arrangement,
// luggage capacity, real body shape, or parking clearance from externals.
const seats = [
  {path:'/sienta-10-seats-used-check.html', title:'2022年発売時：5人と7人の使い分け', required:['2022年8月発売の3代目シエンタには5人乗りと7人乗りがあります。','5人乗りの荷室と7人乗りの3列目は用途が違う'], cards:[['5人乗り',2,'荷室を優先'],['7人乗り',3,'3列目を使う']], condition:'発売時の定員・列数。候補個体の車検証と現車を確認。'},
  {path:'/freed-2024-seats-used-check.html', title:'2024年6月発売時：CROSSTARの座席', required:['CROSSTARの5人乗りは2列仕様、6人乗りは3列仕様'], cards:[['5人乗り',2,'2列仕様'],['6人乗り',3,'3列仕様']], condition:'CROSSTAR通常仕様。AIR・AIR EX、後年改良や福祉車両は別条件。'},
  {path:'/serena-c28-seats-check.html', title:'通常車とマルチボックスの違い', required:['通常ガソリン2WD X XVパッケージは8人乗り','マルチボックスは2列シート・5人乗り','通常車の三列目を畳むだけでは同じ固定収納にはなりません'], cards:[['通常車 8人乗り',3,'ガソリン2WD X XV'],['マルチボックス 5人乗り',2,'同ベース車・固定収納']], condition:'2025年12月発表。e-POWER AUTECHベースのマルチボックスは4人。'},
]
function seatFigure(item) {
 return '<figure class="cv-ux-specific-figure cv-ux-seat-figure" aria-label="'+item.title+'"><figcaption>'+item.title+'</figcaption><div class="cv-ux-seat-grid">'+item.cards.map(([label,rows,detail])=>'<div><strong>'+label+'</strong><span>'+detail+'</span><div class="cv-ux-seat-rows" aria-label="'+rows+'列">'+Array.from({length:rows},(_,i)=>'<span>第'+(i+1)+'列</span>').join('')+'</div></div>').join('')+'</div><p>'+item.condition+' 図は列数の概念図（実寸・各列の座席配置ではありません）。</p></figure>'
}
function garageFigure() {
 const max=1730
 return '<figure class="cv-ux-specific-figure cv-ux-garage-figure" aria-label="車幅上限1700mmと二仕様の比較"><figcaption>車幅上限1,700 mmと2仕様</figcaption><div class="cv-ux-garage-legend"><span>公表車幅</span><span>縦線＝幅の上限</span></div>'+
  [['2014年1月 X・FF・8人',1695,'上限との差 +5 mm'],['2014年4月 Si・FF・8人',1730,'上限超過 30 mm']].map(([name,value,result])=>'<div class="cv-ux-garage-row"><div><strong>'+name+'</strong><b>'+value.toLocaleString('ja-JP')+' mm</b></div><div class="cv-ux-garage-track" aria-hidden="true"><span class="cv-ux-garage-width" style="width:'+(value/max*100).toFixed(4)+'%"></span><span class="cv-ux-garage-limit" style="left:'+(1700/max*100).toFixed(4)+'%"></span></div><p class="cv-ux-garage-result">'+result+'</p></div>').join('')+'<p>メーカー公表外寸と仮定の車幅上限の差です。ミラー・乗降・設備規則を含む駐車可否の保証ではありません。</p></figure>'
}
export function specificFigureFor(path,html) {
 const item=seats.find(x=>x.path===path)
 if(item&&item.required.every(text=>html.includes(text)))return seatFigure(item)
 if(path==='/noah-80-2014-x-si-eight-1700mm-parking-width.html'&&['1月Xは4695×1695×1825mm','4月Siは4710×1730×1825mm','幅1700mmの車庫規約','1695mmで公表値の差5mm','1730mmで公表幅が上限を超える'].every(text=>html.includes(text)))return garageFigure()
 return ''
}
