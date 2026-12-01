import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
export const phase12GradeLinks = {
  'insight-ze2-ze4-hybrid-body-choice.html': ['insight-ze2-2011-exclusive-vs-g-ima', '2011年に追加されたエクスクルーシブはZE2内でも1.5L＋IMAです。ZE4の2モーターとは別で、通常ZE2 Gの1.3Lとも燃費と外装が違います。中古候補の正式タイプとJC08の測定条件を揃え、電池・CVT保証と支払総額を比べます。'],
  'crv-rw-2018-gas-seven-vs-hybrid-five.html': ['crv-rw-2018-ex-vs-masterpiece-tailgate', '2018年発売のガソリンCR-Vを7人仕様にする前に、EXとEX・Masterpieceではハンズフリーゲートとパノラミックサンルーフの標準条件が違う点も確認します。5人FF同士の発売時価格差を7人4WDの差額へ流用せず、席数・駆動・グレードを先に固定してください。'],
  'crv-rw-2018-ex-vs-masterpiece-tailgate.html': ['crv-rw-2020-black-vs-masterpiece-rear-heater', '2020年改良ではBLACK EDITIONの黒い外装を追加し、Masterpieceの後席ヒーターは5人乗り2列仕様に標準化されました。2018年のMasterpieceの装備表や価格をそのまま2020年候補へ転用せず、後席ヒーターの対象と正式タイプ、年次を照合します。'],
  'legacy-bp-2003-vs-br-2009-wagon.html': ['legacy-br-2009-25i-vs-25gt-transmission', 'BPから2009年BRツーリングワゴンへ乗り換える場合、BRの2.5iはリニアトロニックCVT、2.5GTはターボの5AT/6MTという変速機の違いも購入費と整備予定に影響します。BR全車をCVTと扱わず、同じボディ・年式の正式グレードと販売個体の整備を確認してください。'],
  'forester-sj-2012-vs-2015-face.html': ['forester-sj-2013-xbreak-vs-20il-waterproof', 'SJ前期を中古で探すなら、2013年12月のX-BREAKは2.0i-L EyeSightをベースに撥水シートとカーゴ床、専用ホイール・ルーフレールを加えた特別仕様です。外観だけで車台番号や撥水装備を断定せず、濡れた荷物を積む使い方と中古個体の床・シート状態を確かめてください。'],
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [file, [slug, note]] of Object.entries(phase12GradeLinks)) {
    const path = resolve(root, file)
    const html = await readFile(path, 'utf8')
    if (html.includes(`/${slug}.html`)) continue
    if (!html.includes('<footer class="guide-footer">')) throw Error(`Guide footer missing: ${file}`)
    const section = `<section data-phase12-grade-link="${slug}"><h2>購入条件を一段絞る</h2><p>${note} <a href="/${slug}.html">公式発表に沿うグレード別の判断を見る</a></p></section>`
    await writeFile(path, html.replace('<footer class="guide-footer">', section + '<footer class="guide-footer">'))
  }
  console.log(`Linked ${Object.keys(phase12GradeLinks).length} grade decisions`)
}
