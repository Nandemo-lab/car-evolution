// SUBARU official U-Car individual grades and contemporary launch releases.
// Historical 10/10-15 fuel-economy values are not comparable to WLTC.
const sourceCondition = 'SUBARU公式中古車の2005年8月・12月発売型個別グレード。型式・寸法・重量・出力・指定燃料・駆動・変速機・タイヤ・最小回転半径を照合。旧10モード／10・15モード燃費はWLTCと混同しないため転記しない。'
const wrRelease = 'https://www.subaru.co.jp/news/archives/05_07_09/05_08_17_1.html'
const limitedRelease = 'https://www.subaru.co.jp/news/archives/05_10_12/05_12_01.html'

const grade = ({ catalogId, name, month, body, code, height, weight, engine, gearbox, tire, releaseSource }) => ({
  id: `subaru-2005-special-legacy-${catalogId}`,
  grade: `${month} ${body} ${name}・${engine}・${gearbox}・フルタイム4WD・5人乗り`,
  code, length: body === 'B4' ? 4635 : 4680, width: 1730, height,
  wheelbase: 2670, turningRadius: 5.4, seats: 5, weight, drive: '4WD',
  powertrain: `${engine}・${gearbox}`, tireSize: tire,
  source: `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${catalogId}`,
  releaseSource, sourceCondition,
})

export const phase140SubaruLegacy2005SpecialSpecs = {
  'legacy:3': [
    grade({ catalogId: '10029165', name: '2.0GT WR-LIMITED 2005', month: '2005年8月', body: 'Touring Wagon', code: 'TA-BP5', height: 1470, weight: 1460, engine: 'EJ20 1.994L DOHCターボ 260ps プレミアムガソリン', gearbox: '5AT', tire: '215/45R17', releaseSource: wrRelease }),
    grade({ catalogId: '10029161', name: '2.0GT WR-LIMITED 2005', month: '2005年8月', body: 'B4', code: 'TA-BL5', height: 1425, weight: 1440, engine: 'EJ20 1.994L DOHCターボ 260ps プレミアムガソリン', gearbox: '5AT', tire: '215/45R17', releaseSource: wrRelease }),
    grade({ catalogId: '10030915', name: '2.0GT-LIMITED', month: '2005年12月', body: 'Touring Wagon', code: 'TA-BP5', height: 1470, weight: 1450, engine: 'EJ20 1.994L DOHCターボ 260ps プレミアムガソリン', gearbox: '5AT', tire: '215/45R17', releaseSource: limitedRelease }),
    grade({ catalogId: '10030916', name: '2.0i B-SPORT ブラックインテリアセレクション', month: '2005年12月', body: 'Touring Wagon', code: 'CBA-BP5', height: 1470, weight: 1370, engine: 'EJ20 1.994L SOHC 140ps レギュラーガソリン', gearbox: '4AT', tire: '205/55R16', releaseSource: limitedRelease }),
  ],
}
