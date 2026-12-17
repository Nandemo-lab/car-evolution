// Each case names the exact comparison already covered by the guide. No
// official fuel or electric consumption figure is manufactured or prefilled.
const configs=Object.freeze({
 'prius-60-hev-vs-phev-choice':{
  sources:['https://global.toyota/jp/newsroom/toyota/38482486.html','https://global.toyota/jp/newsroom/toyota/38869540.html'],
  hev:'2023年 HEV Z・2WD',phev:'2023年 PHEV Z・2WD',
  context:'通勤の往復と週末の長距離を分け、充電可能な日に電気走行できる距離を見積もります。Z・2WD同士の購入総額で比較し、型式MXWH60とMXWH61の混同に注意します。'
 },
 'rav4-50-hybrid-vs-phv-choice':{
  sources:['https://global.toyota/jp/newsroom/toyota/27546080.html','https://global.toyota/jp/newsroom/toyota/32665832.html'],
  hev:'2019年 HYBRID G・E-Four',phev:'2020年 PHV G Z・4WD',
  context:'自宅充電の有無に加え、休日の遠出や冬季・空調で電気走行できない距離を見込みます。比較する中古個体の駆動、タイヤ、電池・充電ケーブルの状態と保証を確認し、2025年以降の新世代の数値を流用しません。'
 },
 'harrier-80-hev-vs-phev-2022':{
  sources:['https://global.toyota/jp/newsroom/toyota/38025245.html'],
  hev:'2022年10月改良 HEV候補',phev:'2022年10月 PHEV Z',
  context:'2022年改良期の候補を揃え、同じ走行計画で比較します。給電・後席装備や駆動方式の差による価値を電気代の差だけで評価せず、集合住宅では駐車位置・工事可否・充電料金の条件を事前に確認します。'
 }
})
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const field=(name,label,min,max,step,required=true,placeholder='')=>`<label>${escape(label)}<input name="${name}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" ${required?'required':''}${placeholder?' placeholder="'+escape(placeholder)+'"':''}></label>`
export function phevCalculatorFor(guide){
 const c=configs[guide.slug]
 if(!c)return null
 if(!c.sources.every(url=>guide.sources.some(s=>s.url===url)))throw Error('PHEV source selection does not match: '+guide.slug)
 const html=`<section class="voxy-fuel-choice" data-phev-section aria-labelledby="phev-cost-title"><h2 id="phev-cost-title">充電できる距離からHEV・PHEVの費用を試算</h2><p>${escape(c.context)}</p><p>以下は利用者が入力する見積もりで、公表燃費や充電後の実航続距離の保証ではありません。電力量は充電口ではなく、充電ロス込みで電力メーターから購入する100km当たりのkWhを入力してください。EV走行の割合は1年間の走行距離に占める割合です。</p><form data-phev-cost data-hev-label="${escape(c.hev)}" data-phev-label="${escape(c.phev)}">${field('distance','年間走行距離（km）',0,100000,1)}${field('gasPrice','ガソリン単価（円/L）',1,1000,0.1)}${field('electricPrice','充電の電力単価（円/kWh）',0,1000,0.1)}${field('evShare','電気走行割合（%）',0,100,0.1)}${field('hevEconomy','HEVの想定燃費（km/L）',0.1,100,0.1)}${field('phevGasEconomy','PHEVの充電切れ後の想定燃費（km/L）',0.1,100,0.1)}${field('wallKwh100km','電力量（充電ロス込み、kWh/100km）',0.1,200,0.1)}${field('hevPrice',c.hev+'の購入総額（円）',0,100000000,1)}${field('phevPrice',c.phev+'の購入総額（円）',0,100000000,1)}${field('chargerCost','充電工事・設備の追加費用（円）',0,100000000,1,true,'追加なしなら0円')}${field('holdingYears','保有予定年数（年）',1,20,1)}<details><summary>維持費と売却額も含める（任意）</summary><p>購入総額・充電設備費・ガソリン・電気代と重複しない税、保険、整備・車検、費用に含めたいローン金利や充電契約の固定料金を年額で入力します。売却額は選択した保有年数の場合だけ。わからない額は空欄にしてください。</p><div class="voxy-fuel-extra-fields">${field('hevOther','HEVの年間その他費用（円）',0,10000000,1,false)}${field('phevOther','PHEVの年間その他費用（円）',0,10000000,1,false)}${field('hevResale','HEVの売却見込額（円）',0,100000000,1,false)}${field('phevResale','PHEVの売却見込額（円）',0,100000000,1,false)}</div></details><button type="submit">充電条件と保有期間の費用を比較</button></form><output data-phev-result aria-live="polite">見積条件を入力すると比較できます。</output><p>電気だけで走る割合0%・100%も同じ条件で比較します。設備費が購入総額に含まれるときは追加費用を0円にし、二重計上しないでください。電気の購入単価が変わる場合は利用する場所を分け、実際の請求で確認します。</p></section>`
 return {html,modulePath:'/src/phev-cost-page.js'}
}
