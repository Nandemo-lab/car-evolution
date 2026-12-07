// July 2026 E53 AUTECH and AUTECH LINE have their own physical dimensions;
// these are not the 4995 mm standard X/G/VIP bodies. The listed masses are
// NMC design values; carry-in registration uses the measured vehicle.
const releaseSource = 'https://www.autech.co.jp/release/20260716_01.html'
const powertrain = 'ZR15DDTe 1.498L 発電用ガソリン＋YM52前輪/MM45後輪モーター・e-POWER e-4ORCE'

const row = (name, length, width, weight, source, suffix) => ({
  id: `nissan-phase-p-202607-elgrand-e53-${suffix}`,
  grade: `2026年7月 ${name}・4WD・7人乗り（プロパイロット 2.0非装着、設計諸元）`,
  code: '6AA-NE53', length, width, height: 1975,
  wheelbase: 3000, turningRadius: 5.8, seats: 7, weight, drive: '4WD',
  powertrain, source, releaseSource,
  sourceTableColumn: `${name} / 4WD / 6AA-NE53 / 7 / ${length}x${width} / ${weight}kg`,
  sourceCondition: '2026年7月AUTECH主要諸元の持込み登録設計値。登録車重は実測値を確認。プロパイロット 2.0装着車の全高1970mmとは分け、個別燃費の記載がないため転記しない。',
})

export const phasePNissanElgrandE53Autech2026Specs = {
  'elgrand:3': [
    row('AUTECH e-4ORCE', 5045, 1910, 2440,
      'https://www.autech.co.jp/sv/ai3lfb000000fcm6-att/e53_autech_spec.pdf#page=1', 'autech'),
    row('AUTECH LINE e-4ORCE', 5020, 1895, 2430,
      'https://www.autech.co.jp/sv/sf75900000037yim-att/e53_autechline_spec.pdf#page=1', 'autech-line'),
    row('AUTECH LINE e-4ORCE G-spec', 5020, 1895, 2440,
      'https://www.autech.co.jp/sv/sf75900000037yim-att/e53_autechline_spec.pdf#page=1', 'autech-line-g'),
  ],
}
