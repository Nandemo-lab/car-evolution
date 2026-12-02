// Manufacturer catalog rows are keyed to an exact grade and standard measured
// configuration.  The PHV fuel values are hybrid-only JC08, not PHV combined
// efficiency or electric range.  Option-dependent bracketed values are excluded.
const toyotaCatalog = (model, month, id) => `https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model}/${month}/${id}/`
const alphard = (id, grade, length, height, weight) => ({
  id: `toyota-phase45-alphard-201501-${id}`,
  grade: `2015年1月 ハイブリッド${grade}・E-Four・7人乗り・電気式CVT`,
  code: 'DAA-AYH30W', length, width: 1850, height, wheelbase: 3000,
  turningRadius: 5.6, seats: 7, weight, drive: '4WD',
  powertrain: '2AR-FXE 2.493L ハイブリッド・E-Four・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: 18.4 },
  source: toyotaCatalog('ALPHARD_HYBRID', '201501', id),
})

const prius = (id, month, grade, code, length, weight, radius, economy) => ({
  id: `toyota-phase45-prius-${month}-${id}`,
  grade: `${month.slice(0, 4)}年${+month.slice(4)}月 ${grade}・FF・5人乗り・電気式CVT`,
  code, length, width: code.endsWith('NHW20') ? 1725 : 1745, height: 1490,
  wheelbase: 2700, turningRadius: radius, seats: 5, weight, drive: 'FF',
  powertrain: `${code.endsWith('NHW20') ? '1NZ-FXE 1.496L' : '2ZR-FXE 1.797L'} ハイブリッド・電気式CVT`,
  fuelEconomy: { cycle: '10・15', kmPerL: economy },
  source: toyotaCatalog('PRIUS', month, id),
})

const phv2015Source = 'https://toyota.jp/pages/contents/priusphv/001_p_004/pdf/spec/priusphv_spec_201501.pdf#page=1'
const phv2015 = (grade, variant, weight, economy) => ({
  id: `toyota-phase45-phv-201501-${variant}`,
  grade: `2015年1月 プリウスPHV ${grade}・FF・5人乗り・電気式CVT（同月版の標準仕様）`,
  code: 'DLA-ZVW35', length: 4480, width: 1745, height: 1490,
  wheelbase: 2700, turningRadius: 5.2, seats: 5, weight, drive: 'FF',
  powertrain: '2ZR-FXE 1.797L プラグインハイブリッド・電気式CVT',
  fuelEconomy: { cycle: 'JC08', kmPerL: economy },
  source: phv2015Source,
  sourceTableColumn: `${grade} / 2WD / DLA-ZVW35 / 5 / ${weight}kg / ハイブリッド燃料消費率 JC08 ${economy.toFixed(1)}`,
  sourceCondition: 'ハイブリッド燃料消費率を採用。充電電力使用時走行距離やPHV複合燃費を含めない。メーカーオプション時の重量と括弧内燃費を除く。',
})

export const phase45ToyotaHybridHeritageSpecs = {
  'alphard:2': [
    alphard('10095356', ' エグゼクティブラウンジ', 4915, 1950, 2220),
    alphard('10095357', 'G Fパッケージ', 4915, 1895, 2180),
    alphard('10095361', 'X', 4915, 1895, 2110),
    alphard('10095370', 'SR Cパッケージ', 4935, 1895, 2180),
    alphard('10095377', 'SR サイドリフトアップシート装着車', 4935, 1895, 2200),
  ],
  'prius:1': [
    prius('10050285', '200809', 'Gツーリングセレクション', 'DAA-NHW20', 4445, 1300, 5.1, 30.0),
  ],
  'prius:2': [
    prius('10055341', '200905', 'Gツーリングセレクション・レザーパッケージ', 'DAA-ZVW30', 4460, 1390, 5.2, 35.5),
    {
      id: 'toyota-phase45-prius-201504-g-touring-leather',
      grade: '2015年4月 Gツーリングセレクション・レザーパッケージ・FF・5人乗り（同月版の標準仕様）',
      code: 'DAA-ZVW30', length: 4480, width: 1745, height: 1490,
      wheelbase: 2700, turningRadius: 5.5, seats: 5, weight: 1400, drive: 'FF',
      powertrain: '2ZR-FXE 1.797L ハイブリッド・電気式CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 30.4 },
      source: 'https://toyota.jp/pages/contents/prius/003_p_007/pdf/spec/prius_spec_201504.pdf#page=1',
      sourceTableColumn: 'Gツーリングセレクション・レザーパッケージ / 2WD / DAA-ZVW30 / 5 / 1400kg / JC08 30.4',
      sourceCondition: '諸元表第1列の標準重量。オーディオレス等のメーカーオプション時の増減を除く。',
    },
    phv2015('G レザーパッケージ', 'g-leather', 1440, 30.8),
    phv2015('G', 'g', 1420, 31.6),
    phv2015('L', 'l', 1400, 31.6),
  ],
  'prius:3': [
    {
      id: 'toyota-phase45-prius-phv-201702-a-premium',
      grade: '2017年2月 プリウスPHV A プレミアム・FF・4人乗り・電気式CVT（標準15インチ）',
      code: 'DLA-ZVW52', length: 4645, width: 1760, height: 1470,
      wheelbase: 2700, turningRadius: 5.1, seats: 4, weight: 1530, drive: 'FF',
      powertrain: '2ZR-FXE 1.797L プラグインハイブリッド・電気式CVT',
      fuelEconomy: { cycle: 'JC08', kmPerL: 37.2 },
      source: 'https://toyota.jp/pages/contents/priusphv/002_p_001/pdf/spec/priusphv_spec_201702.pdf#page=1',
      sourceTableColumn: 'プリウスPHV A プレミアム / 2WD / DLA-ZVW52 / 4 / 1530kg / ハイブリッド燃料消費率 JC08 37.2',
      sourceCondition: '標準タイヤの値。角括弧内のメーカーオプション17インチ装着値（1550kg、JC08 30.8km/L）を除く。',
    },
  ],
}
