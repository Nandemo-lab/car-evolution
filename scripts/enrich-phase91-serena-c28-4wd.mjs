import { readFile, writeFile } from 'node:fs/promises'

const page = new URL('../serena-c28-seats-check.html', import.meta.url)
let html = await readFile(page, 'utf8')
const marker = 'data-phase91-serena-xv-4wd'
if (!html.includes(marker)) {
  const section = `<section ${marker}><h2>2024年の4WD XVは座席数と車高も分ける</h2><p>日産の2024年10月・11月諸元表でXVの4WDを固定すると、ガソリンは5BA-NC28・8人・全高1895mm・1790kg・WLTC 11.6km/L、e-4ORCEは6AA-SNC28・7人・1885mm・1920kg・16.2km/Lです。Xの公表重量1780/1900kgやe-4ORCE Xの17.0km/LをXVへ転用しません。</p><p>親族を含め8人で乗る日がある家庭は、7人のe-4ORCE XVを候補から外して荷物を積んだガソリンXVを現車で試します。7人以下でも10mmの公表車高差で機械式駐車場への適合を保証せず、メーカーオプションと設備管理者の重量・高さ条件を確認してください。<a href="/serena-c28-2024-e4orce-x-vs-xv-weight-fuel.html">同年e-4ORCE X/XVの装備条件</a>を別に照合できます。</p><p>出典：<a href="https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20241003/serena_specsheet.pdf#page=3" rel="noopener noreferrer">日産2024年C28主要諸元</a>。</p></section>`
  if (!html.includes('<footer')) throw Error('SERENA seats guide footer missing')
  html = html.replace(/<footer\b/, `${section}\n<footer`)
  await writeFile(page, html)
}
