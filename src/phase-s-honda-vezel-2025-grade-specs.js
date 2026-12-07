// Honda's archived 2024-2026 VEZEL specification sheet is paired with the
// October 2025 grade/RS releases. Panorama roof and other manufacturer
// options may change values; only unambiguous standard-column values follow.
const source = 'https://www.honda.co.jp/auto-archive/vezel/2026/common/pdf/vezel_spec_list.pdf#page=1'
const modelRelease = 'https://global.honda/jp/news/2025/4251002-vezel.html'
const rsRelease = 'https://global.honda/jp/news/2025/4251023-vezel.html'

const row = ({ id, grade, drive, code, length, height, economy, releaseSource, condition }) => ({
  id: `honda-202510-vezel-${id}-s`,
  grade: `2025年10月 ${grade}・${drive}・5人乗り`,
  code, length, width: 1790, height, wheelbase: 2610,
  seats: 5, drive,
  powertrain: grade === 'G' ? 'L15Z 1.496L ガソリン・CVT' : 'LEC 1.496L＋H5モーター e:HEV・電気式無段変速機',
  fuelEconomy: { cycle: 'WLTC', kmPerL: economy },
  source, releaseSource,
  sourceTableColumn: `${grade} / ${drive === 'FF' ? '2WD' : '4WD'} / ${code} / 5 / 2025年10月改良系列`,
  sourceCondition: `${condition} WLTC値は実燃費ではない。メーカーオプションと現車の装備・車高を確認。`,
})

export const phaseSHondaVezel2025GradeSpecs = {
  'vezel:1': [
    row({ id: 'ehev-x-hunt-ff', grade: 'e:HEV X HuNTパッケージ', drive: 'FF', code: '6AA-RV5', length: 4340, height: 1580, economy: 26.0, releaseSource: modelRelease,
      condition: '2024年追加のHuNT専用ルーフレール・撥水撥油ファブリック。2025年10月にHonda CONNECTディスプレー等をセットでメーカーオプション追加。標準装備と混同しない。' }),
    row({ id: 'ehev-x-hunt-4wd', grade: 'e:HEV X HuNTパッケージ', drive: '4WD', code: '6AA-RV6', length: 4340, height: 1580, economy: 21.5, releaseSource: modelRelease,
      condition: '2024年追加のHuNT専用ルーフレール・撥水撥油ファブリック。2025年10月にHonda CONNECTディスプレー等をセットでメーカーオプション追加。標準装備と混同しない。' }),
    row({ id: 'ehev-z-play-ff', grade: 'e:HEV Z PLaYパッケージ', drive: 'FF', code: '6AA-RV5', length: 4340, height: 1590, economy: 25.3, releaseSource: modelRelease,
      condition: '2024年以降のZ PLaYパッケージ。旧PLaY単独グレードと区別。パノラマルーフ装着車のWLTCは25.2km/Lになるため現車を確認。' }),
    row({ id: 'ehev-z-play-4wd', grade: 'e:HEV Z PLaYパッケージ', drive: '4WD', code: '6AA-RV6', length: 4340, height: 1590, economy: 21.3, releaseSource: modelRelease,
      condition: '2024年以降のZ PLaYパッケージで旧PLaYにはなかった4WD。パノラマルーフ装着車のWLTCは21.2km/Lになるため現車を確認。' }),
    row({ id: 'ehev-rs-ff', grade: 'e:HEV RS', drive: 'FF', code: '6AA-RV5', length: 4385, height: 1545, economy: 25.4, releaseSource: rsRelease,
      condition: '2025年10月24日追加のRS専用ローダウンサスペンション。全高1545mmでも立体駐車場のすべてに入れる保証ではない。' }),
    row({ id: 'ehev-rs-4wd', grade: 'e:HEV RS', drive: '4WD', code: '6AA-RV6', length: 4385, height: 1545, economy: 21.4, releaseSource: rsRelease,
      condition: '2025年10月24日追加のRS専用ローダウンサスペンション。先代RSにはなかった4WD。全高1545mmでも立体駐車場のすべてに入れる保証ではない。' }),
    row({ id: 'g-gas-4wd', grade: 'G', drive: '4WD', code: '5BA-RV4', length: 4340, height: 1580, economy: 15.0, releaseSource: modelRelease,
      condition: '2025年10月Gは4WDのみ設定。Honda CONNECTディスプレー等はメーカーオプションで、装着車の総額は車両ごとに確認。' }),
  ],
}
