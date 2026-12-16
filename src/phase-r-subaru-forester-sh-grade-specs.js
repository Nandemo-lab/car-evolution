// Individual manufacturer U-Car pages identify the grade, transmission,
// drivetrain, type, engine and measurements. Catalog photos are shared across
// trims and do not certify exterior appearance or fitted optional equipment.
// The legacy fuel label combines 10-mode and 10・15-mode, so the displayed
// consumption is deliberately omitted rather than assigning a guessed cycle.
const source = id => `https://ucar.subaru.jp/php/catalog/grade.php?cat_id=${id}`
const sourceCondition = 'SUBARU公式U-Car個別グレード。燃費欄は10モード／10・15モードの複合表示でサイクル未確定のため未掲載。装備は個体ごとに確認。'

const grade = (id, date, name, code, weight, engine, gearbox, height = 1675) => ({
  id: `subaru-phase-r-forester-sh-${id}`,
  grade: `${date} ${name}・${engine.startsWith('FB') ? '2.0L自然吸気' : engine.startsWith('EJ25') ? '2.5Lターボ' : name === '2.0X' ? '2.0L自然吸気' : '2.0Lターボ'}・${gearbox}・4WD・5人乗り`,
  code, length: 4560, width: 1780, height, wheelbase: 2615,
  turningRadius: 5.3, seats: 5, weight, drive: '4WD',
  powertrain: `${engine} ${engine === 'FB20' ? '1.995L ガソリン' : engine === 'EJ25' ? '2.457L ガソリンICターボ' : name === '2.0X' ? '1.994L ガソリン' : '1.994L ガソリンICターボ'}・${gearbox}`,
  source: source(id), sourceCondition,
})

export const phaseRSubaruForesterShGradeSpecs = {
  'forester:2': [
    grade(10045169, '2007年12月', '2.0XT', 'CBA-SH5', 1460, 'EJ20', '5MT'),
    grade(10049807, '2008年8月', '2.0XT ブラックレザーリミテッド', 'CBA-SH5', 1510, 'EJ20', '4AT'),
    grade(10062700, '2010年4月', '2.0XT', 'DBA-SH5', 1470, 'EJ20', '5MT'),
    grade(10065700, '2010年10月', '2.0X', 'DBA-SHJ', 1450, 'FB20', '4AT'),
    grade(10065702, '2010年10月', '2.0XS', 'DBA-SHJ', 1460, 'FB20', '4AT'),
    grade(10065703, '2010年10月', '2.0XS', 'DBA-SHJ', 1440, 'FB20', '5MT'),
    grade(10065704, '2010年10月', '2.0XS プラチナセレクション', 'DBA-SHJ', 1480, 'FB20', '4AT'),
    grade(10065705, '2010年10月', '2.0XS プレミアムセレクション', 'DBA-SHJ', 1520, 'FB20', '4AT'),
    grade(10065707, '2010年10月', '2.0XT', 'DBA-SH5', 1490, 'EJ20', '5MT'),
    grade(10065720, '2010年12月', 'tS', 'CBA-SH9', 1540, 'EJ25', '5AT', 1660),
  ],
}
