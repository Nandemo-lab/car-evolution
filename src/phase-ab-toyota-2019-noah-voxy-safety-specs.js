// Toyota's 2019 January update added daytime pedestrian detection to PCS.
// These twenty individual U-Car grade sheets are the ones missing from the
// existing 2019 Noah/Voxy registry. Xi-equivalent X grades have optional ICS;
// special Si W×B II / ZS Kirameki II grades have standard ICS.
const releaseSource = 'https://global.toyota/jp/newsroom/toyota/25996186.html'
const upgradeSource = 'https://global.toyota/jp/newsroom/corporate/33670203.html'

const row = ({ model, catalogId, trim, seats = 7, drive = 'FF', hybrid = false, weight, economy, kind }) => {
  const awd = drive === '4WD'
  const aero = kind === 'special' || trim === 'Si' || trim === 'ZS'
  const x = trim.startsWith('X')
  const family = kind === 'side-lift' ? 'サイドリフトアップチルトシートの2列目乗降支援。車いす仕様車と同一視しない。'
    : kind === 'weljoin' ? 'ウェルジョインの専用座席構成。通常Xやサイドリフトと車両重量が異なる。'
      : kind === 'special' ? `${model === 'noah' ? 'Si W×B II' : 'ZS 煌II'}専用装備。2017年の初代特別仕様車と年式・安全装備を分ける。`
        : 'FFと4WD、7人乗りと8人乗りの構成を別に確認。'
  return {
    id: `toyota-201901-${model}-${catalogId}-ab`,
    grade: `2019年1月 ${hybrid ? 'ハイブリッド' : ''}${trim}・${drive}・${seats}人乗り`,
    code: hybrid ? `DAA-ZWR80${aero ? 'W' : 'G'}` : `DBA-ZRR8${awd ? '5' : '0'}${aero ? 'W' : 'G'}`,
    length: aero ? 4710 : 4695, width: aero ? 1735 : 1695,
    height: awd ? (aero ? 1870 : 1865) : 1825,
    wheelbase: 2850, seats, weight, drive,
    powertrain: hybrid ? '2ZR-FXE 1.797L＋THS II・電気式無段変速機' : '3ZR-FAE 1.986L ガソリン・Super CVT-i',
    fuelEconomy: { cycle: 'JC08', kmPerL: economy },
    source: `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201901/${catalogId}/`,
    releaseSource, upgradeSource,
    sourceCondition: `2019年1月改良の昼間歩行者検知対応PCS。インテリジェントクリアランスソナーは${x ? 'X系ではオプション設定' : '本グレードでは標準設定'}。${family} 過去年式の安全機能アップグレード有無も車台番号・実車で照合。JC08は実燃費・WLTCではない。修復歴と整備記録を確認。`,
  }
}

export const phaseABToyota2019NoahVoxySafetySpecs = {
  'voxy:2': [
    row({ model: 'voxy', catalogId: '10119387', trim: 'V', weight: 1570, economy: 16.0 }),
    row({ model: 'voxy', catalogId: '10119393', trim: 'X', seats: 8, weight: 1570, economy: 16.0 }),
    row({ model: 'voxy', catalogId: '10119395', trim: 'X サイドリフトアップチルトシート装着車', weight: 1650, economy: 16.0, kind: 'side-lift' }),
    row({ model: 'voxy', catalogId: '10119396', trim: 'X サイドリフトアップチルトシート装着車', drive: '4WD', weight: 1730, economy: 14.8, kind: 'side-lift' }),
    row({ model: 'voxy', catalogId: '10119397', trim: 'X ウェルジョイン', weight: 1560, economy: 16.0, kind: 'weljoin' }),
    row({ model: 'voxy', catalogId: '10119398', trim: 'X ウェルジョイン', drive: '4WD', weight: 1640, economy: 15.0, kind: 'weljoin' }),
    row({ model: 'voxy', catalogId: '10119400', trim: 'ZS 煌II', hybrid: true, weight: 1630, economy: 23.8, kind: 'special' }),
    row({ model: 'voxy', catalogId: '10119402', trim: 'ZS 煌II', drive: '4WD', weight: 1690, economy: 14.8, kind: 'special' }),
    row({ model: 'voxy', catalogId: '10119403', trim: 'ZS 煌II', seats: 8, weight: 1610, economy: 16.0, kind: 'special' }),
    row({ model: 'voxy', catalogId: '10119405', trim: 'ZS 煌II', seats: 8, drive: '4WD', weight: 1690, economy: 14.8, kind: 'special' }),
  ],
  'noah:2': [
    row({ model: 'noah', catalogId: '10119404', trim: 'Si', hybrid: true, weight: 1620, economy: 23.8 }),
    row({ model: 'noah', catalogId: '10119416', trim: 'X', weight: 1570, economy: 16.0 }),
    row({ model: 'noah', catalogId: '10119418', trim: 'X', seats: 8, weight: 1570, economy: 16.0 }),
    row({ model: 'noah', catalogId: '10119420', trim: 'X サイドリフトアップチルトシート装着車', weight: 1650, economy: 16.0, kind: 'side-lift' }),
    row({ model: 'noah', catalogId: '10119421', trim: 'X サイドリフトアップチルトシート装着車', drive: '4WD', weight: 1730, economy: 14.8, kind: 'side-lift' }),
    row({ model: 'noah', catalogId: '10119422', trim: 'X ウェルジョイン', weight: 1560, economy: 16.0, kind: 'weljoin' }),
    row({ model: 'noah', catalogId: '10119440', trim: 'Si W×B II', hybrid: true, weight: 1630, economy: 23.8, kind: 'special' }),
    row({ model: 'noah', catalogId: '10119442', trim: 'Si W×B II', drive: '4WD', weight: 1690, economy: 14.8, kind: 'special' }),
    row({ model: 'noah', catalogId: '10119443', trim: 'Si W×B II', seats: 8, weight: 1610, economy: 16.0, kind: 'special' }),
    row({ model: 'noah', catalogId: '10119444', trim: 'Si W×B II', seats: 8, drive: '4WD', weight: 1690, economy: 14.8, kind: 'special' }),
  ],
}
