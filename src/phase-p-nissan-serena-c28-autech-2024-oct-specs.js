// October 2024 added two AUTECH configurations absent from September's
// three-column catalog: 17-inch SPORTS SPEC and e-4ORCE.
const source = 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20241003/serena_autech_specsheet.pdf#page=2'
const releaseSource = 'https://www.autech.co.jp/release/20241003_01.html'

export const phasePNissanSerenaC28Autech2024OctSpecs = {
  'serena:5': [
    {
      id: 'nissan-phase-p-202410-serena-c28-autech-sports-ff',
      grade: '2024年10月 e-POWER AUTECH SPORTS SPEC・2WD・7人乗り（17インチ標準）',
      code: '6AA-GFC28', length: 4810, width: 1725, height: 1865,
      wheelbase: 2870, turningRadius: 5.8, seats: 7, weight: 1820, drive: 'FF',
      powertrain: 'HR14DDe 1.433L 発電用ガソリン＋EM57駆動モーター・e-POWER',
      source, releaseSource,
      sourceTableColumn: 'e-POWER AUTECH SPORTS SPEC / 2WD / 6AA-GFC28 / 7 / 2024-10 17-inch',
      sourceCondition: 'AUTECH SPORTS SPEC専用215/55ZR17の設計値。2024年9月AUTECH標準205/65R16と回転半径・重量を混同しない。持込み登録の車両重量は実測値を確認。',
    },
    {
      id: 'nissan-phase-p-202410-serena-c28-autech-e4orce',
      grade: '2024年10月 e-4ORCE AUTECH・4WD・7人乗り（電動4輪制御）',
      code: '6AA-SFNC28', length: 4810, width: 1725, height: 1885,
      wheelbase: 2870, turningRadius: 5.7, seats: 7, weight: 1930, drive: '4WD',
      powertrain: 'HR14DDe 1.433L 発電用ガソリン＋EM57前輪・MM48後輪モーター・e-POWER e-4ORCE',
      source, releaseSource,
      sourceTableColumn: 'e-4ORCE AUTECH / 4WD / 6AA-SFNC28 / 7 / 2024-10',
      sourceCondition: 'AUTECH e-4ORCE専用列の設計値。ガソリン4WDの5BA-FNC28とは型式・駆動方式・重量が異なる。持込み登録の重量は実測値を確認。',
    },
  ],
}
