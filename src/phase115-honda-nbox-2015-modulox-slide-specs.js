// Honda Access 2015 Modulo X: angle brackets are specifically the optional
// sliding rear seat, not a standard-car weight range. Both are design values
// subject to the individual carry-in inspection; JC08 is unpublished.
const source = 'https://www.honda.co.jp/auto-archive/nbox/modulox2015-10/webcatalog/spec/'
export const phase115HondaNbox2015ModuloSlideSpecs = {
  'n-box:0': [
    ['G', 'natural', 980, 4.5, 'S07A 0.658L ガソリン・CVT'],
    ['ターボパッケージ', 'turbo', 1000, 4.7, 'S07A 0.658L ガソリンターボ・CVT'],
  ].map(([trim, engine, weight, radius, powertrain]) => ({
    id: `honda-201502-nbox-modulox-${engine}-ff-slide-phase115`,
    grade: `2015年2月 N-BOX Modulo X ${trim}・FF・CVT・4人（スライドリアシート装着、持ち込み検査対象の設計参考値）`,
    code: 'DBA-JF1', length: 3395, width: 1475, height: 1765,
    wheelbase: 2520, turningRadius: radius, seats: 4, weight, drive: 'FF', powertrain,
    source, sourceColumn: `Modulo X ${trim} / FF / DBA-JF1 / 4 / sliding rear seat bracket weight ${weight}kg`,
    sourceCondition: '2015年2月発表・2015年10月終売時。〈〉内のスライドリアシート装着車重量のみ。Honda Access完成車のメーカー設計参考値、持ち込み検査は実測値を適用。公式表にJC08燃費値なし',
  })),
}
