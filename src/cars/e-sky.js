const generations = [{
  numeral:'I', era:'初代・現行', title:'e SKY', code:'ZAA-KBAAS',
  startYear:'2026', yearRange:'2026年11月16日～現在', period:'2026年11月16日〜現在',
  image:'/images/cars/e-sky/e-sky-2026-studio-v1.webp', excludeFromYearFinder:true,
  annotations:[{x:70,y:43,label:'数字を思わせるLEDランプ',dir:'top',labelX:69},{x:67,y:62,label:'黒いロアバンパー',dir:'bottom',labelX:68}],
  facelift:{fromYear:'2026',toYear:'現在',note:'掲載画像はX・イマージョンブルーパールメタリック／ブラック2トーンルーフ代表。A・Gは装備やホイール条件が異なります。',points:['2026年11月16日発売','A／G／Xの3機種','前輪駆動・26kWhバッテリー']},
}]

export default {
  eyebrow:'NEW MODEL',vehicleName:'e SKY',brand:'スズキ',maker:'SUZUKI',order:37,
  aliases:['e SKY','ESKY','eスカイ','イースカイ','いーすかい','軽EV','ZAA-KBAAS','KBAAS'],
  designRole:'スズキ初の軽乗用EV。2026年11月16日発売の3機種を公式条件で整理。',
  designIdentity:['Digital lamp','HEARTECT-e','Kei EV'],designAvoid:['concept Vision e-Sky','accessory kit','grade mixing'],
  representativeGrade:'X・2WD',representativeColor:'イマージョンブルーパールメタリック ブラック2トーンルーフ',heroScrim:'8, 10, 13',
  references:{checkedAt:'2026年12月1日',items:[
    {generations:'初代',label:'スズキ 新型e SKY公式発表（発売日・価格・仕様）',url:'https://www.suzuki.co.jp/release/a/2026/1006/index.html'},
    {generations:'初代',label:'スズキ 主要装備・主要諸元表（型式・機種差）',url:'https://www.suzuki.co.jp/car/esky/detail/pdf/detail.pdf'},
    {generations:'初代',label:'e SKY公式Webカタログ',url:'https://www.suzuki.co.jp/car/esky/'},
  ]},
  tagline:'2026年11月16日発売。A・G・Xの装備とEV仕様を公式情報で確認。',
  heroImage:'/images/cars/e-sky/e-sky-2026-studio-v1.webp',homeCardImage:'/images/top-cards/e-sky.webp',
  generationGuide:{title:'初代e SKYの3機種',intro:'2026年11月16日に発売した前輪駆動の軽EV。価格は機種ごとのメーカー希望小売価格で、登録費用や充電設備費を含みません。掲載画像はX代表です。',layout:'chronology',items:[{title:'初代 e SKY',description:'Aは受注生産、GとXは装備差があります。外観だけで車載画面や全方位カメラの有無を決めず、機種とメーカーオプションを確認します。',meta:'A／G／X · 2026年11月16日発売'}]},
  evolutionNotes:[
    {title:'外観',text:'角丸の灯火内にデジタル数字を思わせるグラフィック。細い黒色フロントパネルと黒いロア部で見分けます。',meta:'X代表'},
    {title:'航続と価格の条件',text:'26kWh電池のWLTC一充電走行距離310kmは審査値です。メーカー希望小売価格はA 212万円、G 239万円、X 279万円。実際の走行距離、登録費用、充電設備費は別に確認します。',meta:'前輪駆動・2026年発売時'},
    {title:'AとG・Xの選び方',text:'Aは受注生産。Gで10.1インチディスプレイオーディオと全方位モニター用カメラを希望する場合はメーカーオプション条件を確認し、Xの標準装備と見積りを並べます。',meta:'機種と装着条件を確認'},
    {title:'中古車の確認',text:'発売後の掲載車でも、型式ZAA-KBAAS、A／G／X、オプション、保証条件と充電設備の有無を現車・書類で確認します。相場や登録台数を推測で掲載しません。',meta:'個別の販売条件'},
  ],
  guides:[
    {href:'/cars/spacia.html',label:'SPACIAを見る',description:'同じスズキ軽乗用車の世代を確認。',image:'/images/top-cards/spacia.webp'},
    {href:'/cars/hustler.html',label:'HUSTLERを見る',description:'軽クロスオーバーとの外観差を確認。',image:'/images/top-cards/hustler.webp'},
    {href:'/cars/roox.html',label:'ROOXを見る',description:'日産の軽乗用車系譜を確認。',image:'/images/top-cards/roox.webp'},
  ],
  seo:{title:'e SKY 発売日・A/G/Xの違い｜スズキ軽EVを画像で確認 | CarVista',description:'2026年11月16日発売のスズキe SKY。A・G・Xの装備条件、26kWh電池とWLTC310km、価格と充電設備の確認点を公式資料で整理。'},
  defaultIndex:0,generations,
}
