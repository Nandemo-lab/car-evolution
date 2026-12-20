const generations = [
  {numeral:'I',era:'国内初代',title:'P15型',code:'P15 / RP15 / SNP15',startYear:'2020',yearRange:'2020–2026',period:'2020年6月30日〜2026年6月',image:'/images/cars/kicks/kicks-p15-2020-studio-v1.webp',annotations:[{x:72,y:43,label:'ダブルVモーショングリル',dir:'top',labelX:70},{x:78,y:36,label:'細いLEDヘッドランプ',dir:'top',labelX:83}],facelift:{fromYear:'2020',toYear:'2026',note:'掲載画像は2020年発売時のX ツートーンインテリアエディション代表。2022年追加の4WDやAUTECH等の専用外装とは分けて確認します。',points:['2020年6月30日：国内発売','第1世代e-POWER（発売時）','P15系を車検証で確認']}},
  {numeral:'II',era:'国内2代目・現行',title:'P16型',code:'P16 / SNP16',startYear:'2026',yearRange:'2026–現在',period:'2026年6月18日〜現在',image:'/images/cars/kicks/kicks-2026-studio-v1.webp',annotations:[{x:69,y:38,label:'横基調グリルと上下2段の灯火',dir:'top',labelX:68},{x:68,y:65,label:'ディンプル模様の標準バンパー',dir:'bottom',labelX:69}],facelift:{fromYear:'2026',toYear:'現在',note:'掲載画像はX・2WDの標準外装代表。Gのグロスブラック外装、ROCK CREEK専用グリルは混同しません。',points:['2026年6月18日発売','第3世代e-POWER','e-4ORCE設定']}}
]
export default {
  eyebrow:'NEW MODEL',vehicleName:'KICKS',brand:'日産',maker:'NISSAN',order:40,
  aliases:['KICKS','キックス','きっくす','P15','RP15','SNP15','P16','SNP16','6AA-RP15','6AA-P16','6AA-SNP16'],
  designRole:'国内初代P15から新型P16までを、標準外装と派生仕様を分けて確認。',designIdentity:['Stacked lamps','3rd-generation e-POWER','e-4ORCE'],designAvoid:['overseas specification','ROCK CREEK mixing','G exterior generalization'],
  representativeGrade:'X・2WD',representativeColor:'レゾナンスブルー／ブラック2トーン',heroScrim:'8, 10, 13',
  references:{checkedAt:'2026年11月7日',items:[
    {generations:'国内2代目',label:'日産 新型キックス発表（発売日・グレード・技術）',url:'https://global.nissannews.com/ja-JP/releases/260617-01-j'},
    {generations:'国内初代',label:'日産 新型車「日産キックス」発表（2020年6月24日）',url:'https://global.nissannews.com/ja-JP/releases/200624-01-j'},
    {generations:'国内初代',label:'日産 キックス2022年改良（第2世代e-POWER・4WD追加）',url:'https://global.nissannews.com/ja-JP/releases/220719-01-j'},
    {generations:'国内2代目',label:'日産 キックス環境情報（P16/SNP16型式）',url:'https://www.nissan.co.jp/INFO/E_NOTE/KICKS/index.html'},
    {generations:'国内2代目',label:'日産 ROCK CREEK発表（専用外装・発売時期）',url:'https://global.nissannews.com/ja-JP/releases/260820-01-j'},
  ]},
  tagline:'P15から新型P16へ。標準XとG／ROCK CREEKを混同せず見分ける。',heroImage:'/images/cars/kicks/kicks-2026-studio-v1.webp',homeCardImage:'/images/top-cards/kicks.webp',
  quickGuide:{
    title:'キックスP15・P16を中古車と新車で選ぶ順番',
    intro:'2020年発売P15と2026年発売P16の違いは、世代、年次改良、駆動方式を分けると判断しやすくなります。',
    items:[
      {title:'2022年改良P15を発売時仕様と分ける',text:'P15は2022年改良で第2世代e-POWERと4WDを追加しました。e-4ORCEは2026年のP16でキックス初採用です。2020年発売時の2WD Xと混ぜず、車検証の型式・駆動と年次別装備表を照合します。'},
      {title:'P16はX系とGの装備を確定する',text:'2026年P16のGは黒色グロス外装、X系はディンプル柄のバンパー。画面や運転支援もグレード別設定があるため、見積書の正式名称と装備を確認します。'},
      {title:'購入費と駐車条件を同じ表で比べる',text:'P15中古車は保証・タイヤ・整備費を、新車P16は用品と登録諸費用を含めます。2WD／e-4ORCE、車庫の幅と後方視界を現車で確かめてから支払総額を比べます。'},
    ],
    links:[
      {href:'/kicks-p15-vs-p16-exterior.html',label:'P15とP16の世代差を確認'},
      {href:'/kicks-p16-x-vs-g-grade.html',label:'P16のXとGを比較'},
    ],
  },
  generationGuide:{title:'KICKSの国内2世代',intro:'初度登録年だけで境界年を断定せず、P15／P16の型式と画像で確定します。',layout:'cards',open:true,items:generations.map(g=>({title:`${g.era} ${g.title}`,description:g.facelift.note,meta:`${g.code} · ${g.period}`}))},
  evolutionNotes:[{title:'新型P16の顔',text:'横基調グリルと上下2段の灯火が目印。X系の下部はディンプル模様です。',meta:'X代表'},{title:'Gを分ける',text:'Gはグロスブラックの外装を採用。標準Xの外観差として一般化しません。',meta:'グレード差'},{title:'ROCK CREEKを分ける',text:'3スロットグリルやラバレッド加飾を持つ別仕様で、2026年12月23日発売予定です。',meta:'専用外装'},{title:'型式で確認',text:'2WDは6AA-P16、e-4ORCEは6AA-SNP16。グレードと駆動を車検証・注文書で照合します。',meta:'P16系'}],
  guides:[{href:'/kicks-p15-vs-p16-exterior.html',label:'P15とP16の外観・装備比較',description:'2020年型と2026年型を並べ、グレード別の顔と駆動方式を分ける。',image:'/images/cars/kicks/kicks-2026-studio-v1.webp'},{href:'/kicks-p16-x-vs-g-grade.html',label:'新型P16のXとGを選ぶ',description:'同じ2026年型で外装とe-4ORCEの選択条件を確認。',image:'/images/cars/kicks/kicks-2026-studio-v1.webp'},{ href: '/used-car-estimate-repair-warranty-total.html', label: 'P15中古の保証と整備費を確認', description: 'P15中古を候補にする場合、支払総額と購入後の保証・整備費を分けて見積もる手順。リンク先のシエンタは計算例で、キックスの価格ではありません。' },{href:'/used-car-delivery-cash-optional-insurance-loan.html',label:'P15中古の納車時現金と任意保険を整理',description:'P15中古を選ぶ場合は、補償開始日と初回保険料の支払日、納車費用、ローンの初回支払を分けて確認します。リンク先はシエンタの計算例で、キックスの保険料や価格ではありません。'},{href:'/kicks-p16-rock-creek-vs-x.html',label:'ROCK CREEKの発売と専用外装',description:'12月23日発売予定のXベース特別仕様を標準車と分ける。',image:'/images/cars/kicks/kicks-2026-studio-v1.webp'},{href:'/cars/serena.html',label:'SERENAを見る',description:'日産ミニバンの6世代。',image:'/images/top-cards/serena.webp'},{href:'/cars/roox.html',label:'ROOXを見る',description:'日産の軽ハイトワゴン。',image:'/images/top-cards/roox.webp'},{href:'/cars/vezel.html',label:'VEZELを見る',description:'同クラスSUVの世代を確認。'}],
  seo:{title:'新型キックス歴代・型式｜P15とP16の違い・2026年発売 | CarVista',description:'日産KICKSの国内初代P15と2026年新型P16を公式資料で整理。第3世代e-POWER、e-4ORCE、X・G・ROCK CREEKの外観差を確認。'},defaultIndex:1,generations,
}

