const generations = [
  {
    numeral: 'I', era: '初代', title: 'L350系', code: 'L350S / L360S',
    startYear: '2003', yearRange: '2003–2007', period: '2003年11月〜2007年12月',
    image: '/images/cars/tanto/gen1-2003-l350s.png',
    annotations: [
      { x: 35, y: 48, label: '上下2段の丸みあるランプと<br>短いフロントノーズ', dir: 'top', labelX: 27 },
      { x: 59, y: 29, label: '大きなガラス面と背の高い<br>初代らしいキャビン', dir: 'top', labelX: 66 },
    ],
  },
  {
    numeral: 'II', era: '2代目', title: 'L375系', code: 'L375S / L385S',
    startYear: '2007', yearRange: '2007–2013', period: '2007年12月〜2013年10月',
    image: '/images/cars/tanto/gen2-2007-l375s.png',
    annotations: [
      { x: 35, y: 48, label: '横長ランプと親しみやすい<br>シンプルなフロントマスク', dir: 'top', labelX: 27 },
      { x: 60, y: 31, label: '助手席側に初採用した<br>ミラクルオープンドア', dir: 'top', labelX: 67 },
    ],
  },
  {
    numeral: 'III', era: '3代目', title: 'LA600系', code: 'LA600S / LA610S',
    startYear: '2013', yearRange: '2013–2019', period: '2013年10月〜2019年7月',
    image: '/images/cars/tanto/gen3-2013-la600s.png',
    annotations: [
      { x: 35, y: 47, label: '角を強めたヘッドランプと<br>大きな下部開口', dir: 'top', labelX: 27 },
      { x: 60, y: 30, label: '両側スライドドアへ進化した<br>背高キャビン', dir: 'top', labelX: 67 },
    ],
  },
  {
    numeral: 'IV', era: '4代目／現行', title: 'LA650系', code: 'LA650S / LA660S',
    startYear: '2019', yearRange: '2019–現在', period: '2019年7月〜現在',
    image: '/images/cars/tanto/gen4-2019-la650s.png',
    annotations: [
      { x: 35, y: 46, label: '黒い水平ガーニッシュで結ぶ<br>端正なフロントフェイス', dir: 'top', labelX: 27 },
      { x: 60, y: 29, label: 'DNGAで磨いた視界と<br>スクエアな室内パッケージ', dir: 'top', labelX: 67 },
    ],
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'TANTO',
  brand: 'ダイハツ',
  maker: 'Daihatsu',
  order: 14,
  designRole: 'The family super-height pioneer.',
  designIdentity: ['Friendly', 'Spacious', 'Practical'],
  designAvoid: ['Custom-like', 'SUV-like', 'Low-roof'],
  representativeGrade: '各世代の標準タント X系・NA・2WD',
  representativeColor: '各年式で公式設定されたパールホワイト系純正色',
  heroScrim: '10, 13, 15',
  referenceLengthMm: 3395,
  tagline: '広さと使いやすさは、家族の日常を変えていく。',
  heroImage: '/images/cars/tanto/gen4-2019-la650s.png',
  quickGuide: {
    title: 'タントは型式を先に確認すると比較を選びやすい',
    intro: 'この歴代画像とLA600S前後期の比較は標準タントが対象です。2015年12月のカスタムは大型エアロバンパーやバックドア加飾も変更された別外装。送迎用途では車検証の型式と装備表を先に確かめ、ミラクルオープンドアを駐車枠とチャイルドシートで試します。',
    items: [
      { title: 'LA600系の前期・後期', text: '2015年5月にSAⅡ、同年12月に標準車の内装色改良とXホワイトアクセントの追加。カスタムのエアロ変更を標準車の比較画像で判定せず、SAⅡ表示だけで12月改良後とも断定しません。' },
      { title: 'LA600系とLA650系', text: '3代目と4代目の世代交代を比べる場合は、LA600S・LA650S比較へ。' },
      { title: '車庫と燃料費は世代別に', text: '2003年X・2WDは全高1,725mm、2007年X・2WDは1,750mm、2013年X SA・2WDも1,750mm、2019年X・2WDは1,755mm。初代・2代目の10・15、3代目のJC08、4代目のWLTCは別の測定方式なので、年式差をそのまま年間ガソリン代へ換算しません。' },
    ],
    links: [
      { href: '/tanto-la600s-zenki-kouki.html', label: 'LA600Sの前期・後期を確認' },
      { href: '/tanto-la600s-vs-la650s.html', label: 'LA600SとLA650Sを比較' },
    ],
  },
  generationGuide: {
    title: 'L350・L375・LA600・LA650系を見分ける代表ポイント',
    intro: '国内の標準タントを対象に、初代L350系から現行LA650系までを同一条件の画像で比較します。カスタム固有のグリルやエアロは混ぜず、フロントマスク、キャビン、スライドドアの進化を整理しました。',
    items: [
      { title: 'L350系', description: '丸みのある上下2段ランプ、短いノーズ、通常のヒンジ式後席ドアが初代の目印です。', meta: '2003年〜2007年 · L350S / L360S' },
      { title: 'L375系', description: '助手席側にセンターピラーレスのミラクルオープンドアを初採用。2007年12月X・FFの4ATは最小回転半径4.3m、10・15モード18.2km/L。同月Xリミテッド・FFのCVTは4.2m、20.5km/Lです。2010年9月カスタムRS・4WDは4.7m、18.2km/Lで、Xスペシャル・4WDの4.5m、21.0km/Lとも異なります。型式だけで駐車や燃料費を決めず、グレードと発売月を確認します。', meta: '2007年〜2013年 · L375S / L385S' },
      { title: 'LA600系', description: '両側スライドドアへ進化。2013年10月G・4WDは最小回転半径4.4m、JC08モード25.8km/L、カスタムRS・4WDはターボと15インチタイヤを備え4.7m、24.6km/L。車庫幅と切り返しは購入候補の個別グレードで確かめます。標準車とカスタムの外観も区別します。', meta: '2013年〜2019年 · LA600S / LA610S' },
      { title: 'LA650系', description: 'DNGA第1弾。黒い水平ガーニッシュとスクエアな面構成で、視界と乗降性をさらに磨きました。', meta: '2019年〜現在 · LA650S / LA660S' },
    ],
  },
  guides: [
    { href: '/tanto-la650-2021-acc-electric-parking.html', label: '2021年改良のACCと電動パーキング', description: 'X・カスタムXのオプションとXターボ・RSの標準化を別に確認する。', image: '/images/cars/tanto/gen4-2019-la650s.png' },
    { href: '/tanto-la650-standard-vs-custom.html', label: '4代目標準タントとカスタム', description: '2019年発売資料の外装系列と用品・動力の条件を分ける。', image: '/images/cars/tanto/gen4-2019-la650s.png' },
    { href: '/n-box-jf3-used-check.html', label: 'N-BOX 2代目の中古車も比べる', description: '同じ軽スーパーハイトでも後席構造とドアを使う家族の条件で比較。' },
    { eyebrow: 'FACELIFT GUIDE', title: 'LA600S 前期・後期の違い', description: '2015年12月改良前後の標準車。外観写真とSAⅡ表記だけでは判断できない理由、内装と車両情報の確認点を比較します。', href: '/tanto-la600s-zenki-kouki.html', image: '/images/cars/tanto/la600s-2015-post-facelift-v1.png' },
    {
      eyebrow: 'GENERATION COMPARE', title: 'L375SとLA600Sの違いを見る',
      description: '2代目と3代目の標準タントを画像で比較。型式、顔つき、装備の違いを整理します。',
      href: '/tanto-l375s-vs-la600s.html', image: '/images/cars/tanto/gen3-2013-la600s.png',
    },
    {
      eyebrow: 'GENERATION COMPARE',
      title: 'LA600SとLA650Sの違いを見る',
      description: '3代目と4代目の標準タントを画像で比較。フロントの見分け方、型式、サイズ、2019年の世代交代を短く整理します。',
      href: '/tanto-la600s-vs-la650s.html',
      image: '/images/cars/tanto/gen4-2019-la650s.png',
    },
  ],
  comparisonFollowups: [
    { href: '/tanto-l375s-vs-la600s.html', label: 'L375SとLA600Sを画像・型式で比較' },
    { href: '/tanto-la600s-vs-la650s.html', label: 'LA600SとLA650Sを画像・装備で比較' },
  ],
  seo: {
    title: 'TANTO 歴代モデル・L350/L375/LA600/LA650系の違い — CarVista',
    description: 'ダイハツ タント歴代4世代を統一画像で比較。初代L350系からL375系、LA600系、現行LA650系まで、販売期間・型式・標準タントの見分け方とデザイン進化が一目でわかります。',
  },
  defaultIndex: 3,
  generations,
  references: [
    { label: 'ダイハツ「Tanto（タント）」新発売（2003年）', href: 'https://www.daihatsu.com/jp/news/2003/20031127-01.html' },
    { label: '新型タントを発売（2007年）', href: 'https://www.daihatsu.com/jp/news/2007/20071217-02.html' },
    { label: '新型タントを発売（2013年）', href: 'https://www.daihatsu.com/jp/news/2013/20131003-1.html' },
    { label: 'スマートアシストⅡ採用（2015年5月発売）', href: 'https://www.daihatsu.com/jp/news/2015/20150427-01.html' },
    { label: '標準タントの内装色改良（2015年12月発売）', href: 'https://www.daihatsu.com/jp/news/2015/20151214-02.html' },
    { label: '新型タントを発売（2019年）', href: 'https://www.daihatsu.com/jp/news/2019/20190709-1.html' },
    { label: 'ダイハツ タント デザイン', href: 'https://www.daihatsu.com/jp/design/vehicle/tanto.html' },
    { label: '初代X・2003年11月の個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10014483/' },
    { label: '2代目X・2007年12月の個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10044860/' },
    { label: '2代目Xリミテッド・2007年12月の個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10044866/' },
    { label: '2代目Xスペシャル・2010年9月4WDの個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10065228/' },
    { label: '2代目カスタムRS・2010年9月4WDの個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10065233/' },
    { label: '3代目X SA・2013年10月の個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10085041/' },
    { label: '3代目G・2013年10月4WDの個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10085046/' },
    { label: '3代目カスタムRS・2013年10月4WDの個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10085056/' },
    { label: '4代目X・2019年7月の個別諸元', href: 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10122383/' },
  ],
}
