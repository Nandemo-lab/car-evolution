const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'RU系',
    code: 'RU1 / RU2 / RU3 / RU4',
    startYear: '2013',
    yearRange: '2013–2021',
    period: '2013年12月〜2021年4月',
    image: '/images/cars/vezel/gen1-2013-hybrid-z-ff-v1.png',
    annotations: [
      { x: 32, y: 47, label: '上下に分かれた<wbr>フロント', dir: 'top', labelX: 27 },
      { x: 72, y: 37, label: '隠しリアドア<wbr>ハンドル', dir: 'top', labelX: 72 },
    ],
    facelift: {
      fromYear: '2013',
      toYear: '2018',
      note: '2018年2月16日にマイナーモデルチェンジ。',
      points: ['フロントバンパーとグリルを変更', 'インラインタイプLEDヘッドライトを採用', 'Honda SENSINGを全タイプに標準装備'],
    },
  },
  {
    numeral: 'II',
    era: '2代目・現行',
    title: 'RV系',
    code: 'RV3 / RV4 / RV5 / RV6',
    startYear: '2021',
    yearRange: '2021–現在',
    period: '2021年4月〜現在',
    image: '/images/cars/vezel/rv5-2026-ehev-z-ff-v1.png',
    annotations: [
      { x: 31, y: 47, label: '水平基調の<wbr>フロント', dir: 'top', labelX: 29 },
      { x: 71, y: 37, label: 'クーペライクな<wbr>後席まわり', dir: 'top', labelX: 71 },
    ],
    facelift: {
      fromYear: '2021',
      toYear: '2024・2026',
      note: '2024年と2026年は同じ2代目RV系の段階的な改良です。',
      points: ['2024年：グリル、バンパー、リアランプとe:HEV制御を改良', '2025年：CONNECT関連オプション追加、e:HEV RSを追加', '2026年：グレード別に外装色と快適装備を改良'],
    },
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'VEZEL',
  brand: 'ホンダ',
  maker: 'Honda',
  order: 17,
  designRole: 'The urban crossover.',
  designIdentity: ['Clean', 'Coupe-like', 'Versatile'],
  designAvoid: ['Off-road heavy', 'Minivan', 'Formal luxury'],
  representativeGrade: '初代2013年HYBRID Z・FF／2代目2026年e:HEV Z・FF',
  representativeColor: 'Slate gray pearl',
  heroScrim: '10, 13, 16',
  referenceLengthMm: 4340,
  references: {
    checkedAt: '2026年12月24日',
    items: [
      { generations: '2代目RV系・2026年12月', label: 'Honda 2026年12月17日 TRAILSPORT追加・RS改良', url: 'https://global.honda/jp/news/2026/4261217-vezel.html' },
      { generations: '初代RU系', label: 'Honda 2013年VEZEL発売資料', url: 'https://global.honda/jp/news/2013/4131219-vezel.html' },
      { generations: '初代RU系・動力と駆動の型式', label: 'Honda 2013年VEZEL主要諸元', url: 'https://www.honda.co.jp/factbook/auto/VEZEL/201312/P26.pdf#page=1' },
      { generations: '初代RU系', label: 'Honda 2018年マイナーモデルチェンジ資料', url: 'https://global.honda/jp/news/2018/4180215-vezel.html' },
      { generations: '2代目RV系', label: 'Honda 2021年VEZEL発売資料', url: 'https://global.honda/jp/news/2021/4210422-vezel.html' },
      { generations: '2代目RV系・動力と駆動の型式', label: 'Honda 2021年VEZEL主要諸元', url: 'https://www.honda.co.jp/factbook/auto/VEZEL/202104/P29.pdf#page=1' },
      { generations: '2代目RV系', label: 'Honda 2024年マイナーモデルチェンジ資料', url: 'https://global.honda/jp/news/2024/4240425-vezel.html' },
      { generations: '2代目RV系', label: 'Honda 2026年マイナーモデルチェンジ資料', url: 'https://global.honda/jp/news/2026/4261022-vezel.html' },
    ],
  },
  tagline: '型式と改良時期で、違いを見抜く。',
  heroImage: '/images/cars/vezel/rv5-2026-ehev-z-ff-v1.png',
  homeCardImage: null,
  generationGuide: {
  "title": "ヴェゼルのRU系・RV系とは？ 世代と駆動型式を分けて確認",
  "intro": "国内のヴェゼルは初代RU系（2013年12月発売）と2代目RV系（2021年4月発売）の2世代です。RU1／RU2は初代ガソリン、RU3／RU4は初代ハイブリッド。RV3／RV4は2代目ガソリン、RV5／RV6は2代目e:HEV。2024年・2026年の改良もRV系で、型式だけでは改良年を特定できません。画像は2013年HYBRID Z・FFと2026年e:HEV Z・FFの代表で、全グレードの装備を示しません。海外HR-Vの区分は含めません。",
  "items": [
    {
      "title": "2013年12月20日：RU系の発売",
      "description": "ハイブリッドはRU3（FF）／RU4（4WD）、ガソリンはRU1（FF）／RU2（4WD）。1モーターのi-DCDに7速DCTを組み合わせたハイブリッドと、CVTのガソリン車を区別してください。掲載画像はHYBRID Z・FFで、他グレードの樹脂部やホイールは同じではありません。",
      "meta": "初代 · RU1／RU2／RU3／RU4"
    },
    {
      "title": "2018年2月16日：初代のマイナーチェンジ",
      "description": "グリルやバンパー、灯火類の意匠を更新。Honda SENSINGは全タイプ標準装備と案内されていますが非装着仕様の設定もあり、年式だけで個体の装備を断定できません。RSや後年追加のTOURING等の専用意匠を、初代全体の前後期差と混同しないことが重要です。",
      "meta": "同じRU系内の改良 · 掲載画像は改良前"
    },
    {
      "title": "2021年4月23日：RV系へ世代交代",
      "description": "ハイブリッドを2モーターのe:HEVへ刷新。RV5がFF、RV6が4WDで、発売時のガソリンGはRV3／RV4です。Z・FFの幅は1,790mm、全長は4,330mm。平らで長いボンネットと横方向を強調したフロントで初代と見分けられます。",
      "meta": "2代目 · RV3／RV4／RV5／RV6"
    },
    {
      "title": "2024年4月26日：RV系の外観・装備改良",
      "description": "フロントグリルとバンパー、後部のLED灯火を変更。XにはHuNTパッケージ、ZにはPLaYパッケージを設定しました。2021年の独立したPLaYと2024年以降のZ・PLaYパッケージは商品構成が異なるため、中古車欄の略称だけで屋根や駆動方式を判断しないでください。",
      "meta": "2代目の改良 · 新世代ではない"
    },
    {
      "title": "2025年10月24日：e:HEV RS追加",
      "description": "専用の低い車高、グリルなどを持つRSを追加。見た目が大きく違ってもRV系の一仕様です。RSの全高1,545mmを通常Zの駐車場適合判断に流用できません。立体駐車場は幅・高さに加えて重量や機械側の制限も確認します。",
      "meta": "専用グレード · FF／4WD設定"
    },
    {
      "title": "2026年10月23日：Z系の同色部を拡大",
      "description": "ZとZ・PLaYパッケージではホイールアーチや前後・サイドのガーニッシュをボディ同色化し、ヘッドランプ内部をブラック基調へ。G／X系の後席向け装備も拡充されています。「樹脂アーチが黒いから初代」「同色だからRS」といった単独判定は成立しません。",
      "meta": "2026年10月改良 · 2026年10月29日調査"
    },
    {
      "title": "2026年12月18日：TRAILSPORT追加・RS改良",
      "description": "2026年12月17日発表、18日発売。e:HEV TRAILSPORTの追加とRSの一部改良で、両タイプにHonda S+ Shiftを採用。1.5L 2モーターハイブリッド、電気式無段変速機、5人乗り。税込希望価格はTRAILSPORT FF 343万9,700円・4WD 365万9,700円、RS FF 383万200円・4WD 405万200円（諸費用別）。同じ駆動の価格差39万500円を制御技術単体の価格とみなさず、専用外装・内装と購入条件を比較します。",
      "meta": "同じ世代のグレード追加・改良"
    },
    {
      "title": "年式を特定するときの照合順",
      "description": "車検証等で型式と駆動方式を確認し、製造時期とグレードを販売店に照会、最後に年式別装備表と外観を照合します。初度登録月と製造月は別です。ルーフ、グリル、ホイールが交換された車両では写真だけで決めず、車台番号による確認を優先してください。",
      "meta": "書類 → 製造時期 → 仕様 → 外観"
    }
  ],
  "layout": "chronology"
},
  quickGuide: {
    title: 'RV5とRV6の違いはFF・4WD。RU／RVと改良年を分ける',
    intro: 'RV5は2代目e:HEVのFF、RV6は同じ世代・動力の4WDです。RV3とRV4は2代目ガソリンのFFと4WD。RUは初代、RVは2代目という世代差と、同じ世代内の駆動方式を混同しないでください。このページではRU1〜RU4／RV3〜RV6と2013〜2026年の改良年表を確認できます。発売時のHYBRID Z・FFとe:HEV Z・FFの寸法や購入個体の比較は、専用のRU／RV比較へ。改良年は型式だけで確定しません。',
    items: [
      { title: 'RV3とRV4・RV5とRV6｜同じ2代目の動力と駆動', text: 'RV3＝2代目ガソリンFF、RV4＝同4WD。RV5＝2代目e:HEV FF、RV6＝同4WD。初代はRU1＝ガソリンFF、RU2＝同4WD、RU3＝i-DCDハイブリッドFF、RU4＝同4WD。まず車検証の型式を見て、販売票の動力・駆動と一致させます。2021年発売時のe:HEV XはFFと4WDで22万円差でした。雪道や凍結した坂を使う頻度、冬用タイヤの費用を整理し、上級Zの装備差と駆動方式の差を混ぜずに見積もります。' },
      { title: '2024年と2026年の仕様', text: '2024年改良でPLaYはe:HEV Zのパッケージとなり、2026年改良ではZ系のホイールアーチとバンパーガーニッシュがボディ同色になりました。発売時PLaY、2024年Z、2026年Zを写真だけで同一視しません。2026年10月改良後のe:HEV Xにも前席ヒーターや後席USB Type-Cが追加されたため、これらを目当てにZへ上げる前に、同年・同駆動のXで必要装備が揃うか試してください。' },
      { title: '年式と改良時期の調べ方', text: 'RV5／RV6という型式は2021年発売時から後年の改良車にも使われ、型式だけで2024年・2026年仕様を断定できません。初度登録年月と車台番号を控え、販売店に製造時期とグレード・年式別装備表を照会。後席USB、PLaYパッケージ、保証など目的の装備を現車で確かめ、見積条件をそろえます。' },
    ],
    links: [
      { href: '/vezel-ru-vs-rv.html', label: '発売時のZ・FF同士でRUとRVを比較' },
      { href: '/vezel-2024-vs-2026.html', label: 'RV系の2024・2026年仕様を比較' },
    ],
  },
  // Purchase decisions immediately beside the generation comparison. The
  // detailed guides already exist; do not replace the RU/RV or facelift links.
  comparisonFollowups: [
    { href: '/vezel-rv-2021-ehev-x-ff-vs-4wd.html', label: '2021年e:HEV XのFF・4WDと購入差額' },
    { href: '/vezel-2026-ehev-x-vs-z-grade.html', label: '2026年改良後のe:HEV XとZの装備・価格' },
  ],
  guides: [
{"href":"/vezel-ru-vs-rv.html","label":"発売時Z・FFの実車比較へ","title":"ヴェゼルRU系とRV系の違い","description":"2013年HYBRID Zと2021年e:HEV Zの寸法、駆動方式、購入個体の照合へ進む。","image":"/images/cars/vezel/rv5-2021-ehev-z.webp"},
    { href: '/vezel-2024-vs-2026.html', label: '2024年仕様・2026年改良の違い', description: 'e:HEV Z・FFを固定し、外装色と装備差を公式資料で確認する。', image: '/images/cars/vezel/rv5-2026-ehev-z-ff-v1.png' },
    { href: '/used-car-estimate-repair-warranty-total.html', label: '中古ヴェゼルの見積書を比べる前に', description: 'RU・RVの候補を絞ったら、支払総額・保証の対象や免責・別途整備を同じ条件に。リンク先はシエンタの例を使った共通の確認手順です。' },
  ],
  seo: {
    title: 'ヴェゼルRV系とは？ RU系との違い・RV3/RV4・RV5/RV6の型式と年式 | CarVista',
    description: 'ヴェゼルRU系は初代（2013年〜）、RV系は2代目（2021年〜）。RV3/RV4はガソリン、RV5/RV6はe:HEV、各組はFFと4WDの違い。車検証・製造時期と2024年・2026年改良の装備を照合し、中古候補を比較します。',
  },
  defaultIndex: 1,
  generations,
}

