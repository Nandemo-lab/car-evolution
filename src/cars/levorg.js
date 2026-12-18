const generations=[
 {numeral:'I',era:'初代',title:'VM系',code:'VM4 / VMG',startYear:'2014',yearRange:'2014–2020',period:'2014年6月〜2020年',annotations:[{x:50,y:50,label:'小型六角グリルとボンネットスクープ',dir:'top',labelX:50}],facelift:{fromYear:'2014',toYear:'2020',note:'1.6LのVM4と2.0LのVMGは同じ初代内の動力差です。',points:['2014年：初代発売','2017年：大幅改良','VM4／VMGをエンジンとともに確認']}},
 {numeral:'II',era:'2代目・現行',title:'VN系',code:'VN5 / VNH',startYear:'2020',yearRange:'2020–現在',period:'2020年10月〜現在',image:'/images/cars/levorg/levorg-current-studio-v1.webp',annotations:[{x:56,y:43,label:'鋭いC字形ヘッドランプ',dir:'top',labelX:57},{x:55,y:31,label:'ターボ用ボンネットスクープ',dir:'top',labelX:40}],facelift:{fromYear:'2020',toYear:'現在',note:'掲載画像はGT-H EX代表。STI Sport系はバンパー・ホイール・加飾が異なります。',points:['VN5：1.8L直噴ターボ','VNH：2.4L直噴ターボ','レヴォーグ レイバックは別車種']}},
]
const purchaseQuickGuide = {
  title: 'レヴォーグVM系・VN系の違いと中古車を選ぶ5つの判断',
  intro: 'VM系は2014年発売の初代（VM4・VMG）、VN系は2020年発売の2代目（VN5・VNH）。VMとVNは世代差、VM4とVMG、VN5とVNHはそれぞれ同じ世代内の動力差です。2020年発売の2代目VN系と、2021年改良で追加されたSTI Sport Rの2.4Lを同じ発売時仕様とはみなしません。型式と改良時期、正式グレードを確かめてから購入候補の装備を比べます。',
  items: [
    { title: '2020年式だけではVM・VNを決めない', text: '世代交代の2020年は、初度登録年だけではVM系かVN系かを確定できません。中古車広告の型式欄・車検証でVM4／VMGなら初代、VN5／VNHなら2代目を先に確認してください。型式を確認した後、製造時期・正式グレード・改良時期を照合します。年式の近さやSTIの外装だけで安全装備やエンジンを同じとみなさないための手順です。' },
    { title: '型式とエンジン', text: 'VM4の1.6LとVMGの2.0L、VN5の1.8LとVNHの2.4Lは同じ車名内でも動力が違います。2021年のVN系GT-HとSTI Sport Rは変速機の設定も異なるため、STIの外装やロゴだけで2.4Lと確定しません。購入候補の型式・燃料・整備履歴を固定し、燃料費とタイヤ費を別々に見積もります。' },
    { title: '運転支援の条件', text: '2014年VM発売時の1.6GTと1.6GT EyeSightは別グレード。2020年VN発売時は新世代アイサイトを全車標準とし、アイサイトXは搭載グレードが設定されました。車両広告のEyeSight表記だけでXを確定せず、年式別の装備表、正式なEX表記と現車の表示、保証を確認します。' },
    { title: 'ワゴンの実用性', text: '2017年8月改良のVMは後席4:2:4分割可倒に変更。長い荷物を載せるときは初期VMにも同じ機構があると思わず、乗員を座らせた状態で現車の中央部、荷物の固定、バックドア開口を確認します。VNとレイバックの車高・最低地上高も別条件です。自宅の車庫で高さと左右の余裕を測り、候補車の正式諸元と照合します。' },
    { title: '価格差を月額に直して買い替えを判断', text: '同じ保有期間で、支払総額＋燃料・タイヤ・車検・保険・必要整備－売却時の見込み額を比較します。仮にVNの購入額がVMより30万円高く、そのほかの費用・売却額が同じなら、5年（60か月）で月5,000円の差です。これは相場やローン返済額ではありません。必要な装備が一つでも欠ける車は価格比較の前に外し、未確認の整備費や売却額は0円とせず見積もってください。' },
  ],
  links: [
    { href: '/levorg-vm-vn-eyesight-x-used.html', label: 'VMとVNのEyeSight確認' },
    { href: '/levorg-vm-2014-16gt-vs-20gt-cost.html', label: 'VM4・VMGの1.6Lと2.0Lの費用を比較' },
    { href: '/levorg-vn-2021-gth-vs-sti-sport-r.html', label: 'VNの2021年GT-H・STI Sport Rの1.8L・2.4Lを比較' },
    { href: '/levorg-vm-2014-vs-2017-rear-424-seat-cargo.html', label: 'VMの2014年型と2017年改良後｜後席と荷室' },
    { href: '/levorg-vn-2023-vs-layback-limited-ex-parking.html', label: 'VNとレイバック｜全高・車庫の違い' },
    { href: '/used-car-estimate-compare.html', label: '中古車の支払総額・保証・整備を比較' },
    { href: '/parking-clearance.html', label: '候補車の正式寸法で自宅駐車場を判定' },
    { href: '/choose-two-vehicles.html', label: 'VM・VNの候補仕様を選んで総費用を比較' },
    { href: '/car-tax-insurance-maintenance-budget.html', label: '保険料と維持費の見積り方（車種共通）' },
  ],
}
export default {eyebrow:'CARVISTA',vehicleName:'LEVORG',brand:'スバル',maker:'SUBARU',order:35,aliases:['レヴォーグ','れぼーぐ','LEVORG','VM4','VMG','VN5','VNH'],designRole:'日本の道を意識したスポーツワゴン。初代VMと2代目VNを分ける。',designIdentity:['Sport wagon','Touring','Turbo AWD'],designAvoid:['Layback','WRX sedan','grade-generalization'],representativeGrade:'2代目 GT-H EX',representativeColor:'WR Blue Pearl',heroScrim:'7, 9, 14',references:{checkedAt:'2026年11月7日',items:[{generations:'初代',label:'SUBARU 初代LEVORG発表（2014年4月15日）',url:'https://www.subaru.co.jp/news/archives/14_04_06/14_04_15_98451.html'},{generations:'2代目',label:'SUBARU 新型LEVORG発表（2020年10月15日）',url:'https://www.subaru.co.jp/press/news/2020_10_15_9094/'},{generations:'2代目',label:'SUBARU 2021年一部改良・STI Sport R追加',url:'https://www.subaru.co.jp/news/2021_11_25_133106/'},{generations:'2代目',label:'SUBARU LEVORG主要諸元',url:'https://www.subaru.jp/levorg/specification/docs/specifications.pdf'}]},tagline:'VMからVNへ。レイバックと混同せず、型式と動力で確認。',heroImage:'/images/cars/levorg/levorg-current-studio-v1.webp',homeCardImage:'/images/top-cards/levorg.webp',generationGuide:{title:'レヴォーグ歴代年式・型式一覧｜初代VM・2代目VN',intro:'初代VMは2014年発売、2代目VNは2020年発売。グレード名や初度登録年より先に車両型式を確認します。レヴォーグ レイバックは車高・外装・位置づけが異なる別車種です。',layout:'chronology',items:generations.map(g=>({title:`${g.era} ${g.title}`,description:g.facelift.note,meta:`${g.code} · ${g.period}`}))},evolutionNotes:[{title:'初代VM',text:'1.6LのVM4と2.0LのVMGを設定。年式・動力を同じ世代内で確認します。',meta:'2014–2020'},{title:'2代目VN',text:'新世代アイサイトとアイサイトXを導入。VN5とVNHは動力が異なります。',meta:'2020–現在'}],guides:[{href:'/cars/crosstrek.html',label:'CROSSTREKを見る',description:'SUBARUのコンパクトクロスオーバー。',image:'/images/top-cards/crosstrek.webp'},{href:'/cars/forester.html',label:'FORESTERを見る',description:'より高いSUVボディと6世代。',image:'/images/top-cards/forester.webp'}],seo:{title:'レヴォーグ VM・VNの違い｜歴代年式・型式VM4/VMG/VN5/VNH | CarVista',description:'レヴォーグ初代VM（2014年発売）と2代目VN（2020年発売）の違い、VM4・VMG／VN5・VNHのエンジンと型式の見分け方。アイサイトX・後席・車庫・中古車の装備・保険料を比較する手順も解説。'},quickGuide:purchaseQuickGuide,defaultIndex:1,generations}
