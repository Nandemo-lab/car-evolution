const generations = [
  { numeral: 'I', era: '初代', title: 'B3系', code: 'B34A / B35A / B37A / B38A', startYear: '2023', yearRange: '2023–2025', period: '2023年5月〜2025年10月', image: '/images/cars/delica-mini/b38a-2023-t-premium.webp', annotations: [{ x: 31, y: 43, label: '細いグリルと<wbr>半円形の灯火', dir: 'top', labelX: 28 }, { x: 68, y: 51, label: '縦方向の<wbr>バンパー加飾', dir: 'top', labelX: 70 }], facelift: { fromYear: '2023', toYear: '2025', note: '2025年6月のPremium Limitedは初代の特別仕様。2代目ではありません。', points: ['2023年：初代発売', '2025年6月：Premium Limited追加', 'G／TはNA／ターボの区分'] } },
  { numeral: 'II', era: '2代目', title: 'BA系', code: 'BA1A / BA2A / BA5A / BA6A', startYear: '2025', yearRange: '2025–現在', period: '2025年10月〜現在', image: '/images/cars/delica-mini/ba6a-2025-t-premium.webp', annotations: [{ x: 30, y: 42, label: '四つの開口と<wbr>大きな灯火', dir: 'top', labelX: 27 }, { x: 69, y: 51, label: '角張った<wbr>ボディ', dir: 'top', labelX: 71 }], facelift: { fromYear: '2025', toYear: '現行', note: '掲載車はT Premium DELIMARU Package・4WD代表です。', points: ['2025年10月：フルモデルチェンジ', '5つのドライブモードを採用', 'DELIMARU Packageは追加装備条件'] } },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'DELICA MINI', brand: '三菱', maker: 'Mitsubishi', order: 21, aliases: ['デリカミニ'], designRole: 'A compact Delica-themed kei wagon.', designIdentity: ['Active', 'Tall cabin', '4WD option'], designAvoid: ['Delica D:5', 'Dealer decals', 'Custom parts'], representativeGrade: '2025年 T Premium DELIMARU Package・4WD', representativeColor: 'Ash Green Metallic', heroScrim: '8, 12, 14', referenceLengthMm: 3395,
  references: { checkedAt: '2026年12月16日', items: [
    { generations: '2代目BA系・2026年改良', label: '三菱 2026年12月3日改良と価格', url: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2026/20261203_1.html' },
    { generations: '初代B3系', label: '三菱 初代デリカミニ発売資料', url: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2023/20230525_1.html' },
    { generations: '初代B3系', label: '三菱 2025年Premium Limited資料', url: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20250403_1.html' },
    { generations: '2代目BA系', label: '三菱 2代目デリカミニ発表資料', url: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20250918_3.html' },
    { generations: '2代目BA系', label: '三菱 2代目デリカミニ発売資料（2025年10月29日）', url: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20251029_3.html' },
    { generations: '2代目BA系', label: '三菱 2代目デリカミニ発売資料', url: 'https://www.mitsubishi-motors.com/file.jsp?id=234592' },
    { generations: '2代目BA系', label: '三菱 2代目主要諸元（型式・駆動）', url: 'https://www.mitsubishi-motors.co.jp/lineup/delica_mini/spec/pdf/delica_mini_spec.pdf' },
  ] },
  evolutionNotes: [
    { title: '2026年12月の装備と価格', text: 'ルーフレール標準化（非装着も選択可）。2026年12月3日の税込希望価格は200万9,700円〜295万2,400円。キャリア本体・工賃や諸費用は別に見積もり、車庫の許容高さと現車寸法を照合します。', meta: '同世代の年次改良' },
    { title: '初代の特別仕様と2代目', text: '2025年6月のPremium Limitedは初代B3系。2025年10月発売のBA系とは型式が異なるため、同じ2025年登録車でも顔と型式を合わせます。', meta: 'B3系／BA系' },
    { title: 'DELIMARU Package', text: '掲載の2代目T Premium DELIMARU Packageは、Google搭載12.3インチ画面、3Dマルチアラウンドモニター、デジタルルームミラー等を含む装備条件。通常のT Premiumでも同一装備とは限りません。', meta: 'パッケージ明細を確認' },
    { title: '4WDの選択', text: '2代目4WDでは専用のサスペンション調整を採用。ターボTか自然吸気Gかに加え、2WD／4WDと必要な走行環境を分けて比較します。', meta: '動力と駆動を固定' },
    { title: 'BA系とは2025年発売の2代目', text: '公式主要諸元では自然吸気GがBA1A（2WD）／BA5A（4WD）、ターボTがBA2A（2WD）／BA6A（4WD）。初代B34A／B35A／B37A／B38Aと似た英数字を販売票で取り違えず、車検証で世代・過給・駆動を照合します。', meta: '型式で世代と駆動を確定' },
  ],
  tagline: '2025年の特別仕様とフルモデルチェンジを取り違えない。', heroImage: '/images/cars/delica-mini/ba6a-2025-t-premium.webp', homeCardImage: null,
  generationGuide: { title: 'デリカミニは2023年初代、2025年2代目', intro: 'デリカミニは2023年に独立車名として登場し、2025年10月に2代目へフルモデルチェンジしました。掲載画像は初代T Premiumと2代目T Premium DELIMARU Packageの4WD代表。パッケージ装備を世代差に含めません。', layout: 'chronology', items: [
    { title: '2023年5月：初代B3系', description: 'G／T、Premium、2WD／4WDを設定。Tはターボを示しますが、駆動方式やPremium装備までは決まりません。', meta: 'B34A／B35A／B37A／B38A' },
    { title: '2025年6月：初代Premium Limited', description: '装備をまとめた特別仕様車で、初代のままです。同年10月発売の2代目と登録年だけで混同しないようにします。', meta: '特別仕様 · 世代交代ではない' },
    { title: '2025年10月：2代目BA系', description: '四つの開口と大きな灯火、角張ったボディへ刷新。DELIMARU PackageのGoogle搭載画面等はパッケージ条件です。', meta: 'BA1A／BA2A／BA5A／BA6A' },
    { title: '2026年12月3日：BA系一部改良', description: 'ルーフレールを標準化しましたが、非装着の選択肢も残ります。Gは2WD 200万9,700円、4WD 222万4,200円（改良時の税込希望価格、諸費用別）。2025年発売仕様と混同せず、見積書のレール有無と全高を確認してください。', meta: '同じ2代目 · 年次と装備が変更' },
    { title: '外観で迷う条件', description: '用品のサイドデカール、DELICA文字、ルーフレールは装着条件があります。グリルと灯火、型式、グレード、用品明細を合わせます。', meta: '純正標準外装と用品を分離' },
    { title: '中古車の確認順', description: 'B3／BAの型式、G／T、2WD／4WD、Premium系、パッケージ、製造時期を確認。車高はルーフレールやキャリアも含め実測します。', meta: '型式 → 過給 → 駆動 → 装備' },
  ] },
  quickGuide: {
    title: 'デリカミニの購入候補を型式・駆動・装備で絞る',
    intro: '初代B3系と2代目BA系の2025年登録車は年式が同じことがあります。2025年6月のPremium Limitedが初代、10月の全面改良が2代目です。車検証の型式を先に見て、制作画像だけで装備を決めないでください。',
    items: [
      { title: '現車の確認は型式から', text: '初代B34A／B35A／B37A／B38Aに対し、2代目はGがBA1A（2WD）／BA5A（4WD）、TがBA2A（2WD）／BA6A（4WD）。同じBA系でも自然吸気とターボ、駆動を別に確認し、世代交代と混同しません。' },
      { title: '2WD・4WDの購入額と使い方', text: '三菱の2026年12月改良時のG税込希望価格は2WD 2,009,700円、4WD 2,224,200円で本体差214,500円。仮にその他費用・売却額が同じなら5年で月3,575円の本体差ですが、実際の月額返済や維持費ではありません。冬タイヤ、保険、燃料、整備を別々に見積もります。' },
      { title: '用品と車庫の高さを確かめる', text: '2026年12月改良のBA系はルーフレール標準化と非装着の選択があり、DELIMARU Packageなどの装備条件もあります。ルーフ用品を付ける場合は個体の全高、車庫入口と内部の最低高さ、荷物の載せ下ろしを確認し、適合する部品と工賃は販売店に照会します。' },
    ],
    links: [
      { href: '/delica-mini-b3-vs-ba.html', label: '初代B3系・2代目BA系の外装と型式比較' },
      { href: '/car-tax-insurance-maintenance-budget.html', label: '車検・保険・燃料を含む年額予算' },
    ],
  },
  guides: [{ href: '/tanto-la650-delicamini-b3-used-family.html', label: '初代B3系とタントLA650系の中古比較', description: '軽スライドドア2車種で、乗降・座席・荷物の使い方を実車で照合。' }, { href: '/delica-mini-2023-g-vs-t-turbo.html', label: '2023年GとターボTの選び方', description: 'グレード・駆動・装備を分けて中古車を確認。', image: '/images/cars/delica-mini/b38a-2023-t-premium.webp' }, { href: '/delica-mini-b3-vs-ba.html', label: 'デリカミニ初代・2代目の違い', title: 'デリカミニB3系とBA系の違い', description: 'ターボ・4WDでそろえ、外観と装備を比較。', image: '/images/cars/delica-mini/ba6a-2025-t-premium.webp' }],
  seo: { title: 'デリカミニ歴代・型式一覧｜2025年初代Limitedと2代目BA系 | CarVista', description: 'デリカミニの初代B3系・2代目BA系の歴代年表と型式一覧。2025年6月の初代Premium Limitedと10月の全面改良を区別し、グレード・駆動・パッケージを確認。BA6AとB38Aのターボ4WD比較は専用記事へ。' }, defaultIndex: 1, generations,
}
