export const phase69SerenaXvPackageGuide = {
  slug: 'serena-c28-2026-x-xv-package-weight-seat-fuel', car: 'serena',
  title: '2026年セレナC28 XとX XVパッケージ｜重量・定員とWLTC',
  intro: '2026年改良後のXとX XVパッケージを、ガソリン/e-POWER、2WD/4WDごとに分けます。型式と車幅が同じでも重量と公表燃費、e-4ORCEの定員を確認します。',
  answer: '日産2026年3月版の諸元表では、ガソリン2WDのXは1670kg、XVパッケージは1680kgで両方WLTC 13.0km/L。e-POWER 2WDではXが1790kg・20.3km/L、XVが1810kg・19.0km/Lです。e-4ORCE 4WDではXが1900kg・16.8km/L、XVが1920kg・16.0km/Lで7人乗り。ガソリン4WDは8人乗りで全高1895mm、e-4ORCEは1885mmです。いずれもX系の標準車幅1695mmで、ハイウェイスターVの1715mmと混同しません。',
  imageOmittedReason: '2026年改良後のXとXVパッケージを駆動別に個別照合した制作画像はありません。日産の同年次諸元表と現車を確認してください。',
  facts: [
    ['ガソリン2WD・8人', '5BA-C28。Xは1670kg、X XVパッケージは1680kg。4690×1695×1870mm、両方WLTC 13.0km/L'],
    ['ガソリン4WD・8人', '5BA-NC28。Xは1780kg、X XVパッケージは1790kg。4690×1695×1895mm、両方WLTC 11.6km/L'],
    ['e-POWER 2WD・8人', '6AA-GC28。Xは1790kg・WLTC 20.3km/L、XVパッケージは1810kg・19.0km/L。全高1870mm'],
    ['e-4ORCE 4WD・7人', '6AA-SNC28。Xは1900kg・WLTC 16.8km/L、XVパッケージは1920kg・16.0km/L。全高1885mm'],
    ['車庫と席', 'X系はいずれも全長4690mm・全幅1695mm。ガソリン4WDの全高1895mmとe-4ORCEの1885mmを一律に扱わず、定員8/7人も別に確認'],
    ['燃料費の境界', '同じ動力・駆動でガソリンの公表WLTCは同値、e-POWER系はXVで公表値が低い。実走燃費や後年仕様の保証ではない'],
  ],
  inspection: '車検証の5BA-C28/NC28と6AA-GC28/SNC28、正式X/X XVパッケージ、定員と駆動を一緒に照合します。同じ型式でも装備パッケージは分かれるため、注文書の名称、後席の乗降・スライドドア、個体のオプションを販売店で確認してください。e-4ORCEをガソリン4WDの8人乗りと読み替えず、家族の座席配置を試します。',
  fieldCheck: '幅1700mmという仮の駐車上限では公表車幅1695mmは5mm下回りますが、ミラーとドア開閉、用品を含めた適合や余裕を意味しません。管理者の幅・全高・重量制限を聞き、ガソリン4WDの1895mmとe-4ORCEの1885mmを現車で照合。最小回転半径5.7mは通路幅を示さないので実際の切り返しも試してください。',
  decision: '必要な乗車定員8人か7人、雪道での駆動方式を先に決め、同じ動力・駆動のXとXVを比較します。ガソリンの公表燃費は同値でも装備と重量、価格は異なります。e-POWERの公表差は2WDで1.3km/L、e-4ORCEで0.8km/Lなので、実走費は走行距離と燃料単価を置き、追加装備・用品、整備と保証を含む支払総額で判断してください。',
  checkSteps: ['2026年改良後の年次、型式、定員、X/XVと動力・駆動を公式表に照合する。', '家族で後席を試し、車庫の幅・高さ・重量を用品込みの現車と規約で確認する。', '同じ駆動のX/XVで燃料仮定、用品、整備と保証を含む総額を比較する。'],
  sources: [
    ['日産：2025年12月セレナマイナーチェンジ発表', 'https://global.nissannews.com/ja-JP/releases/251218-01-j'],
    ['日産：2026年3月版セレナ主要諸元表・ガソリン/e-POWER/e-4ORCE', 'https://www3.nissan.co.jp/content/dam/Nissan/jp/vehicles/serena/2603/pdf/serena_2603_specsheet.pdf#page=3'],
  ],
  related: '/serena-c28-x-vs-highwaystar.html', actionHref: '/choose-two-vehicles.html?left=serena%3A5', actionLabel: 'C28の公式仕様を比較する',
}
