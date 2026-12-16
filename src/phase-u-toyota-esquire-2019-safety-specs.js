// January 2019 Esquire Toyota U-Car grade sheets paired with Toyota's dated
// pedestrian-detection/Intelligent Clearance Sonar release. The latter is an
// option on Xi, including the side-lift and Weljoin variants; do not imply it
// is standard from the model-year alone.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/25996186.html'

const row = ({ catalogId, name, drive = 'FF', seats = 7, weight, hybrid = false, economy, condition }) => {
  const awd = drive === '4WD'
  const xi = name.includes('Xi')
  return {
    id: `toyota-201901-esquire-${catalogId}-u`,
    grade: `2019年1月 ${hybrid ? 'ハイブリッド' : ''}${name}・${drive}・${seats}人乗り`,
    code: hybrid ? 'DAA-ZWR80G' : `DBA-ZRR8${awd ? '5' : '0'}G`,
    length: 4695, width: 1695, height: awd ? 1865 : 1825,
    wheelbase: 2850, seats, weight, drive,
    powertrain: hybrid ? '2ZR-FXE 1.797L＋THS II・電気式無段変速機' : '3ZR-FAE 1.986L ガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ESQUIRE/201901/${catalogId}/`,
    releaseSource,
    sourceCondition: `2019年1月の昼間歩行者検知対応Toyota Safety Sense。インテリジェントクリアランスソナーは${xi ? 'Xi系ではオプション設定' : 'このグレードでは標準設定'}。${condition} JC08は実燃費・WLTCではない。中古車では安全装備、整備履歴と修復歴を現車で確認。`,
  }
}

export const phaseUToyotaEsquire2019SafetySpecs = {
  'esquire:0': [
    row({ catalogId: '10119445', name: 'Gi プレミアムパッケージ', hybrid: true, weight: 1620, economy: 23.8,
      condition: '2017年改良前のPCSとは検知対象が異なる。Giとの装備差も確認。' }),
    row({ catalogId: '10119446', name: 'Gi', hybrid: true, weight: 1620, economy: 23.8,
      condition: 'プレミアムパッケージと同重量でも装備を同一視しない。' }),
    row({ catalogId: '10119447', name: 'Xi', hybrid: true, weight: 1610, economy: 23.8,
      condition: '上級Giと踏み間違い対策装備の設定条件が異なる。' }),
    row({ catalogId: '10119448', name: 'Gi プレミアムパッケージ', weight: 1570, economy: 16.0,
      condition: 'ガソリンFF。ハイブリッドのJC08 23.8km/Lと混同しない。' }),
    row({ catalogId: '10119449', name: 'Gi', weight: 1570, economy: 16.0,
      condition: 'ガソリンFFの7人乗り。' }),
    row({ catalogId: '10119450', name: 'Gi', seats: 8, weight: 1570, economy: 16.0,
      condition: '同グレードの7人乗りと2列目のシート配置を確認。' }),
    row({ catalogId: '10119451', name: 'Gi プレミアムパッケージ', drive: '4WD', weight: 1660, economy: 14.8,
      condition: 'FFとは全高とJC08が異なる。' }),
    row({ catalogId: '10119452', name: 'Gi', drive: '4WD', weight: 1660, economy: 14.8,
      condition: 'FFとは全高とJC08が異なる7人乗り。' }),
    row({ catalogId: '10119453', name: 'Gi', drive: '4WD', seats: 8, weight: 1660, economy: 14.8,
      condition: '4WDの8人乗り。7人乗りと2列目構成を確認。' }),
    row({ catalogId: '10119454', name: 'Xi', weight: 1570, economy: 16.0,
      condition: 'ガソリンFFの7人乗り。ソナー装着有無を実車照合。' }),
    row({ catalogId: '10119455', name: 'Xi', seats: 8, weight: 1570, economy: 16.0,
      condition: 'ガソリンFFの8人乗り。ソナー装着有無を実車照合。' }),
    row({ catalogId: '10119456', name: 'Xi', drive: '4WD', weight: 1650, economy: 15.0,
      condition: '通常Xiの4WD。後述のサイドリフト仕様は重量とJC08が異なる。' }),
    row({ catalogId: '10119457', name: 'Xi', drive: '4WD', seats: 8, weight: 1650, economy: 15.0,
      condition: '通常Xiの4WD・8人乗り。' }),
    row({ catalogId: '10119458', name: 'Xi サイドリフトアップチルトシート装着車', weight: 1650, economy: 16.0,
      condition: '2列目の乗降支援シート。通常Xi FF 1570kgとは重量差がある。架装と車いす仕様は別。' }),
    row({ catalogId: '10119459', name: 'Xi サイドリフトアップチルトシート装着車', drive: '4WD', weight: 1730, economy: 14.8,
      condition: '2列目の乗降支援シート。通常Xi 4WDの15.0km/Lとは異なる。架装と車いす仕様は別。' }),
    row({ catalogId: '10119460', name: 'Xi ウェルジョイン', weight: 1560, economy: 16.0,
      condition: 'ウェルジョイン専用シート構成。Xi通常仕様・サイドリフト仕様と重量が異なる。' }),
    row({ catalogId: '10119461', name: 'Xi ウェルジョイン', drive: '4WD', weight: 1640, economy: 15.0,
      condition: 'ウェルジョイン専用シート構成。Xi通常仕様・サイドリフト仕様と重量が異なる。' }),
    row({ catalogId: '10119480', name: 'Gi プレミアムパッケージ ブラックテーラード', hybrid: true, weight: 1620, economy: 23.8,
      condition: '2019年特別仕様のスモークメッキとブラック内装。2016年Black-Tailoredと異なる。' }),
    row({ catalogId: '10119481', name: 'Gi プレミアムパッケージ ブラックテーラード', weight: 1580, economy: 16.0,
      condition: '2019年特別仕様のスモークメッキとブラック内装。通常Gi FFと重量差がある。' }),
    row({ catalogId: '10119482', name: 'Gi プレミアムパッケージ ブラックテーラード', drive: '4WD', weight: 1670, economy: 14.8,
      condition: '2019年特別仕様のスモークメッキとブラック内装。通常Gi 4WDと重量差がある。' }),
  ],
}
