// Eight missing launch grades of the February 2017 second-generation CX-5.
// Mazda's November 2016 specification table and December launch announcement
// are paired: no 2018 WLTC figures, later i-ACTIVSENSE claims, or optional
// Bose/power-liftgate equipment is backfilled into the 2017 launch.
const source = 'https://newsroom.mazda.com/ja/publicity/release/2016/201612/161215a.pdf#page=1'
const releaseSource = 'https://newsroom.mazda.com/ja/publicity/release/2016/201612/161215a.html'

const make = ({ id, trim, drive, code, engine, economy, price, check }) => ({
  id: `mazda-phase-u-201702-cx5-${id}`,
  grade: `2017年2月 ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・6EC-AT・5人乗り（初期KF系）`,
  code, length: 4545, width: 1840, height: 1690,
  wheelbase: 2700, turningRadius: 5.5, seats: 5, drive,
  powertrain: `${engine}・6EC-AT`,
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  priceAtReleaseYen: price,
  source, releaseSource,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / 6EC-AT / 2017年2月`,
  sourceCondition: `メーカー発表時の税込価格と標準車17インチのJC08認定値。中古車相場・実燃費ではない。${check}`,
})

const gas20 = 'PE-VPS 1.997L SKYACTIV-G 2.0・レギュラーガソリン'
const gas25 = 'PY-VPS 2.488L SKYACTIV-G 2.5・レギュラーガソリン'
const diesel = 'SH-VPTS 2.188L SKYACTIV-D 2.2・軽油'

export const phaseUMazdaCx52017LaunchGrades = {
  'cx-5:0': [
    make({ id: '20s-proactive-ff', trim: '20S PROACTIVE', drive: 'FF', code: 'DBA-KFEP',
      engine: gas20, economy: 16.0, price: 2689200,
      check: '20Sより発売時226,800円高。アクティブ・ドライビング・ディスプレイの設定を確認し、2017年8月以降に全車標準化した先進ライト・車線逸脱警報を初期車へ遡及しない。' }),
    make({ id: '25s-proactive-4wd', trim: '25S PROACTIVE', drive: '4WD', code: 'DBA-KF5P',
      engine: gas25, economy: 14.6, price: 2916000,
      check: '25Sより発売時226,800円高。アクティブ・ドライビング・ディスプレイ設定と装着状態を現車で確認。' }),
    make({ id: '25s-lpackage-ff', trim: '25S L Package', drive: 'FF', code: 'DBA-KF5P',
      engine: gas25, economy: 14.8, price: 2986200,
      check: '25S系で異なるFFのJC08 14.8km/L。レザーシートと標準パワーリフトゲートを現車で確認。' }),
    make({ id: '25s-lpackage-4wd', trim: '25S L Package', drive: '4WD', code: 'DBA-KF5P',
      engine: gas25, economy: 14.6, price: 3213000,
      check: '同グレードFFの14.8km/Lとは区別。レザーシートと標準パワーリフトゲートを現車で確認。' }),
    make({ id: 'xd-proactive-ff', trim: 'XD PROACTIVE', drive: 'FF', code: 'LDA-KF2P',
      engine: diesel, economy: 18.0, price: 3002400,
      check: 'ベースXDより発売時226,800円高。後付けオプションのパワーリフトゲートは標準と扱わない。' }),
    make({ id: 'xd-proactive-4wd', trim: 'XD PROACTIVE', drive: '4WD', code: 'LDA-KF2P',
      engine: diesel, economy: 17.6, price: 3229200,
      check: '17インチ・Bose／パワーリフトゲート非装着の17.6km/L。装着車の17.2km/Lと区別する。' }),
    make({ id: 'xd-lpackage-ff', trim: 'XD L Package', drive: 'FF', code: 'LDA-KF2P',
      engine: diesel, economy: 18.0, price: 3299400,
      check: 'レザーシートと標準パワーリフトゲートを現車で確認。4WDの認定値を転用しない。' }),
    make({ id: 'xd-lpackage-4wd', trim: 'XD L Package', drive: '4WD', code: 'LDA-KF2P',
      engine: diesel, economy: 17.2, price: 3526200,
      check: 'パワーリフトゲート標準のXD L Package専用17.2km/L。ベースXDの17.6km/Lとは区別する。' }),
  ],
}
