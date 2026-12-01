import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const links = [
  ['freed-2024-air-vs-crosstar.html', 'freed-gt-2024-crosstar-slope-vs-lift-up-seat', '2024年CROSSTARの福祉仕様を検討する場合、通常の5人・6人車の荷室と同じ前提にしません。スロープ車は通常時5人／車いす乗車時6人、助手席リフトアップ車は6人乗りで、後方または助手席側の介助空間が必要です。実際の車いすと家族で駐車枠から乗車まで確認してください。'],
  ['freed-2024-air-vs-crosstar.html', 'freed-gte-2024-vs-2025-camera-option-expansion', 'マルチビューカメラなどのメーカーオプションは2025年2月に設定対象が広がりました。2024年発売車と2025年改良車を外観だけで分けず、AIR EX/CROSSTARの定員と注文書の装備欄を合わせて確認します。対象拡大は全個体の標準装備化ではありません。'],
  ['freed-2026-air-ex-five-vs-crosstar.html', 'freed-gt-2026-five-seat-rear-cooler-belt', '2026年改良の5人乗りにはリアクーラー、6・7人乗りには3列目裏の荷物固定ベルトという座席別の追加が発表されています。5人仕様同士のグレード比較から6人以上の送迎へ広げる時は、空調だけでなく必要な座席と荷物固定を現車で試してください。'],
  ['freed-2026-air-ex-black-style-vs-standard.html', 'freed-gt-2026-five-seat-rear-cooler-belt', '同年のBLACK STYLEは9インチHonda CONNECTナビ等の標準化対象から除外されています。座席数によるリアクーラー・ベルトの追加と、特別仕様車の装備差を混ぜず、正式タイプと5人／6人／7人の注文書を別々に比較してください。'],
  ['n-one-jg3-original-vs-rs.html', 'n-one-jg3-rs-cvt-6mt-safety-used', '2020年11月発売時RSはFFターボ・6MTとして発表され、後年のRS CVTを遡って当てません。2025年10月終了モデルのRSにはCVTと6MTがあり、CVT限定の渋滞追従ACCと前後の誤発進抑制を年式別の装備表で確認します。中古広告の初度登録、型式、変速機と車台番号を販売店で照合してください。'],
  ['forester-sl-premium-vs-sport-powertrain.html', 'forester-sl-2025-vs-2026-shev-ac-outlet', '2026年改良ではS:HEV搭載グレードのAC100V/1500Wコンセントが標準化されました。Premium S:HEVとSPORTターボの動力比較では、停電対策や車中泊の電源を必要とする人は年次・グレードごとの実車装着を先に確認してください。2025年中古車と2026年新車の支払総額にオプションや保証を別に入れます。', 'S:HEVの外部電源は改良年を固定する'],
  ['forester-sl-2025-premium-vs-xbreak-shev.html', 'forester-sl-2025-vs-2026-shev-ac-outlet', '2025年発売時のPremiumとX-BREAKの比較を2026年改良車にそのまま移しません。2026年5月改良ではS:HEVのAC100V/1500Wコンセントが標準化。車台番号、グレード、実車の差込口で装着を確認し、電源を使う家電の消費電力と安全な利用条件を取扱説明書で読んでください。', '2026年S:HEVの電源装備を別条件にする'],
  ['nbox-jf5-standard-vs-custom.html', 'nbox-jf5-2023-vs-2026-custom-face-lamps', 'N-BOXとCUSTOMの違いを比較する際、2026年7月改良CUSTOMではフロントの横一文字アクセサリーLEDとスクエア形状フォグ、後部の専用ランプ・ボディ同色バンパーに変わりました。2023年発売時の制作画像を改良後CUSTOMとして読まず、年次別公式写真と現車の前後を照合してください。', 'CUSTOMの顔は2026年改良で変わる'],
  ['move-la850-x-vs-rs-grade.html', 'move-la850-2025-l-vs-x-slide-door', 'XとRSのドア比較で重要なのは左右の電動範囲です。2025年発売時はXの左側がパワースライド標準、右側はメーカーオプション。一方Lはスライド形状でもXと同じ電動仕様とは限りません。買い物や送迎で使う駐車向きを決め、左右それぞれを現車で作動確認してください。', 'Lを含めると後席ドアの電動条件が変わる'],
  ['delica-mini-2025-limited-vs-premium-mirror.html', 'delica-mini-ba-2025-delimaru-google-3d-need', '2025年のPremium Limited Editionは旧B3系のミラー変更による特別仕様です。同年10月発売の新型BA系DELIMARU Packageは12.3インチGoogle搭載画面、3Dマルチアラウンド、前後ドラレコ等を標準化した別のグレード構成。中古価格と新車希望価格、通信費、必要な装備だけの見積もりを分けてください。', '旧型Limitedと新型DELIMARUの装備を分ける'],
  ['forester-sl-2025-xbreak-vs-sport-ex.html', 'forester-sl-2026-touring-vs-sport-turbo', '2025年発売時はX-BREAKのS:HEVとSPORT EXのターボが基本の分岐でした。2026年改良ではターボにTouring/Touring EXが加わり、後席ヒーターや運転席メモリー、無塗装ブラックガードという別条件を選べます。ターボ同士を比較する前にモデル年を固定し、S:HEVの給電やWLTCをTouringへ移しません。', '2026年ターボTouring追加後の選び方'],
  ['nbox-jf5-standard-vs-custom.html', 'nbox-joy-2026-black-style-vs-2024-joy', '2024年発売のJOYは標準N-BOXとCUSTOMに続く別の外装系統です。2026年7月改良ではJOYにラウンド型フォグを標準化し、BLACK STYLEの黒い外装加飾とブラックチェック柄内装を追加。2023年CUSTOMの写真や同年のグレード比較をJOYの特別仕様に当てず、同じ動力・駆動で希望価格と装備を分けてください。', 'JOYと2026年BLACK STYLEは別外装系統'],
  ['move-la850-x-vs-rs-grade.html', 'move-la850-2025-vs-2026-smart-assist-bicycle', '2025年のX/RS比較から2026年改良車を探す場合、同じスマートアシストという名称でも横断自転車と交差点対象の検知追加、対歩行者の最高速度条件変更を分けます。2026年の7インチTFTメーターも確認点ですが、外観や初度登録だけでは改良済みと断定せず、正式なモデル年・装備表と車台番号を照合します。', '2026年改良で変わる検知対象を確認'],
  ['delica-d5-2019-urban-gear-vs-standard.html', 'delica-d5-2019-vs-2026-sawc-snow-safety', '2019年のURBAN GEARと標準型は外観系統の比較ですが、2026年1月改良車を同じ価格帯で探すならS-AWCとECO/NORMAL/GRAVEL/SNOWの4モード、自転車検知や後退誤発進抑制の追加を年式別に確認します。2019年車のフロント加飾やディーゼルの8速A/Tだけで同等の走行制御と考えません。', '2019年の意匠比較と2026年の走行制御を分ける'],
  ['delica-d5-2023-chamonix-vs-p.html', 'delica-d5-2019-vs-2026-sawc-snow-safety', '2023年のCHAMONIXに使われた撥水スエード調の内装は、2026年改良車でも素材説明に出ますが、同じ特別仕様車の継続や全グレード標準を意味しません。2026年P/Gの正式装備表を確認し、内装の状態、S-AWCと後退誤発進抑制の有無、保証を年式ごとに分けて見積もってください。', 'CHAMONIXの内装名を2026年の正式グレードと混同しない'],
  ['delica-d5-2019-p-vs-g-power-equipment.html', 'delica-d5-2019-vs-2026-sawc-snow-safety', 'PとGの装備を探す時、2019年発売時のディーゼル8速A/Tや前進時誤発進抑制の追加時期を2026年車と同じにしません。2026年改良のP・GはS-AWCと4つの路面モード、後退時の誤発進抑制や自転車検知が追加された世代内の別年次です。同じ7/8人・4WDで車両本体価格と実際の支払総額を比較してください。', 'PとGは年式を固定して安全装備も比較'],
  ['delica-d5-2024-p-8-urban-gear-7-seat.html', 'delica-d5-2019-vs-2026-sawc-snow-safety', '2024年Pの8人乗りとURBAN GEARの7人乗りを比べたあと、2026年改良車を候補に加えるなら現行P/Gも7人・8人で公表されています。2019年外観系統のURBAN GEARが2026年も同一グレードであるとは扱わず、座席とS-AWC、後退時支援をそれぞれ同一年次の販売資料で確かめます。', '座席と改良年を別々に固定する'],
  ['delica-mini-2023-rear-seat-cargo-balance.html', 'delica-mini-ba-2025-2wd-4wd-five-modes', '2023年B3系の後席スライドと荷室を測った結果を、2025年新型BA系の車内へそのまま適用しません。新型発表ではAピラー位置を見直し室内長が従来比115mm増とされますが、荷物の実寸と座席位置によって使える床面は異なります。2WDと4WDの5モードの名称を荷室容量の証拠にもせず、同じ荷物を実車へ積んで確認します。', '2025年新型の荷室は荷物を積んで再確認'],
  ['nbox-jf5-standard-vs-custom.html', 'nbox-jf5-2023-vs-2026-slope-seat-height', '2026年スロープ車は全タイプで運転席ハイトアジャスターを標準化し、CUSTOMスロープはバックドアランプもLED化しました。標準N-BOXとCUSTOMの外観だけでは車いすの固定状態や改良年を判別できません。福祉仕様を検討する家族は後方のスロープ展開余地、実際の車いすと運転姿勢を別に確認してください。', 'スロープ車の運転席・後部灯は2026年に変更'],
  ['forester-sk-2018-vs-sl-2025-eyesight-generation.html', 'forester-sl-2026-touring-vs-touring-ex-eyesight-x', '2018年SKのアイサイト・ツーリングアシストと2025年SLのアイサイトXを世代で分けたあと、2026年追加のTouringを選ぶならEXかどうかでさらに区別します。同じ1.8LターボでもTouring EXは12.3インチメーターとアイサイトX、非EXは4.2インチ表示という公式グレード表です。安全装備の名称や外観だけで搭載を決めず、車台番号と実車表示を確認してください。', '2026年TouringはEXの装備表まで分ける'],
  ['delica-mini-2023-g-vs-t-turbo.html', 'delica-mini-ba-ek-space-2025-five-vs-three-modes', '2023年デリカミニのG/TはNAとターボを比較する旧B3系の問いです。2025年10月発売の新型BA系とeKスペースは同時発売でも、前面灯火とドライブモードの数が異なり、デリカミニ5モード、eKスペース3モード。2023年G/Tの中古価格に新型の路面モードやGoogle搭載画面を無条件で算入せず、年式・車名・動力を同時に固定します。', '旧G/Tを新型兄弟車と同じ装備で比べない'],
  ['tanto-la650-standard-vs-custom.html', 'tanto-la650-2026-daily-tool-vs-funcross-accessories', '2019年型の標準タントXとカスタムRSを外観で比較する際、2026年のX/Xターボ「デイリーツール」は標準系の特別仕様として別に扱います。黒いミラー・ハンドル・ホイールは特別仕様車の加飾ですが、サイドデカールを組む「デイリーツールスタイル」は販売店用品プラン。見積書で本体と用品の欄を分け、旧カスタムの制作画像を新仕様の証拠にしません。', '2026年標準系の黒加飾と用品を分ける'],
  ['tanto-2022-funcross-vs-custom.html', 'tanto-la650-2022-vs-2026-smart-assist-crossroad', '2022年のファンクロスとカスタムは外装・撥水素材の選択ですが、2026年改良車では横断自転車と交差点対象の検知が追加されています。ACC/LKCもファンクロスターボは標準、ファンクロスはメーカーオプションという脚注があるため、カスタムの顔や車種名だけで装備の有無を判断しません。年次・ターボ・オプションを固定して販売車を照合してください。', 'ファンクロスの2026年安全装備はターボで条件が変わる'],
  ['tanto-la650-standard-vs-custom.html', 'tanto-la650-2022-vs-2026-smart-assist-crossroad', '2019年の標準系XとカスタムRSは外観と動力の条件が異なります。2026年改良の横断自転車・交差点検知は2019年型へ遡らず、ACC/LKCはカスタムRSで標準、Xではメーカーオプションの脚注を同年次の装備表で確認します。家族が使う安全支援を決めたら、販売広告の「スマートアシスト」の総称より注文書と現車の表示を優先してください。', '安全支援は型式とオプションを固定する'],
  ['delica-d5-2023-chamonix-vs-p.html', 'delica-d5-2026-chamonix-vs-p-options', '2023年CHAMONIXとPの比較を2026年11月発売の同名特別仕様へ移しません。新CHAMONIXは2026年1月改良Pをベースに黒い専用グリル・ホイール、雪山形状バッジ、フォージドカーボン調室内を設定。Pとの当時の本体差は55,000円ですが、116,600円のコンプリートパッケージは販売店用品です。旧仕様の相場、現行本体差、用品代を別行で比較してください。', 'CHAMONIXの同名でも2023年と2026年は別条件'],
  ['levorg-vn-2023-sti-black-interior-vs-sti-ex.html', 'levorg-vn-2024-vs-2026-si-drive-connect', '2023年STI Sport EXのブラック内装選択を、2026年改良のSI-DRIVE加速応答や遠隔ハザード利用条件と同じ装備価値にまとめません。2026年はSTI Sport EXのフロアコンソールリッドが黒に変わる一方、MySubaru Connectの車両探索は「つながる安全ベーシック」と「リモートサービス＋」の加入が必要。内装色、走行制御、通信費を別の見積行にしてください。', 'STI内装と2026年走行制御・通信契約を分ける'],
  ['levorg-vn-2021-gth-vs-sti-sport-r.html', 'levorg-vn-2024-vs-2026-si-drive-connect', '2021年型のGT-HとSTI Sport Rはエンジン・グレードを先に分ける比較です。2026年6月改良ではSI-DRIVE全モードの加速応答とSモード制御が変わりましたが、旧年式の試乗へその感覚を遡及しません。2024年改良のドライバー異常時対応も年次別に読み、同じ動力とタイヤ条件で中古車の整備・保証と見積額を並べてください。', 'グレード差に2026年制御を混ぜない'],
  ['levorg-vn-2023-vs-layback-limited-ex-parking.html', 'levorg-vn-2024-vs-2026-si-drive-connect', '2023年のレヴォーグとレイバックの駐車場比較を2026年車へ更新する時、両車は6月改良でSI-DRIVE応答と遠隔ハザードを発表しています。レイバックではスマートリヤビューミラー標準化もあるため、後席荷物で後方視界を遮りがちな家庭は車両側の装着と鏡面／映像の見え方を実車で確認。遠隔機能は契約が必要で、無料の駐車補助として足しません。', '2026年の後方視界と通信条件を追加'],
]

for (const [file, slug, fact, heading = '年式と使い方をもう一段確認'] of links) {
  const path = resolve(root, file)
  const html = await readFile(path, 'utf8')
  if (html.includes(`data-phase13-alt-link="${slug}"`)) continue
  if (!html.includes('<footer class="guide-footer">')) throw Error(`Missing guide footer: ${file}`)
  const section = `<section data-phase13-alt-link="${slug}"><h2>${heading}</h2><p>${fact} <a href="/${slug}.html">公式資料で対象仕様を確認する</a></p></section>`
  await writeFile(path, html.replace('<footer class="guide-footer">', section + '<footer class="guide-footer">'))
}
console.log(`Linked ${links.length} exact-condition decisions`)
