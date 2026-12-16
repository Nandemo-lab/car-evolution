// BA1 AUTECH 2020 launch and 2022 update have separately dated official
// columns. 2022's turbo columns do not exist on the 2020 launch sheet.
const launchSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20200225/roox_autech_specsheet.pdf#page=2'
const updateSource = 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20220915/roox_autech_specsheet.pdf#page=4'

const launch = (drive, weight) => ({
  id: `nissan-phase-p-202002-roox-autech-${drive.toLowerCase()}`,
  grade: `2020年2月 AUTECH・${drive === 'FF' ? '2WD' : '4WD'}・4人乗り（発売時/非ターボ）`,
  code: drive === 'FF' ? '5AA-B44A' : '5AA-B47A',
  length: 3395, width: 1475, height: drive === 'FF' ? 1780 : 1800,
  wheelbase: 2495, turningRadius: 4.5, seats: 4, weight, drive,
  powertrain: 'BR06 0.659L ガソリン＋SM21マイルドハイブリッド・CVT',
  source: launchSource,
  sourceTableColumn: `AUTECH / ${drive === 'FF' ? '2WD' : '4WD'} / ${drive === 'FF' ? '5AA-B44A' : '5AA-B47A'} / 4 / launch`,
  sourceCondition: '2020年2月25日付AUTECH表の通常仕様。〈 〉内の4WD値を独立列として照合。社内測定寸法・持込み届出の重量設計値につき実車登録値を確認。個別WLTC記載なし。',
})

const updated = (drive, turbo, weight, wltc) => {
  const code = `${turbo ? '4AA' : '5AA'}-${drive === 'FF' ? (turbo ? 'B45A' : 'B44A') : (turbo ? 'B48A' : 'B47A')}`
  const name = turbo ? 'AUTECH インタークーラーターボ' : 'AUTECH'
  return {
    id: `nissan-phase-p-202209-roox-autech-${turbo ? 'turbo' : 'na'}-${drive.toLowerCase()}`,
    grade: `2022年9月 ${name}・${drive === 'FF' ? '2WD' : '4WD'}・4人乗り（改良後）`,
    code, length: 3395, width: 1475, height: drive === 'FF' ? 1780 : 1800,
    wheelbase: 2495, turningRadius: 4.5, seats: 4, weight, drive,
    powertrain: `BR06 0.659L ガソリン${turbo ? '・インタークーラーターボ' : ''}＋SM21マイルドハイブリッド・CVT`,
    fuelEconomy: { cycle: 'WLTC', kmPerL: wltc },
    source: updateSource,
    sourceTableColumn: `${name} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 4 / 2022-09`,
    sourceCondition: '2022年9月15日付AUTECH専用諸元4列のメーカーオプション非装着値。WLTC総合燃費を採用し、別行のJC08値を混ぜない。持込み届出の重量は実測値を確認。',
  }
}

export const phasePNissanRooxAutech2020to2022Specs = {
  'roox:0': [
    launch('FF', 960), launch('4WD', 1020),
    updated('FF', false, 960, 20.9),
    updated('FF', true, 970, 19.2),
    updated('4WD', false, 1020, 19.0),
    updated('4WD', true, 1030, 17.5),
  ],
}
