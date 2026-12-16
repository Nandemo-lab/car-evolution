const generations=[
 {numeral:'I',era:'初代',title:'VM系',code:'VM4 / VMG',startYear:'2014',yearRange:'2014–2020',period:'2014年6月〜2020年',annotations:[{x:50,y:50,label:'小型六角グリルとボンネットスクープ',dir:'top',labelX:50}],facelift:{fromYear:'2014',toYear:'2020',note:'1.6LのVM4と2.0LのVMGは同じ初代内の動力差です。',points:['2014年：初代発売','2017年：大幅改良','VM4／VMGをエンジンとともに確認']}},
 {numeral:'II',era:'2代目・現行',title:'VN系',code:'VN5 / VNH',startYear:'2020',yearRange:'2020–現在',period:'2020年10月〜現在',image:'/images/cars/levorg/levorg-current-studio-v1.webp',annotations:[{x:56,y:43,label:'鋭いC字形ヘッドランプ',dir:'top',labelX:57},{x:55,y:31,label:'ターボ用ボンネットスクープ',dir:'top',labelX:40}],facelift:{fromYear:'2020',toYear:'現在',note:'掲載画像はGT-H EX代表。STI Sport系はバンパー・ホイール・加飾が異なります。',points:['VN5：1.8L直噴ターボ','VNH：2.4L直噴ターボ','レヴォーグ レイバックは別車種']}},
]
const purchaseQuickGuide = {
  title: 'レヴォーグはVMとVN、動力とEyeSightを別に確認',
  intro: '初代VM4／VMGと2代目VN5／VNHを車検証で分けます。2020年のVN発売時に導入したアイサイトXを、旧VMやVNの全個体へ一律に広げません。',
  items: [
    { title: '型式とエンジン', text: 'VM4の1.6LとVMGの2.0L、VN5の1.8LとVNHの2.4Lは同じ車名内でも動力が違います。購入候補の型式・燃料・整備履歴を固定し、燃料費とタイヤ費を別々に見積もります。' },
    { title: '運転支援の条件', text: '2020年のVN発売資料でアイサイトXは新導入。車両広告のEyeSight表記だけで搭載を確定せず、年式別の装備表、実車の表示、販売店の保証を確認します。' },
    { title: 'ワゴンの実用性', text: '同じ家族と荷物でVM/VNの後席、荷室開口、駐車場の左右余地を試し、車検残、保証、整備と支払総額を揃えます。車高の異なるレイバックの写真や諸元とは混ぜません。' },
  ],
  links: [
    { href: '/levorg-vm-vn-eyesight-x-used.html', label: 'VMとVNのEyeSight確認' },
    { href: '/levorg-vm-2014-16gt-vs-20gt-cost.html', label: 'VMの1.6Lと2.0Lの費用' },
  ],
}
export default {eyebrow:'CARVISTA',vehicleName:'LEVORG',brand:'スバル',maker:'SUBARU',order:35,aliases:['レヴォーグ','れぼーぐ','LEVORG','VM4','VMG','VN5','VNH'],designRole:'日本の道を意識したスポーツワゴン。初代VMと2代目VNを分ける。',designIdentity:['Sport wagon','Touring','Turbo AWD'],designAvoid:['Layback','WRX sedan','grade-generalization'],representativeGrade:'2代目 GT-H EX',representativeColor:'WR Blue Pearl',heroScrim:'7, 9, 14',references:{checkedAt:'2026年11月7日',items:[{generations:'初代',label:'SUBARU 初代LEVORG発表（2014年4月15日）',url:'https://www.subaru.co.jp/news/archives/14_04_06/14_04_15_98451.html'},{generations:'2代目',label:'SUBARU 新型LEVORG発表（2020年10月15日）',url:'https://www.subaru.co.jp/press/news/2020_10_15_9094/'},{generations:'2代目',label:'SUBARU LEVORG主要諸元',url:'https://www.subaru.jp/levorg/specification/docs/specifications.pdf'}]},tagline:'VMからVNへ。レイバックと混同せず、型式と動力で確認。',heroImage:'/images/cars/levorg/levorg-current-studio-v1.webp',homeCardImage:'/images/top-cards/levorg.webp',generationGuide:{title:'LEVORGはVM系とVN系の2世代',intro:'グレード名より先に車両型式を確認します。レヴォーグ レイバックは車高・外装・位置づけが異なる別車種です。',layout:'chronology',items:generations.map(g=>({title:`${g.era} ${g.title}`,description:g.facelift.note,meta:`${g.code} · ${g.period}`}))},evolutionNotes:[{title:'初代VM',text:'1.6LのVM4と2.0LのVMGを設定。年式・動力を同じ世代内で確認します。',meta:'2014–2020'},{title:'2代目VN',text:'新世代アイサイトとアイサイトXを導入。VN5とVNHは動力が異なります。',meta:'2020–現在'}],guides:[{href:'/cars/crosstrek.html',label:'CROSSTREKを見る',description:'SUBARUのコンパクトクロスオーバー。',image:'/images/top-cards/crosstrek.webp'},{href:'/cars/forester.html',label:'FORESTERを見る',description:'より高いSUVボディと6世代。',image:'/images/top-cards/forester.webp'}],seo:{title:'レヴォーグ歴代・型式｜初代VM系と2代目VN系の違い | CarVista',description:'SUBARU LEVORGの初代VM4/VMGと現行2代目VN5/VNHを、発売時期、型式、外観、1.8L・2.4Lターボの違いで公式資料から整理。'},quickGuide:purchaseQuickGuide,defaultIndex:1,generations}
