const generations = [
  {
    numeral: 'I', era: '初代', title: 'MR31S / MR41S', code: 'MR31S / MR41S', startYear: '2014', yearRange: '2014–2020', period: '2014年1月〜2020年1月', image: '/images/cars/hustler/mr31s-2014-x-ff-v1.webp',
    annotations: [{ x: 31, y: 42, label: '丸型ランプと<wbr>細いグリル', dir: 'top', labelX: 29 }, { x: 68, y: 58, label: '角を丸めた<wbr>初代ボディ', dir: 'top', labelX: 70 }],
    facelift: { fromYear: '2014', toYear: '2020', note: 'MR31SとMR41Sは同じ初代。型式の違いだけで外観の前後期を断定しません。', points: ['2014年1月：初代発売', 'X・2WD画像を外観代表に使用', '装備と駆動方式は車検証・仕様表で確認'] },
  },
  {
    numeral: 'II', era: '2代目・現行', title: 'MR52S / MR92S', code: 'MR52S / MR92S', startYear: '2020', yearRange: '2020–現在', period: '2020年1月〜現在', image: '/images/cars/hustler/mr92s-2026-hybrid-x-ff-v1.webp',
    annotations: [{ x: 30, y: 42, label: '角型ボディと<wbr>丸型ランプ', dir: 'top', labelX: 28 }, { x: 68, y: 56, label: '2026年の<wbr>逆台形グリル', dir: 'top', labelX: 70 }],
    facelift: { fromYear: '2020', toYear: '2024・2026', note: '2024年と2026年はフルモデルチェンジではなく2代目内の改良です。', points: ['2020年1月：2代目発売', '2024年5月：装備改良とタフワイルド追加', '2026年5月：フロント意匠と安全装備を更新'] },
  },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'HUSTLER', brand: 'スズキ', maker: 'Suzuki', order: 24,
  aliases: ['ハスラー', 'はすらー', 'HUSTLER', 'MR31S', 'MR41S', 'MR52S', 'MR92S'],
  designRole: '軽ワゴンとSUVテイストを組み合わせたモデル。', designIdentity: ['Round lamps', 'Tall kei body', 'SUV accents'], designAvoid: ['Aftermarket grille', 'Tough Wild-only exterior', 'Jimny parts'],
  representativeGrade: '2026年5月改良 HYBRID X・2WD', representativeColor: 'Soft Beige Metallic', heroScrim: '9, 12, 12', referenceLengthMm: 3395,
  references: { checkedAt: '2026年10月30日', items: [
    { generations: '初代', label: 'スズキ 2013年ハスラー発表資料（2014年1月発売）', url: 'https://www.suzuki.co.jp/release/a/2013/1224/' },
    { generations: '初代', label: 'スズキ 2015年5月S-エネチャージ設定の発表', url: 'https://www.suzuki.co.jp/release/a/2015/0513/' },
    { generations: '初代', label: 'スズキ 2015年12月ターボ車への採用と装備変更', url: 'https://www.suzuki.co.jp/release/a/2015/1207/' },
    { generations: '初代', label: 'スズキ環境レポート2016（2015年度MR31S・MR41Sの仕様）', url: 'https://www.suzuki.co.jp/about/csr/report/2016/pdf/2016_envj_all.pdf#page=135' },
    { generations: '2代目', label: 'スズキデジタルライブラリー 2020年発売時の主要諸元', url: 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/hustler/206.pdf' },
    { generations: '2代目', label: 'スズキ 2019年ハスラー発表資料（2020年1月発売）', url: 'https://www.suzuki.co.jp/release/a/2019/1224/' },
    { generations: '2代目', label: 'スズキ 2024年ハスラー一部仕様変更資料', url: 'https://www.suzuki.co.jp/release/a/2024/0524/' },
    { generations: '2代目', label: 'スズキ 2026年ハスラー一部仕様変更資料', url: 'https://www.suzuki.co.jp/release/a/2026/0527/' },
    { generations: '現行諸元', label: 'スズキ ハスラー主要諸元', url: 'https://www.suzuki.co.jp/car/hustler/detail/pdf/detail.pdf' },
  ] },
  tagline: '丸いランプは共通。型式とグリルで2世代を分ける。', heroImage: '/images/cars/hustler/mr92s-2026-hybrid-x-ff-v1.webp', homeCardImage: '/images/cars/hustler/top-card-front-right-v2.png',
  generationGuide: { title: 'ハスラーは2014年初代、2020年2代目', intro: '初代MR31S／MR41Sと2代目MR52S／MR92Sを区別します。掲載画像は初代X・2WDと、2026年5月改良後の2代目HYBRID X・2WD代表です。タフワイルド等の専用外装を世代差に混ぜません。', layout: 'chronology', items: [
    { title: '2014年1月：初代を発売', description: '丸型ヘッドランプと細い横基調グリル、角を丸めた背の高いボディが目印です。MR31S／MR41Sの違いは写真だけで確定せず、車検証とパワートレインを確認します。', meta: '初代 · MR31S／MR41S' },
    { title: '2020年1月：2代目へフルモデルチェンジ', description: '丸型ランプを残しながら、より角張ったボディと3連のサイドウインドー意匠へ変更。MR52Sはターボ系、MR92Sは自然吸気系が中心ですが、グレードと駆動方式も併記して判断します。', meta: '2代目 · MR52S／MR92S' },
    { title: '2024年と2026年：同じ2代目内の改良', description: '2024年は安全・快適装備を更新しタフワイルドを追加。2026年はHYBRID X／Gのフロントを逆台形グリルとボディ色を前へ出したバンパーへ改めました。専用外装車とは分けて見ます。', meta: '世代交代ではない' },
    { title: '中古車は型式・仕様・製造時期で確定', description: '写真では純正外装かを先に確認し、車検証の型式、ターボ有無、2WD／4WD、製造時期を販売店へ照会します。外装交換車は顔だけで年式を断定しません。', meta: '外観 → 型式 → 動力 → 製造時期' },
  ] },
  quickGuide: {
    title: '中古ハスラーは型式・動力・駆動方式から絞る',
    intro: '初代か2代目かを車検証で確定してから、普段の乗車人数、坂道や高速道路の使い方、冬の路面を考えてグレード・動力・駆動方式の順に選びます。見た目の違いだけでは必要な装備を確定できません。',
    items: [
      { title: '初代：MR31SとMR41Sの違い', text: '初代のMR41SはS-エネチャージ搭載車。2015年5月から対象の自然吸気CVT車に、同年12月からターボ車にも採用されました。2015年度の公式資料ではMR31Sに5MT車やAなどが残ります。2015年登録だけでMR41Sとは決めず、型式・駆動方式・変速機を照合します。' },
      { title: '2代目：MR52SとMR92Sはターボの有無が違う', text: '2020年発売時の公式諸元ではMR52SはHYBRID X／Gターボ、MR92Sは自然吸気のHYBRID X／Gで、両型式とも2WD・4WDが設定されています。数字の大きさや世代の違いではありません。2026年のHYBRID Xを比較する際も、同じ駆動方式で燃料代、支払総額、整備費、保有期間をそろえ、坂道や高速道路での使い方は試乗で確かめます。' },
      { title: '家族利用：GとX・改良時期の違い', text: '同じ2026年改良後でもGとXの装備を同一とみなさず、駐車時の視界、日常使う安全装備、後席と荷物を現車で確認します。中古の2024年型と比べるときは製造時期と対象グレードを先に揃えます。' },
      { title: '降雪地域：2WDか4WDか', text: '路面や駐車場所を考え、2WDと4WDは同じグレード・動力で比較します。燃費だけで決めず冬タイヤ・必要装備と実際の保有費を確認します。4WDであっても滑りやすい路面に適したタイヤと安全な運転が必要です。' },
    ],
    links: [
      { href: '/hustler-2014-vs-2026-exterior.html', label: '初代MR31Sと2代目MR92Sの外観・年式を比較' },
      { href: '/hustler-mr92-2026-x-na-vs-turbo-ff-cost.html', label: '2026年Xの自然吸気・ターボと保有費の違い' },
      { href: '/hustler-mr92-2026-g-vs-x-safety-cabin.html', label: '2026年G・Xの安全装備と車内の違い' },
      { href: '/hustler-mr92-2026-x-2wd-4wd-winter.html', label: 'Xの2WD・4WDと冬の使用条件' },
    ],
  },
  guides: [
    { href: '/hustler-2014-vs-2026-exterior.html', label: '初代と2026年型の顔と側面', description: '丸い灯火が共通でも2020年の世代交代と2026年改良は異なります。' },
    { href: '/cars/spacia.html', label: 'SPACIAの歴代を見る', title: 'SPACIA 歴代・型式', description: '同じスズキ軽でも、室内高とスライドドアを優先する候補。', image: '/images/cars/spacia/top-card-front-right-v2.png' },
    { href: '/cars/jimny.html', label: 'JIMNY系を見る', title: 'JIMNY／SIERRA／NOMADE', description: '悪路性能とボディ区分を優先する場合の比較候補。', image: '/images/cars/jimny/top-card-front-right-v2.png' },
  ],
  seo: { title: 'ハスラー歴代の違い｜MR31S・MR92Sと2024・2026年改良 | CarVista', description: '初代MR31S／MR41S、2代目MR52S／MR92Sを写真と型式で判別。2024年・2026年改良後の違い、GとX、自然吸気とターボ、2WDと4WDを中古車選びの条件別に比較します。' },
  defaultIndex: 1, generations,
}

