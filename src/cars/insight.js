const generations = [
  {numeral:'I',era:'初代',title:'ZE1',code:'ZE1',startYear:'1999',yearRange:'1999–2006',period:'1999年〜2006年',facelift:{note:'2人乗りのハイブリッドクーペ。現行EVとは車体形式が異なります。',points:['1999年登場','ZE1','公式画像未掲載']}},
  {numeral:'II',era:'2代目',title:'ZE2／ZE3',code:'ZE2 / ZE3',startYear:'2009',yearRange:'2009–2014',period:'2009年〜2014年',facelift:{note:'5ドアハッチバックの2代目。ZE2／ZE3を車検証で確認します。',points:['2009年登場','ZE2／ZE3','公式画像未掲載']}},
  {numeral:'III',era:'3代目',title:'ZE4',code:'ZE4',startYear:'2018',yearRange:'2018–2022',period:'2018年〜2022年',facelift:{note:'4ドアセダンの3代目。旧世代のボディ形状を現行へ混ぜません。',points:['2018年登場','ZE4','公式画像未掲載']}},
  {numeral:'IV',era:'4代目・現行',title:'RM7',code:'ZAA-RM7',startYear:'2026',yearRange:'2026–現在',period:'2026年4月17日〜現在',image:'/images/cars/insight/insight-2026-studio-v1.webp',annotations:[{x:69,y:40,label:'薄い灯火と水平フロントバー',dir:'top',labelX:69},{x:61,y:58,label:'フラッシュドアハンドル',dir:'bottom',labelX:52}],facelift:{note:'掲載画像は4代目EV・ダイヤモンドダスト・パール代表。従来3世代のハイブリッド車とは別のEVです。',points:['2026年4月17日発売','ZAA-RM7','EV・限定3,000台']}}
]
export default {
  eyebrow:'NEW MODEL',vehicleName:'INSIGHT',brand:'ホンダ',maker:'HONDA',order:42,
  aliases:['INSIGHT','インサイト','いんさいと','ZE1','ZE2','ZE3','ZE4','RM7','ZAA-RM7'],
  designRole:'ハイブリッドの先駆車から2026年EVクロスオーバーへ転換した4世代。',designIdentity:['EV crossover','flush handles','4th generation'],designAvoid:['hybrid carryover','sedan mixing','overseas specification'],representativeGrade:'4代目・単一タイプ',representativeColor:'ダイヤモンドダスト・パール',heroScrim:'8, 10, 13',
  references:{checkedAt:'2026年11月7日',items:[{generations:'4代目',label:'Honda 新型INSIGHT発売資料',url:'https://global.honda/jp/news/2026/4260416-insight.html'},{generations:'歴代・4代目',label:'Honda INSIGHT Press Information',url:'https://www.honda.co.jp/factbook/auto/INSIGHT/202604/4260416-insight.pdf'},{generations:'4代目',label:'Honda レスキュー資料（RM7型）',url:'https://www.honda.co.jp/rescue-auto/pdf/insight-ev.pdf'},{generations:'3代目',label:'Honda 新型INSIGHT発売（2018年12月・2026年12月20日照合）',url:'https://global.honda/jp/news/2018/4181213-insight.html'},{generations:'3代目',label:'Honda INSIGHT改良（2020年5月・2026年12月20日照合）',url:'https://global.honda/jp/news/2020/4200529-insight.html'}]},
  tagline:'ZE1からEVのRM7まで4世代。ボディ形式とパワートレインの転換を確認。',heroImage:'/images/cars/insight/insight-2026-studio-v1.webp',homeCardImage:'/images/top-cards/insight.webp',
  generationGuide:{title:'INSIGHTの4世代',intro:'クーペ、ハッチバック、セダンを経て2026年4月17日にEVクロスオーバーとして発売。旧世代のハイブリッド車と現行EVは、燃料・充電・車体形式まで分けて比較します。',layout:'chronology',items:generations.map(g=>({title:`${g.era} ${g.title}`,description:g.facelift.note,meta:`${g.code} · ${g.period}`}))},
  quickGuide:{
    expanded: true,
    title:'インサイトの中古ハイブリッドと2026年EVを購入前に比較',
    intro:'ZE1・ZE2／ZE3・ZE4はハイブリッド、RM7は外部充電するEV。中古車を探す際は世代による燃料・乗車人数・荷室と、自宅充電の可否を先に分けます。',
    items:[
      {title:'ZE1・ZE2／ZE3：人数で候補を分ける',text:'初代ZE1は2人乗りクーペ、2代目は5ドアハッチバックです。家族で使う場合は定員を車検証で確認し、後席・荷室の高さ・荷物の積み方まで実車で試します。中古ハイブリッドは警告表示や整備記録、バッテリー診断・保証範囲を販売店に確認します。'},
      {title:'ZE4：充電設備を使わないハイブリッドセダン',text:'2018年発売時の公式発表では全タイプ5人乗りFF、1.5Lと2モーターi-MMD。LXは326万1,600円、EXは349万9,200円（当時の消費税8%込み）。2020年5月の公式発表でトランク容量519Lと案内されました。現在の中古支払額や個体の状態は別に確認します。'},
      {title:'RM7：充電設備と実際の走行距離',text:'2026年4月の発売資料ではWLTC一充電走行距離535km。外気温・速度・冷暖房・電池状態で実際の距離は変動します。自宅の充電設備を設置できるか、外出先の充電料金・空き状況、冬季の充電時間を含めて検討し、発売時の限定台数を現在の在庫と混同しません。'},
      {title:'年間の燃料費・電気代を同じ距離で試算',text:'仮の入力例として年間1万km、ハイブリッド実燃費20km/L・ガソリン170円/Lなら年8万5,000円。EVは請求電力量1kWh当たり6km・30円/kWhなら年5万円で、差は3万5,000円。これは車種固有の公式値・実績ではなく、充電損失込みの仮条件です。時間課金の公共充電、基本料金、設備工事、保険、売却額、購入額を別途加えて判断します。'},
    ],
    links:[
      {href:'/insight-ze1-ze2-seats-hybrid-used.html',label:'ZE1・ZE2の人数と中古比較'},
      {href:'/insight-ze2-2009-ima-vs-ze4-2018-immd-used.html',label:'ZE2・ZE4のハイブリッド方式比較'},
      {href:'/insight-ze4-2018-lx-vs-ex-used-interior.html',label:'ZE4 LX・EXの装備比較'},
      {href:'/hybrid-purchase-gap-total-ownership.html',label:'購入価格と保有費の総合比較'},
    ],
  },
  evolutionNotes:[{title:'4代目はEV',text:'従来のハイブリッド車から、5人乗りクロスオーバーEVへ転換しました。中古車探しではZE4以前とRM7の動力方式を先に分けます。',meta:'RM7'},{title:'外観',text:'薄い灯火、水平フロントバー、フラッシュドアハンドルが目印です。',meta:'2026年仕様'},{title:'販売条件',text:'単一タイプ、FF、限定3,000台。メーカー希望小売価格550万円と、別途必要な保険料・登録費用を分けて見積もります。Honda ON Limited Editionは内装・色の条件が異なるため、標準車の写真と分けます。',meta:'2026年発売時'},{title:'充電と航続',text:'WLTC一充電走行距離535kmは審査値。急速充電50kW以上で充電残量警告灯点灯時から80%まで約40分という公式条件と、自宅・外出先の実際の充電設備を照合します。',meta:'設備と電池状態で変動'},{title:'購入前の安全装備',text:'Honda SENSINGは標準装備。ただし旧世代との機能差と車両の装着状態は公式仕様・現車で確認し、EVなら同一と扱いません。',meta:'世代別に確認'}],
  guides:[{href:'/cars/cr-v.html',label:'CR-Vを見る',description:'Honda SUVの6世代。',image:'/images/top-cards/cr-v.webp'},{href:'/cars/vezel.html',label:'VEZELを見る',description:'HondaコンパクトSUV。'},{href:'/cars/prius.html',label:'PRIUSを見る',description:'ハイブリッド車の世代比較。'}],
  seo:{title:'インサイト歴代・型式｜ZE1・ZE2・ZE4・新型EV RM7の違い | CarVista',description:'Honda INSIGHTの4世代を公式資料で整理。1999年ZE1から2026年EVクロスオーバーRM7まで、発売時期・型式・外観を確認。'},defaultIndex:3,generations,
}
