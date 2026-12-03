// December 2012 special editions. Four distinct 4WD, seven-seat configurations
// from Nissan individual grade pages. Side/back leather portions are synthetic.
const source = 'https://history.nissan.co.jp/ELGRAND/E52/1008/PDF/elgrand_specification.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/121122-01-j'
const row = ({ gradeId, engine, urban, weight, economy }) => {
  const trim = `${engine}Highway STAR ${urban ? 'Urban CHROME ' : ''}Black Leather`
  const code = engine === 250 ? 'DBA-TNE52' : 'DBA-PNE52'
  return {
    id: `nissan-e52-201212-black-leather-4wd-g${gradeId}`,
    grade: `2012年12月 ${trim}・4WD・7人乗り（メーカーオプション非装着）`,
    code, length: urban ? 4945 : 4915, width: 1850, height: 1815, wheelbase: 3000,
    turningRadius: 5.7, seats: 7, weight, drive: '4WD',
    powertrain: `${engine === 250 ? 'QR25DE 2.488L レギュラー' : 'VQ35DE 3.498L プレミアム'}ガソリン・エクストロニックCVT-M6`,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
    gradeSource: `https://history.nissan.co.jp/ELGRAND/E52/1008/e521008g${gradeId}.html?gradeID=G${gradeId}&model=ELGRAND`,
    sourceTableColumn: `${trim} / 4WD / ${code} / 7 / 個別グレードG${gradeId}`,
    sourceCondition: `2012年12月発売の特別仕様。標準重量・225/55R18・JC08。${engine === 350 ? 'オプション装着で2110kg以上なら9.0km/L。' : '2.5Lの標準重量2000kgに対応する10.2km/L。'}シートバック・側面・アームレスト・ヘッドレストは人工皮革。`,
  }
}

export const phase67NissanElgrandBlackLeather4wdSpecs = {
  'elgrand:2': [
    row({ gradeId: '55', engine: 250, urban: false, weight: 2000, economy: 10.2 }),
    row({ gradeId: '51', engine: 250, urban: true, weight: 2000, economy: 10.2 }),
    row({ gradeId: '53', engine: 350, urban: false, weight: 2080, economy: 9.2 }),
    row({ gradeId: '49', engine: 350, urban: true, weight: 2080, economy: 9.2 }),
  ],
}
