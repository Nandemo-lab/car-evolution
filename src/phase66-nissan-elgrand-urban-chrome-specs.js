// Urban CHROME was introduced on 10 November 2011, after E52's 2010 launch.
// The long-running archive groups these model years in one PDF; releaseSource
// keeps the special-edition start date distinct from the archive URL.
const source = 'https://history.nissan.co.jp/ELGRAND/E52/1008/PDF/elgrand_specification.pdf#page=1'
const releaseSource = 'https://global.nissannews.com/ja-JP/releases/111110-01-j'
const row = ({ gradeId, engine, drive, seats, weight, economy, optionBoundary }) => {
  const trim = `${engine}Highway STAR Urban CHROME`
  const code = `DBA-${engine === 250 ? (drive === 'FF' ? 'TE52' : 'TNE52') : (drive === 'FF' ? 'PE52' : 'PNE52')}`
  return {
    id: `nissan-e52-201111-urban-chrome-g${gradeId}`,
    grade: `2011年11月 ${trim}・${drive === 'FF' ? '2WD' : '4WD'}・${seats}人乗り（メーカーオプション非装着）`,
    code, length: 4945, width: 1850, height: 1815, wheelbase: 3000,
    turningRadius: 5.7, seats, weight, drive,
    powertrain: `${engine === 250 ? 'QR25DE 2.488L レギュラー' : 'VQ35DE 3.498L プレミアム'}ガソリン・エクストロニックCVT-M6`,
    fuelEconomy: { cycle: 'JC08', kmPerL: economy }, source, releaseSource,
    gradeSource: `https://history.nissan.co.jp/ELGRAND/E52/1008/e521008g${gradeId}.html?gradeID=G${gradeId}&model=ELGRAND`,
    sourceTableColumn: `${trim} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / ${seats} / 個別グレードG${gradeId}`,
    sourceCondition: `2011年11月設定後のメーカーオプション非装着・225/55R18。${optionBoundary}`,
  }
}

export const phase66NissanElgrandUrbanChromeSpecs = {
  'elgrand:2': [
    row({ gradeId: '38', engine: 250, drive: 'FF', seats: 8, weight: 1920, economy: 10.8, optionBoundary: '掲載値はJC08。' }),
    row({ gradeId: '39', engine: 250, drive: '4WD', seats: 7, weight: 1980, economy: 10.4, optionBoundary: 'オプションで2000kg以上はJC08 10.2km/L。' }),
    row({ gradeId: '33', engine: 350, drive: 'FF', seats: 7, weight: 2000, economy: 9.4, optionBoundary: 'プレミアムガソリン指定。' }),
    row({ gradeId: '35', engine: 350, drive: '4WD', seats: 7, weight: 2060, economy: 9.2, optionBoundary: 'オプションで2110kg以上はJC08 9.0km/L。プレミアムガソリン指定。' }),
    row({ gradeId: '36', engine: 350, drive: '4WD', seats: 8, weight: 2060, economy: 9.2, optionBoundary: 'オプションで2110kg以上はJC08 9.0km/L。プレミアムガソリン指定。' }),
  ],
}
