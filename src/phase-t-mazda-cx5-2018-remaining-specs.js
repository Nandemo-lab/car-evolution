// Mazda's October 2018 specification is the November 2018 CX-5 release.
// Each row is an absent factory engine/drive/gearbox or measured trim
// combination. Option-dependent diesel weights and i-ELOOP fuel values are
// deliberately omitted; the recorded WLTC values are the standard columns.
const source = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_201810.pdf#page=1'
const releaseSource = 'https://newsroom.mazda.com/ja/publicity/release/2018/201810/181011a.html'

const row = ({ id, trim, code, engine, drive, transmission, economy, weight, tire, launchPrice, note }) => ({
  id: `mazda-phase-t-201811-cx5-${id}`,
  grade: `2018年11月 ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${transmission}・5人乗り${tire ? `（${tire}インチ）` : ''}`,
  code, length: 4545, width: 1840, height: 1690,
  wheelbase: 2700, turningRadius: 5.5, seats: 5, drive,
  ...(weight ? { weight } : {}),
  priceAtReleaseYen: launchPrice,
  powertrain: `${engine}・${transmission}`,
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source, releaseSource,
  sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / ${transmission} / 2018年11月`,
  sourceCondition: `2018年10月版マツダ主要諸元の標準車列と発売時税込価格。中古車の現行相場ではない。サンルーフ・i-ELOOP装着時の重量・燃費を転用しない。${note}`,
})

export const phaseTMazdaCx52018RemainingSpecs = {
  'cx-5:0': [
    row({ id: '20s-proactive-ff-at', trim: '20S PROACTIVE', code: '6BA-KFEP',
      engine: 'PE-VPS 1.997L SKYACTIV-G 2.0・レギュラーガソリン', drive: 'FF',
      transmission: '6EC-AT', economy: 14.6, weight: 1550, tire: 17, launchPrice: 2802600,
      note: '20Sの17インチ1520kgと区別し、PROACTIVEの同列1550kgを採用。' }),
    row({ id: '25s-lpackage-ff-at', trim: '25S L Package', code: '6BA-KF5P',
      engine: 'PY-RPS 2.488L SKYACTIV-G 2.5・レギュラーガソリン', drive: 'FF',
      transmission: '6EC-AT', economy: 13.8, launchPrice: 3018600,
      note: '2.5L自然吸気の2WD 13.8km/L列であり、25Tターボの2WD 12.6km/Lとは別。' }),
    row({ id: '25s-4wd-at', trim: '25S', code: '6BA-KF5P',
      engine: 'PY-RPS 2.488L SKYACTIV-G 2.5・レギュラーガソリン', drive: '4WD',
      transmission: '6EC-AT', economy: 13.0, launchPrice: 2797200,
      note: '2.5L自然吸気4WDの13.0km/L列。FFの25S L Packageと混同しない。' }),
    row({ id: 'xd-ff-at', trim: 'XD', code: '3DA-KF2P',
      engine: 'SH-VPTS 2.188L SKYACTIV-D 2.2・軽油', drive: 'FF',
      transmission: '6EC-AT', economy: 17.4, launchPrice: 2883600,
      note: '既登録のXD 2WD 6MT 19.4km/Lと異なるAT列。i-ELOOP装着時17.6km/Lではない。' }),
    row({ id: 'xd-4wd-at', trim: 'XD', code: '3DA-KF2P',
      engine: 'SH-VPTS 2.188L SKYACTIV-D 2.2・軽油', drive: '4WD',
      transmission: '6EC-AT', economy: 16.6, launchPrice: 3110400,
      note: '既登録のXD 4WD 6MT 18.6km/Lと異なるAT列。i-ELOOP装着時16.8km/Lではない。' }),
  ],
}
