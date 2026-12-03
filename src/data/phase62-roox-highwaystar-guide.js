// The January 2013 Nissan catalog separates the naturally aspirated
// Highway Star, E and Highway Star turbo on one JC08 test cycle.
export const phase62RooxHighwaystarGuide = {
  slug: 'roox-ml21s-2013-e-highwaystar-turbo-turning-fuel', car: 'roox',
  title: '初代ルークスE・ハイウェイスター・ターボ｜2013年の小回りと燃費',
  intro: '初代ML21Sの同じ2013年1月諸元でも、Eとハイウェイスターは車幅が同じ一方、最小回転半径が異なります。自然吸気とターボも分けて中古候補を確認します。',
  answer: '日産の2013年1月版で2WD・CVTを揃えると、Eは920kg・最小回転半径4.2m・JC08 20.8km/L、自然吸気ハイウェイスターは930kg・4.5m・同20.8km/L、ハイウェイスター ターボは960kg・4.5m・同18.8km/Lです。全車3395×1475×1735mmですが、車体幅が同じでも小回りやタイヤ条件は同じではありません。',
  imageOmittedReason: '2013年型のE・自然吸気ハイウェイスター・ターボを個別に照合した制作画像はありません。日産の各グレード詳細で写真と諸元を確認してください。',
  facts: [
    ['E・2WD', 'DBA-ML21S、920kg、最小回転半径4.2m、JC08 20.8km/L。標準タイヤは155/65R13'],
    ['ハイウェイスター・2WD', 'DBA-ML21S、930kg、最小回転半径4.5m、JC08 20.8km/L。標準タイヤは165/55R14'],
    ['ハイウェイスター ターボ・2WD', 'CBA-ML21S、960kg、最小回転半径4.5m、JC08 18.8km/L。K6Aインタークーラーターボ'],
    ['共通の車体寸法', '3395×1475×1735mm、ホイールベース2400mm、4人乗り。小回りや駐車設備の余白まで同一とは扱わない'],
    ['燃費差の扱い', '同年・同駆動・同じJC08なら自然吸気とターボの公表差は2.0km/L。実走や後年WLTCの値との直接比較はしない'],
    ['中古の費用', 'タイヤの実装サイズ、残り溝、交換費、ターボの整備記録、見積総額を各個体で確認する。公表燃費だけで維持費を確定しない'],
  ],
  inspection: '中古広告の「ハイウェイスター」だけでは自然吸気かターボか決まりません。車検証の型式、エンジン、駆動方式を照合し、タイヤ銘柄・サイズと交換履歴を現車で確かめます。CBA-ML21SのターボをDBA-ML21Sの自然吸気と混ぜた比較表にしないでください。',
  fieldCheck: '狭い車庫では設備の幅・高さ・重量制限を管理者に確認し、実車で切り返しを試します。最小回転半径4.2m/4.5mは車両の公表値で、必要な通路幅やドア開閉余地を示しません。2013年の標準タイヤと異なる中古車は装着品を記録します。',
  decision: '毎日の狭い曲がり角と小回りを重視するなら、Eの4.2mを候補にしつつ、現車で視界と駐車を試します。ハイウェイスターを選ぶなら自然吸気とターボの走り、整備状態、タイヤ交換費を同条件の見積書で比較します。JC08の2.0km/L差は年間燃料費の保証ではありません。',
  checkSteps: ['車検証と2013年1月版の型式・2WD・ターボ有無を照合する。', '普段の車庫で切り返しとドア開閉を試し、タイヤと整備記録を確認する。', '諸費用・タイヤ交換・保証を含む支払総額を同じ条件で見積もる。'],
  sources: [
    ['日産：2013年1月ルークス主要諸元表', 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf#page=1'],
    ['日産：ハイウェイスター自然吸気・2WD個別諸元', 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g03.html?gradeID=G03&model=ROOX'],
    ['日産：ハイウェイスター ターボ・2WD個別諸元', 'https://history.nissan.co.jp/ROOX/VA0/0912/va00912g04.html?gradeID=G04&model=ROOX'],
  ],
  related: '/roox-b4-vs-bb.html',
  actionHref: '/choose-two-vehicles.html?left=roox%3A2', actionLabel: '初代ルークスの仕様を比較する',
}
