import { readFile, writeFile } from 'node:fs/promises'

// Each old page leads to a different decision. These are editorial follow-ups,
// rather than a blanket list of unrelated vehicle links.
const nextDecisions = {
  'alphard-30-vs-40.html': ['elgrand-e53-alphard40-2026-minivan-choice.html', 'アルファード40系の後席を選ぶ前に、2026年エルグランドE53も3列目を使う状態で同じ荷物を積み、最大荷室写真だけで判断しません。'],
  'alphard-40-z-vs-executive-lounge.html': ['elgrand-e53-alphard40-2026-minivan-choice.html', 'ZとExecutive Loungeの違いを確認した後、エルグランドE53の対象グレードと3列目の席位置を固定して後席と荷室を試します。'],
  'rav4-50-vs-60.html': ['rav4-60-crv-rs-2026-suv-choice.html', 'RAV4 60系のHEVと後日追加のPHEVを分けてから、2026年CR-V RSとの後席・荷室を同じ乗員位置で試します。'],
  'harrier-60-vs-80.html': ['harrier80-cx5-km-2026-choice.html', 'ハリアー80系へ候補を絞った後、2026年新型CX-5 KMとの比較では旧型KFを混ぜず、後席・荷室と保証の条件を揃えます。'],
  'cx5-kf-gas-vs-diesel-2020.html': ['harrier80-cx5-km-2026-choice.html', '旧KFのガソリン／ディーゼル選択と、2026年KMの新型購入は別の判断です。ハリアー80系の中古車と比べるなら世代・年式・保証を明記します。'],
  'tanto-la600s-vs-la650s.html': ['move-la850-tanto-la650-sliding-choice.html', 'タントLA650Sに世代を絞った後、ムーヴLA850Sの後席スライドドアと助手席側の開口構造を同じ送迎場面で試します。'],
  'move-la850-wagon-r-smile-sliding.html': ['move-la850-tanto-la650-sliding-choice.html', 'ワゴンRスマイルとの比較に加えタントLA650Sも候補にするなら、助手席側の開口とチャイルドシートの動線を実車で見ます。'],
  'kicks-p15-vs-p16-exterior.html': ['kicks-p16-vezel-rv-2026-choice.html', 'P16を選んだ後は、同じ2026年発売・改良のヴェゼルRVと駆動方式、後席装備、対象グレードを比べます。P15の仕様で新型を判断しません。'],
  'kicks-p16-x-vs-g-grade.html': ['kicks-p16-corolla-cross-2025-choice.html', 'XとGを選び分けた後、カローラクロス2025年改良車のZと比較するなら、駆動方式と見積もりの装備条件を揃えます。'],
  'cx5-kf-corolla-cross-2023-family.html': ['corollacross-2025-cx5-km-2026-choice.html', 'ここで扱うKF・2023年型の候補と異なり、2026年KM・2025年改良のカローラクロスを購入する場合は両車の世代と年式を新たに揃えます。'],
  'cx5-kf-harrier80-exterior.html': ['crv-rs-cx5-km-2026-family-suv.html', 'KFとハリアー80の外観を比べた後、新型KMも候補に残すなら旧KFの画像や装備を流用せず、2026年発売のCR-Vとの後席・荷室を現車で比較します。'],
  'forester-sl-harrier80-family-suv.html': ['crv-rs-forester-sl-long-drive.html', 'フォレスターSLのAWDと後席の使い方を確認したら、長距離で後席スライドを使うCR-V RSとの試乗を、同じ荷物と乗員で行います。'],
  'rav4-50-forester-sl-awd.html': ['forester-sl-cx5-km-2026-suv-choice.html', 'RAV4 50系とのAWD比較に続いて新型CX-5 KMを選ぶ場合は、発売時期・駆動・荷室を2026年仕様で確かめ、旧KFの条件と混ぜません。'],
  'n-box-jf3-vs-jf5.html': ['nbox-jf5-move-la850-2025-choice.html', 'JF5に世代を絞った後は、2025年新型ムーヴLA850Sも送迎時のスライドドア開口と視界を同じ駐車環境で試します。'],
  'move-2014-vs-2025-sliding-door.html': ['nbox-jf5-move-la850-2025-choice.html', 'ムーヴの7代目LA850Sを選ぶ場合、旧LA150Sのヒンジドアではなく、N-BOX JF5とスライドドア・運転席の視界を現車で比較します。'],
  'corolla-cross-2023-vs-2025.html': ['corollacross-2025-cx5-km-2026-choice.html', '2025年改良のZとGR SPORTを区別したら、CX-5 KMとの購入比較で車庫の余白、後席使用時の荷室と見積額を揃えます。'],
  'rav4-50-corollacross-family-garage.html': ['corollacross-2025-cx5-km-2026-choice.html', 'RAV4 50系との車庫比較からCX-5 KMも候補にする場合は、カローラクロス2025年改良車と2026年CX-5の発売年を固定します。'],
  'voxy90-serena-c28-family-compare.html': ['voxy90-stepwgn-rp6-2022-purchase-choice.html', 'セレナC28との比較に加えてステップワゴンRP系も見るなら、3列目、バックドア、グレード別の支払総額を2022年発売時の条件で揃えます。'],
  'stepwgn2022-noah90-tailgate.html': ['voxy90-stepwgn-rp6-2022-purchase-choice.html', 'ノア90系との後方開口の比較に続き、兄弟車ヴォクシー90系で実際に購入する候補のグレードと定員を固定してステップワゴンと照合します。'],
}

for (const [file, [destination, text]] of Object.entries(nextDecisions)) {
  const url = new URL(`../${file}`, import.meta.url)
  const html = await readFile(url, 'utf8')
  const marker = '<section class="cross-segment-next">'
  if (html.includes(marker)) continue
  if (!html.includes('</main>')) throw new Error(`${file}: no main close`)
  const addition = `${marker}<h2>次に候補へ残す車を絞る</h2><p>${text} <a href="/${destination}">次の車種間比較へ進む</a>。</p></section>`
  await writeFile(url, html.replace('</main>', `${addition}</main>`))
  console.log(file)
}
