const generations = [
  { numeral:'I', era:'初代', title:'L系', code:'L04系（L044G / L049GWほか）', startYear:'1982', yearRange:'1982–1991', period:'1982年5月〜1991年', annotations:[{x:50,y:50,label:'角形ボディと短い前後オーバーハング',dir:'top',labelX:50}], facelift:{fromYear:'1982',toYear:'1991',note:'3ドアから始まり、5ドアを追加。型式・ボディで確認します。',points:['1982年：初代発売','1983年：5ドアを追加','中古車は型式とボディ長を照合']} },
  { numeral:'II', era:'2代目', title:'V20 / V40系', code:'V14 / V24 / V44 / V46系ほか', startYear:'1991', yearRange:'1991–1999', period:'1991年1月〜1999年', annotations:[{x:50,y:50,label:'丸みを帯びた大型ボディ',dir:'top',labelX:50}], facelift:{fromYear:'1991',toYear:'1999',note:'ワイド系を含め仕様が多いため、外観だけでグレードを断定しません。',points:['SUPER SELECT 4WDを採用','3ドア／5ドアを設定','型式とエンジンの組み合わせを確認']} },
  { numeral:'III', era:'3代目', title:'V60 / V70系', code:'V63 / V65 / V68 / V73 / V75 / V78系ほか', comparisonCodes:['V68W','V75W'], startYear:'1999', yearRange:'1999–2006', period:'1999年9月〜2006年', annotations:[{x:50,y:50,label:'張り出したフェンダーと一体感あるボディ',dir:'top',labelX:50}], facelift:{fromYear:'1999',toYear:'2006',note:'モノコックを組み合わせた車体構造へ移行した世代です。',points:['1999年：3代目発売','2002年：外観を含む改良','年式と車両型式を併記して確認']} },
  { numeral:'IV', era:'4代目', title:'V80 / V90系', code:'V83 / V87 / V88 / V93 / V97 / V98系ほか', comparisonCodes:['V98W'], startYear:'2006', yearRange:'2006–2019', period:'2006年10月〜2019年8月（国内）', annotations:[{x:50,y:50,label:'縦基調グリルと直線的なフロント',dir:'top',labelX:50}], facelift:{fromYear:'2006',toYear:'2019',note:'国内向けは2019年に販売を終了。海外向け生産終了時期とは分けます。',points:['2006年：4代目発売','2014年：外観を含む改良','2019年：国内向け販売終了']} },
  { numeral:'NEW', era:'新型', generationLabel:'新型', title:'2026年モデル', code:'3DA-LH3W', comparisonCodes:['LH3W'], startYear:'2026', yearRange:'2026年12月発売', period:'2026年12月17日 国内発売', image:'/images/cars/pajero/pajero-current-studio-v1.webp', annotations:[{x:54,y:42,label:'SUPER EXCEED専用ハニカムグリル',dir:'top',labelX:55},{x:72,y:57,label:'縦型ランプのフロント意匠',dir:'bottom',labelX:75}], facelift:{fromYear:'2026',toYear:'現行',note:'掲載画像はSUPER EXCEED代表。EXCEED・GSR・GLSの横桟グリルと混同しません。',points:['2026年12月17日：国内発売','2.4Lクリーンディーゼルターボ＋8AT','7人乗り・Super Select 4WD-II／S-AWC']} },
]

export default {
  eyebrow:'CARVISTA', vehicleName:'PAJERO', brand:'三菱', maker:'Mitsubishi', order:32,
  aliases:['パジェロ','ぱじぇろ','PAJERO','L044G','V24W','V46W','V73W','V93W','V98W'],
  // The maker's recycling list confirms these historic codes; exact grades
  // are not registered. https://www.mitsubishi-motors.com/jp/sustainability/environment/recyclelow/customer_list_05.html
  // Route to the existing generation only.
  codeAliasGenerations: { V24W: 1, V46W: 1, V73W: 2, V93W: 3 },
  designRole:'本格4WDとして続いた歴史と、2026年の国内復活を分けて確認。', designIdentity:['Rugged','Authentic 4WD','Seven seats'], designAvoid:['Pajero Mini','Pajero iO','Pajero Sport'],
  representativeGrade:'2026年 SUPER EXCEED', representativeColor:'Moonstone Brown Metallic', heroScrim:'11, 9, 7',
  references:{checkedAt:'2026年12月24日',items:[
    {generations:'新型',label:'三菱自動車 2026年12月17日 国内発売',url:'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261217_1.html'},
    {generations:'新型',label:'三菱自動車 国内主要諸元',url:'https://www.mitsubishi-motors.co.jp/lineup/pajero/spec/spe_02.html'},
    {generations:'新型',label:'三菱自動車 新型PAJERO発表資料（2026年10月29日）',url:'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261029_1.html'},
    {generations:'初代〜4代目',label:'三菱自動車 車の歴史：世代別のショート／ロング代表ボディ寸法',url:'https://www.mitsubishi-motors.com/jp/company/history/car/?MID=57'},
    {generations:'4代目',label:'三菱自動車 対象年式・型式一覧：2006年発売型の型式と発表日',url:'https://www.mitsubishi-motors.com/jp/newsroom/important/detailg420_jp/pdf/entity_list_02.pdf'},
    {generations:'4代目・FINAL EDITION',label:'三菱自動車 2019年4月FINAL EDITION発売資料・グレード仕様',url:'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2019/20190424_1.html'},
    {generations:'4代目・FINAL EDITION',label:'三菱認定中古車 2019年登録FINAL EDITION・LDA-V98W・7人乗り',url:'https://ucar.mitsubishi-motors.co.jp/ucar/detail/U00053899940/'},
    {generations:'歴代',label:'三菱自動車 PAJERO 40周年公式資料',url:'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2023/20231107_1.html'},
    {generations:'歴代',label:'MITSUBISHI MOTORS Heritage car history',url:'https://www.mitsubishi-motors.com/en/company/history/car/'},
    {generations:'3代目',label:'三菱自動車 2000年環境報告書・1999年ショートKH-V68W／ロングGH-V75W型式別列',url:'https://www.mitsubishi-motors.com/en/corporate/social/pdf/2000e_all.pdf#page=22'},
  ]},
  tagline:'1982年からの4世代と、2026年12月発売の新型を分けて確認。', heroImage:'/images/cars/pajero/pajero-current-studio-v1.webp', homeCardImage:'/images/top-cards/pajero.webp',
  generationGuide:{title:'PAJEROの世代は型式と国内販売時期で確認',intro:'パジェロミニ、パジェロイオ、パジェロスポーツは別車種です。三菱の車史に載る旧型の寸法はボディ別の代表値で、年式・型式・グレード・駆動を固定した比較諸元ではありません。3代目の1999年環境報告書はショートKH-V68WとロングGH-V75Wの型式・定員・重量・10・15モード燃費を同じ表で比較できますが、グレード名・車体寸法を示しません。4代目の2019年FINAL EDITIONは発売資料と認定中古車の記載で型式・定員・駆動・変速機を確認でき、寸法・重量・燃費は未確認です。駐車枠や中古車の判断では車検証と同年式の諸元表を別途確認してください。新型は2026年12月17日に国内発売。2026年登録車では車検証の型式3DA-LH3Wとグレードを照合してください。',layout:'chronology',items:generations.map((g,index)=>({title:`${g.era} ${g.title}`,description:[
    '1982年のメタルトップとキャンバストップを分けます。三菱の車史にあるメタルトップ代表は3,930×1,680×1,865mm。1983年に追加されたロングボディへ、この寸法を転用しないでください。',
    '2代目欄のメタルトップ・ワイドフェンダー代表は4,030×1,785×1,815mm、ミッドルーフ・ワイドフェンダー代表は4,650×1,785×1,870mm。1993年追加エンジンや1997年ブリスターフェンダー車をこの代表値で断定しません。',
    '3代目の1999年環境報告書ではショートKH-V68W・ディーゼル4AT・5人乗りが1,940kg、10・15モード10.8km/L、ロングGH-V75W・GDIガソリン4AT・7人乗りが2,020kg、8.7km/Lです。別の車史掲載ショート・ロング代表寸法をこの型式の全長等として合成しません。2002年改良車も年次資料で確定します。',
    '4代目欄のショート代表は4,385×1,875×1,850mm、ロング代表は4,900×1,875×1,870mm。メーカーの年式・型式一覧は2006年発表型のCBA-V87Wなどを示します。2019年4月のFINAL EDITIONは3.2L DI-D、5速AT、スーパーセレクト4WD-IIで、三菱認定中古車の2019年登録車はLDA-V98W・7人乗りです。この個別グレードへ代表寸法を転用せず、車庫では車検証と当該年式の諸元表を確認します。',
    g.facelift.note,
  ][index],meta:`${g.code} · ${g.period}`}))},
  evolutionNotes:[
    {title:'車庫はボディ別に',text:'三菱の代表値では、1991年ワイドフェンダーと1999年ショートの全幅は1,785→1,875mm。全高もボディ形状で異なります。販売車の仕様が未確定の段階では駐車可否を断定せず、現車と車庫の開口・余裕を測ってください。',meta:'代表値は比較計算に使わない'},
    {title:'中古車は型式と改良月を分ける',text:'初代の1983年ロング追加、2代目の1993年エンジン追加・1997年外観変更、4代目の2008年ディーゼル追加・2010年改良は別の条件です。初度登録年だけではボディやエンジンを確定できません。',meta:'同年式のカタログと車検証を照合'},
    {title:'2026年新型',text:'2026年12月17日国内発売。3DA-LH3W、2.4Lディーゼルターボ・8AT・4WD・7人乗り。10月29日発表の税込希望価格はGLS 619万3,000円、GSR 676万5,000円、EXCEED 693万円、SUPER EXCEED 795万800円（諸費用別）。旧型4世代の代表寸法や燃費を新型へ転用しません。旧型3代目の1999年環境報告書の数値は型式別の2列のみで、他年式や型式へ広げません。',meta:'2026年12月17日 国内発売'},
  ],
  guides:[{href:'/cars/delica-d5.html',label:'DELICA D:5を見る',description:'三菱の3列車を用途の違いから確認。',image:'/images/top-cards/delica-d5.webp'},{href:'/cars/forester.html',label:'FORESTERを見る',description:'現行AWD SUVの世代を比較。',image:'/images/top-cards/forester.webp'}],
  seo:{title:'パジェロ歴代・型式｜1982年初代から2026年新型まで | CarVista',description:'三菱PAJEROの初代L系からV系4世代、2026年12月17日発売の新型までを公式資料で整理。型式、見分け方、SUPER EXCEEDの外観差を確認できます。'},
  defaultIndex:4, generations,
}
