import './comparison-page.css'
import './click-glow.js'
import voxy from './cars/voxy.js'
import noah from './cars/noah.js'
import serena from './cars/serena.js'
import stepwgn from './cars/stepwgn.js'
import esquire from './cars/esquire.js'
import alphard from './cars/alphard.js'
import vellfire from './cars/vellfire.js'
import freed from './cars/freed.js'
import sienta from './cars/sienta.js'
import nBox from './cars/n-box.js'
import spacia from './cars/spacia.js'
import { trackEvent } from './analytics.js'
import { vehicleDecisionHtml } from './affiliate.js'
import { commerceJourneyClickDetails, referralClickDetails } from './referral-events.js'

const pages = {
  'noah-serena-stepwgn': {
    eyebrow: 'SIDE BY SIDE',
    title: 'NOAH・SERENA・STEP WGNの違い',
    intro: '家族で使うMクラスミニバンの3台を、同じ視点で並べました。フロントマスクから、それぞれが目指すキャラクターを見比べます。',
    guideNote: '画像の角度をそろえた外観比較です。下の諸元はNOAH 2022年HYBRID Z・7人、SERENA 2023年e-POWER ハイウェイスターV・8人、STEP WGN 2022年e:HEV SPADA・7人で、年式・定員・動力が同一ではありません。費用や装備は候補車の仕様をそろえて判断してください。',
    cars: [noah, serena, stepwgn],
    images: {
      NOAH: { standard: '/images/comparisons/noah-serena-stepwgn-noah-v1.png' },
      SERENA: { standard: '/images/comparisons/noah-serena-stepwgn-serena-v1.png' },
      STEPWGN: { standard: '/images/comparisons/noah-serena-stepwgn-stepwgn-v1.png' },
    },
    reading: [
      { heading: '同じクラスでも、まず顔つきの考え方が違う', text: 'NOAH、SERENA、STEP WGNの代表表は年式も座席も異なります。外観画像の印象から候補を絞ったら、NOAHは2022年HYBRID Z・7人、SERENAは2023年e-POWER ハイウェイスターV・8人、STEP WGNは2022年e:HEV SPADA・7人という比較条件を見てください。ライトやグリルの違いは装備・費用の優劣ではありません。' },
      { heading: 'NOAHは、端正で安定感のある表情', text: 'NOAHは横方向に整えた線と落ち着いた面構成で、端正で安定感のある印象をつくっています。強い主張よりも、家族で長く付き合いやすい穏やかな表情を選びたい人に向く方向です。' },
      { heading: 'SERENAは、存在感を前に出す表情', text: 'SERENAはグリルの横線とフロントの立体感によって、正面から見たときの存在感を強めています。ミニバンらしい堂々とした印象を求める人は、フロント全体の厚みと明暗のつき方に注目すると選びやすくなります。' },
      { heading: 'STEP WGNは、道具としての素直さを感じる表情', text: 'STEP WGNは、四角く整った輪郭とシンプルなフロントマスクで、すっきりとした印象をつくっています。装飾を重ねるより、見通しのよさや日常になじむ雰囲気を大切にしたい人に合う方向です。' },
    ],
    notes: {
      NOAH: '端正で安定感のある、水平基調の表情。',
      SERENA: '横線と立体感で、堂々とした存在感をつくる表情。',
      STEPWGN: '四角く整った輪郭を活かした、すっきりした表情。',
    },
    related: [
      { href: '/compare-voxy-noah.html', label: 'VOXYとNOAHの違い', description: '兄弟車のフロントマスクを、同じ条件で見る。' },
      { href: '/cars/voxy.html', label: 'VOXYの歴代・見分け方', description: '世代ごとの違いと型式を本体ページで確認する。' },
    ],
  },
  'voxy-noah': {
    eyebrow: 'SIDE BY SIDE',
    title: 'VOXY・NOAHの違い',
    intro: '共通する実用性の中で、2台のフロントマスクは異なる印象を目指しています。並べて見ると、その選び分けが見えてきます。',
    cars: [voxy, noah],
    images: {
      VOXY: { standard: '/images/cars/voxy/compare-standard-v1.png' },
      NOAH: { standard: '/images/cars/noah/compare-standard-v1.png' },
    },
    reading: [
      { heading: '共通の基本構成に、異なる顔つきを与えた2台', text: 'VOXYとNOAHは近い基本構成を共有する兄弟車です。そのため、まず注目したいのはフロントマスクのつくり方です。ライト、グリル、バンパーの線を同じ角度で見比べると、似ている部分と、見せたい印象を分ける部分が読み取りやすくなります。' },
      { heading: 'VOXYは、シャープさと動きのある表情', text: 'VOXYは、ライトの輪郭と前に出るフロントマスクによって、低く、引き締まった印象をつくっています。ミニバンとしての実用性を保ちながらも、停車中に少し動きを感じさせる表情を求める人に向く方向です。' },
      { heading: 'NOAHは、端正で安定感のある表情', text: 'NOAHは、横方向にまとまった線と落ち着いた面構成で、端正で安定感のある表情をつくっています。家族で使う場面を思い浮かべながら、強い主張よりも整った印象を選びたい人には、その違いが判断の手がかりになります。' },
    ],
    notes: {
      VOXY: 'シャープでダイナミック。前に出る表情。',
      NOAH: '端正で安定感のある、水平基調の表情。',
    },
    related: [
      { href: '/compare-noah-serena-stepwgn.html', label: 'NOAH・SERENA・STEP WGNの違い', description: 'Mクラスミニバン3台の個性を並べて見る。', image: null },
      { href: '/cars/voxy.html', label: 'VOXYの歴代・見分け方', description: '世代ごとの違いと型式を本体ページで確認する。', image: null },
    ],
  },
  'freed-sienta': {
    eyebrow: 'SIDE BY SIDE',
    title: 'FREED・SIENTAの違い',
    intro: '家族で使うコンパクトミニバンの2台を、同じ視点で並べました。取り回しのよさを保ちながら、顔つきの考え方がどう違うかを見比べます。',
    guideNote: '画像の視点をそろえた外観比較です。下の諸元はFREED 2024年AIR EX e:HEV・6人とSIENTA 2022年HYBRID Z・7人。年式・座席構成が違うため、室内や費用の差を車名全体の差とみなさず、購入候補のグレードで確認してください。',
    cars: [freed, sienta],
    images: {
      FREED: { standard: '/images/cars/freed/compare-standard-v2.png' },
      SIENTA: { standard: '/images/cars/sienta/compare-standard-v3.png' },
    },
    reading: [
      { heading: '近いサイズ感でも、表情のつくり方は異なる', text: 'FREEDとSIENTAは日常で扱いやすいサイズですが、2列・3列の構成を選べる車種です。並べて見ると、ライトの置き方、グリルの存在感、バンパーの面の使い方に、それぞれの個性が表れています。' },
      { heading: 'FREEDは、見通しのよさを感じる端正な表情', text: 'FREEDは、水平に整えたライトとすっきりした面構成で、道具としての素直さを感じる表情です。家族の移動を気負わず支える雰囲気を重視したい人に向く方向です。' },
      { heading: 'SIENTAは、やわらかな造形で親しみをつくる', text: 'SIENTAは、丸みのある輪郭と灯火類の個性的な配置で、親しみやすさを強く打ち出します。ミニバンらしい実用性に、少し遊び心のあるデザインを求める人に合う方向です。' },
    ],
    notes: {
      FREED: '水平基調で、端正かつ見通しのよい表情。',
      SIENTA: '丸みのある輪郭で、親しみをつくる表情。',
    },
    related: [
      { href: '/compare-n-box-spacia.html', label: 'N-BOXとSPACIAの違い', description: '軽スーパーハイトワゴン2台の表情を比べる。' },
      { href: '/cars/freed.html', label: 'FREEDの歴代モデル', description: '世代ごとのデザインの変化を見る。' },
    ],
  },
  'n-box-spacia': {
    eyebrow: 'SIDE BY SIDE',
    title: 'N-BOX・SPACIAの違い',
    intro: '軽スーパーハイトワゴンを代表する2台を、同じ視点で並べました。背の高いボディに、どんな表情とキャラクターを与えているかを見比べます。',
    guideNote: '画像の視点をそろえた外観比較です。下の諸元は2023年N-BOX標準NA・FFとSPACIA HYBRID X・2WD。ガソリンとマイルドハイブリッド、運転支援の装着条件は異なります。外観画像から装備や燃料費を判断しないでください。',
    cars: [nBox, spacia],
    images: {
      'N-BOX': { standard: '/images/cars/n-box/compare-standard-v3.png' },
      SPACIA: { standard: '/images/cars/spacia/compare-standard-v1.png' },
    },
    reading: [
      { heading: '使いやすさの方向は近く、表情の方向は違う', text: 'N-BOXとSPACIAは、どちらも背の高い室内空間を特徴とする軽自動車です。フロントマスクを並べると、ライト、グリル、ボンネットの面のつながりに、異なる個性が見えてきます。' },
      { heading: 'N-BOXは、直線を抑えた落ち着きのある顔つき', text: 'N-BOXは、丸みを残した面と整った灯火類で、毎日に馴染む穏やかな表情をつくっています。過度な主張より、安心感や見慣れた印象を大切にしたい人に合う方向です。' },
      { heading: 'SPACIAは、軽やかさと視覚的な楽しさを打ち出す', text: 'SPACIAは、細かな造形の変化と明るい表情で、軽やかさをつくっています。実用性に加え、見た目の楽しさや個性を求める人に向く方向です。' },
    ],
    notes: {
      'N-BOX': '穏やかで、毎日に馴染む整った表情。',
      SPACIA: '軽やかさと親しみを打ち出す表情。',
    },
    related: [
      { href: '/compare-freed-sienta.html', label: 'FREEDとSIENTAの違い', description: 'コンパクトミニバン2台の表情を比べる。' },
      { href: '/cars/n-box.html', label: 'N-BOXの歴代モデル', description: '世代ごとのデザインの変化を見る。' },
      { href: '/spacia-mk53s-vs-mk94s.html', label: 'SPACIA 2代目・3代目の違い', description: 'MK53SとMK94Sの世代差を画像と型式で確認する。' },
    ],
  },
  'voxy-noah-esquire': {
    eyebrow: 'SIDE BY SIDE',
    title: 'VOXY・NOAH・ESQUIREを見比べる',
    intro: '現行VOXY・NOAHと、80系時代の上級兄弟車ESQUIREを並べ、フロントマスクの考え方の違いを見比べます。',
    guideNote: '現行90系VOXY・NOAHと生産終了した80系ESQUIREを比較します。ESQUIREの制作画像は2017年改良後の前面の特徴のみ部分照合済みで、下の2014年Gi諸元を示す写真ではありません。年式と装備は公式資料・現車で確認してください。',
    timeline: [
      { title: '2014年〜2021年', text: 'ESQUIREは80系VOXY・NOAHと同時代の上級兄弟車。' },
      { title: '2022年〜現在', text: 'VOXY・NOAHは90系へフルモデルチェンジ。' },
      { title: 'このページの見方', text: '3台を同年式・装備の優劣として比べず、フロントマスクの個性として読む。' },
    ],
    cars: [voxy, noah, esquire],
    images: {
      VOXY: { standard: '/images/cars/voxy/compare-standard-v1.png' },
      NOAH: { standard: '/images/cars/noah/compare-standard-v1.png' },
      ESQUIRE: { standard: '/images/cars/esquire/compare-standard-v1.png' },
    },
    reading: [
      { heading: '共通の土台から、異なる表情へ', text: 'ESQUIREは80系VOXY・NOAHをベースにした上級兄弟車で、販売は2021年に終了しました。一方、ここで並べるVOXY・NOAHは2022年登場の90系です。世代はそろっていませんが、兄弟車それぞれのフロントマスクが目指した存在感を読み比べられます。グリルの形、ライトのつながり方、クロームの量に注目してください。' },
      { heading: 'VOXYは、動きのある表情を選びたい人へ', text: 'VOXYは、シャープなライトと前に出るフロントマスクが特徴です。ミニバンらしい実用性を保ちながらも、停車中に少し低く、速く見える表情をつくっています。歴代モデルを見るときは、ライトの輪郭とグリルの主張の変化を追うと、VOXYらしい方向性がわかります。' },
      { heading: 'NOAHとESQUIREは、寸法と世代も異なる', text: '掲載する90系NOAH S-Z（2022年、2WD）は全幅1,730mm・全高1,895mm、80系ESQUIRE Gi（2014年、2WD）は全幅1,695mm・全高1,825mm。長さは双方4,695mmですが、幅35mm、高さ70mmの差があります。外観画像だけで駐車適合を判断せず、駐車場の幅・高さとドア開閉余裕を候補の車検証・実測値で確かめます。' },
    ],
    notes: {
      VOXY: 'シャープでダイナミック。フロント全体に強い張りを感じる表情。',
      NOAH: '横方向の落ち着きが中心。端正で安定感のある表情。',
      ESQUIRE: 'クロームの存在感が際立つ、より洗練された表情。',
    },
    related: [
      { href: '/cars/voxy.html', label: 'VOXYの歴代モデル', description: '80系から90系へのデザインの変化を見る。' },
      { href: '/cars/esquire.html', label: 'ESQUIREのモデル情報', description: '80系時代の上級兄弟車として確認する。' },
    ],
  },
  'alphard-vellfire': {
    eyebrow: 'SIDE BY SIDE',
    title: 'Alphard・Vellfireの違い',
    intro: '同じ世代の2台を並べると、フロントマスクが目指す個性の差が見えてきます。',
    guideNote: '掲載画像は実車写真ではありません。2023年トヨタ公式写真と車種・前面の共通特徴だけ部分照合しています。灯火、ホイール、グレードや駆動方式の細部は公式写真と候補車で確認してください。',
    cars: [alphard, vellfire],
    images: {
      ALPHARD: { standard: '/images/cars/alphard/compare-standard-v3.png', detail: '/images/cars/alphard/compare-front-detail-v4.png' },
      VELLFIRE: { standard: '/images/cars/vellfire/compare-standard-v3.png', detail: '/images/cars/vellfire/compare-front-detail-v4.png' },
    },
    focus: [
      { name: 'Alphard', label: '整った面と大きなグリルの構成', image: '/images/cars/alphard/compare-front-detail-v4.png' },
      { name: 'Vellfire', label: '鋭いライトと重層的なグリルの構成', image: '/images/cars/vellfire/compare-front-detail-v4.png' },
    ],
    reading: [
      { heading: '共通の土台に、異なるキャラクターを与えた2台', text: 'AlphardとVellfireは、基本となるボディの存在感を共有しながら、フロントマスクで受ける印象を明確に分けています。CarVistaでは、同じ角度・同じ条件のビジュアルにそろえることで、サイズ感ではなく、ライト、グリル、バンパーの構成による違いを見やすくしています。' },
      { heading: 'Alphardは威厳、Vellfireは前に出る個性', text: 'Alphardは大きな面と整った線によって、落ち着きと威厳を感じさせる方向です。一方のVellfireは、より大胆な造形と鋭い要素で、強い個性を前に出します。どちらが上という比較ではなく、乗る人が求める見られ方に合わせて選ぶ2台だと考えると、その違いがつかみやすくなります。' },
    ],
    notes: {
      Alphard: '存在感と威厳を軸にした、落ち着きのあるフロントマスク。',
      Vellfire: 'より大胆でアグレッシブ。個性を前に出したフロントマスク。',
    },
  },
}

const slug = document.documentElement.dataset.comparison
const page = pages[slug]
if (!page) throw new Error(`Unknown comparison page: ${slug}`)

const decisionGuides = {
  'freed-sienta': {
    answer: 'どちらも扱いやすい3列コンパクトミニバン。FREEDは直線的で見切りをつかみやすい道具感、SIENTAは丸みのある親しみやすさと2列・3列の選択肢が判断軸です。',
    points: [
      ['シート構成', '2024年FREEDのAIR EXはFFなら6人／7人、CROSSTARはFFの5人／6人を設定。2022年SIENTAのZは5人／7人を設定します。代表表のFREED 6人とSIENTA 7人を同じ座席構成とみなさず、普段の乗車人数と3列目を畳む頻度を先に決めます。'],
      ['パワートレイン', 'FREEDはガソリン／e:HEV、SIENTAはガソリン／ハイブリッド。名称は違っても、どちらも電動車を選べます。'],
      ['駐車と乗降', '代表仕様の全幅は双方1,695mmですが、FREEDは全長が50mm、全高が60mm大きい比較です。管理規約の車高制限と後方の余裕を実測し、2列目にチャイルドシートを載せたまま3列目へ乗れるか現車で試してください。'],
    ],
    choices: [['FREEDが向く人', '四角い見切り、6人乗りの独立2列目、すっきりした内外装を重視する人。'], ['SIENTAが向く人', '5人乗りも含めて選びたい人、丸みのあるデザインと低い乗降口を重視する人。']],
    comparisonBasis: '諸元は2024年FREED AIR EX e:HEV・FF・6人乗り（6AA-GT5）と、2022年SIENTA HYBRID Z・2WD・7人乗り（6AA-MXPL10G）の代表仕様。掲載画像は外観比較用で、画像からグレードを断定しません。',
    representativeSpecs: [['FREED', '2024 AIR EX e:HEV／6AA-GT5／FF', '4,310×1,695×1,755mm', '6人／3列・2列目キャプテン', '1.5L e:HEV'], ['SIENTA', '2022 HYBRID Z／6AA-MXPL10G／2WD', '4,260×1,695×1,695mm', '7人／3列・2列目ベンチ', '1.5Lハイブリッド']],
    usedChecks: [['座席を実車で動かす', '6人乗りFREEDの2列目通路と、7人乗りSIENTAの2列目ベンチ／3列目格納を実車で確認。5人乗りSIENTAは別構成です。'], ['車両情報で仕様を確定', '2024年FREED AIR EX e:HEV・FF・6人乗り（GT5）と2022年SIENTA HYBRID Z・2WD・7人乗り（MXPL10G）が代表表の対象です。年式、正式グレード、型式、駆動、車検証の乗車定員を見積書と照合し、後年改良車の装備を発売時仕様に転用しません。'], ['荷物の積み方で選び直す', '3列を常用するならベビーカーを積むときの荷室奥行き、2列で使うなら3列目の格納操作と固定位置を実車で試します。5人乗り仕様を選ぶ場合は、代表表の3列車とは荷室条件が異なるため別見積にします。']],
    sources: [['Honda FREED 2024年発売資料', 'https://global.honda/jp/news/2024/4240627-freed.html'], ['トヨタ SIENTA 2022年発売資料', 'https://global.toyota/jp/newsroom/toyota/37542166.html']],
  },
  'n-box-spacia': {
    answer: '軽規格の外寸は近くても、後席の工夫が違います。N-BOXは自然で落ち着いた操作感、SPACIAは後席のマルチユースフラップなど装備のアイデアで選び分けると明快です。',
    points: [
      ['後席の使い方', '2023年SPACIA HYBRID Xのマルチユースフラップは、脚の支え・荷物の落下防止など角度を変えて使います。2023年N-BOXは左右独立スライド後席とフラットな前方視界が軸。後席に大人が座る時間と荷物を置く頻度で候補を試してください。'],
      ['動力と装備', '代表表はN-BOXのNAガソリンFFとSPACIA HYBRID Xのマイルドハイブリッド2WD。パワートレインは同条件ではありません。ターボやCustomの燃費・外装を混ぜず、年式・グレード別のWLTC同士で燃料費を見積もります。'],
      ['安全・運転支援', '2023年N-BOXのHonda SENSINGは全タイプ標準。SPACIA HYBRID Xの全車速追従ACCなどはセーフティプラスパッケージ装着条件があります。同じ装備名に見えても、候補車の装備表・スイッチ・作動条件を個別に照合します。'],
    ],
    choices: [['N-BOXが向く人', '穏やかな視界と素直な操作、生活になじむ標準車の表情を重視する人。'], ['SPACIAが向く人', '後席のサポート機能や遊び心のある道具感を重視する人。']],
    comparisonBasis: '諸元は現行標準車のNA・FFで統一し、N-BOX（6BA-JF5）とSPACIA HYBRID X（5AA-MK94S）を比較。Customやターボの外装・装備は混ぜません。',
    representativeSpecs: [['N-BOX', '2023 標準NA／6BA-JF5／FF', '3,395×1,475×1,790mm', '4人／左右独立スライド後席', '658ccガソリン'], ['SPACIA', '2023 HYBRID X／5AA-MK94S／2WD', '3,395×1,475×1,785mm', '4人／マルチユースフラップ', '657ccマイルドハイブリッド']],
    usedChecks: [['標準車とCustomを分ける', '大型グリルやエアロはCustom固有です。写真の顔だけでなく、車名・グレード欄を確認します。'], ['後席装備を現車確認', 'フラップを使いたい場合は2023年SPACIA HYBRID Xなど対象グレードと実車での固定・操作を確認します。乗降口にチャイルドシートや荷物が干渉しないか、左右のスライドドアの装備・作動とともに試します。'], ['見積の費用をそろえる', '電動スライドドアや運転支援の装備差は価格差とは別欄で記録。下取り、納車整備、保証が異なる中古候補なら支払総額に含まれる費用を二件の見積書で確認し、装備なしを安さだけで有利と判定しません。']],
    sources: [['Honda N-BOX 2023年発売資料', 'https://global.honda/jp/news/2023/4231005-n-box.html'], ['Honda N-BOX主要諸元', 'https://www.honda.co.jp/Nbox/common/pdf/nbox_spec_list.pdf'], ['スズキ SPACIA 2023年発売資料', 'https://www.suzuki.co.jp/release/a/2023/1109/index.html'], ['スズキ SPACIA主要諸元', 'https://www.suzuki.co.jp/car/spacia/detail/pdf/detail.pdf']],
  },
  'noah-serena-stepwgn': {
    answer: '3台とも家族向けMクラスですが、選び方は顔だけではありません。NOAHは総合バランス、SERENAは運転支援とe-POWER、STEP WGNは水平視界と落ち着いた室内を軸に比べると違いが見えます。',
    points: [
      ['電動化', 'NOAHはハイブリッド、SERENAはe-POWER、STEP WGNはe:HEVを設定。仕組みと運転感覚が異なります。'],
      ['座席', 'この表はNOAHとSTEP WGNが7人・2列目キャプテン、SERENAが8人・2列目ベンチです。チャイルドシートの配置、3列目への通路、3列目使用時の荷室を候補車で試し、7／8人差を車種全体の固定差にしません。'],
      ['駐車の制限', '代表仕様では全長4,695／4,765／4,830mm、全幅1,730／1,715／1,750mm、全高1,895／1,870／1,840mmの順です。NOAHは3台で最も短い一方で最も高く、STEP WGNは長く幅も広い条件。駐車枠の入口・後方・高さを候補の型式別諸元で確認します。'],
    ],
    choices: [['NOAHが向く人', '家族用途のバランスと、ハイブリッドを含む選択肢の広さを重視。'], ['SERENAが向く人', 'e-POWERの走りや運転支援を優先。'], ['STEP WGNが向く人', '四角い見切りと水平基調の落ち着いた空間を優先。']],
    comparisonBasis: '電動2WDを軸に、NOAH 2022年HYBRID Z（ZWR90W）、SERENA 2023年e-POWER ハイウェイスターV（GFC28）、STEP WGN 2022年e:HEV SPADA（RP8）の発売時期別代表仕様を比較。標準／エアロ系が混在するため、外観と装備の差を車種全体へ一般化しません。',
    representativeSpecs: [['NOAH', '2022 HYBRID Z／6AA-ZWR90W／2WD', '4,695×1,730×1,895mm', '7人／2列目キャプテン', '1.8Lハイブリッド'], ['SERENA', '2023 e-POWER ハイウェイスターV／6AA-GFC28／2WD', '4,765×1,715×1,870mm', '8人／2列目ベンチ', '1.4L e-POWER'], ['STEP WGN', '2022 e:HEV SPADA／6AA-RP8／FF', '4,830×1,750×1,840mm', '7人／2列目キャプテン', '2.0L e:HEV']],
    usedChecks: [['2列目と全高を現車確認', '7人／8人、キャプテン／ベンチはグレードで変わります。駐車場の高さとチャイルドシート装着時の動線も確認します。'], ['電動方式を混同しない', 'NOAHはトヨタのシリーズパラレル、SERENAのe-POWERはエンジンを発電に使い駆動はモーター、STEP WGNのe:HEVは走行条件でエンジン駆動も使います。名称やJC08／WLTCの異なる値を混ぜず、同じ測定モードの年式別諸元で燃料費を比較します。'], ['発売月と運転支援', 'C28 SERENAは2022年11月発表ですが、e-POWER発売は2023年4月20日です。プロパイロット2.0はLUXIONの設定で、この表のハイウェイスターVへ同じ装備を一般化しません。中古個体の発売時期、グレード、オプションを確認します。']],
    sources: [['トヨタ NOAH／VOXY 2022年発売資料', 'https://global.toyota/jp/newsroom/toyota/36614622.html'], ['日産 SERENA 2022年発表資料', 'https://global.nissannews.com/ja-JP/releases/221128-01-j'], ['日産 SERENA e-POWER 2023年発売資料', 'https://global.nissannews.com/ja-JP/releases/230413-01-j'], ['日産 e-POWERの駆動方式', 'https://www.nissan-global.com/JP/INNOVATION/TECHNOLOGY/ARCHIVE/E_POWER_CONTROL/'], ['Honda e:HEVの駆動方式', 'https://global.honda/jp/tech/two_motor_hybrid_system_honda_eHEV/'], ['Honda STEP WGN主要諸元', 'https://www.honda.co.jp/factbook/auto/STEPWGN/220526/P34.pdf']],
  },
  'voxy-noah': {
    answer: '現行VOXYとNOAHは基本メカニズムや室内の骨格を共有する兄弟車です。大きな選び分けは、VOXYの精悍さとNOAHの堂々とした表情、そして選べるグレード構成です。',
    points: [
      ['基本性能', 'プラットフォーム、パワートレイン、主要な室内寸法は共通。顔つきだけで性能差があるように捉えないことが大切です。'],
      ['外観', 'VOXYは細い上部ランプと大きな下部開口、NOAHは横方向へ広がる大きなグリルが目印です。'],
      ['グレード', 'VOXYはエアロ系を中心に展開。NOAHは標準系とエアロ系があり、選択幅が異なります。'],
    ],
    choices: [['VOXYが向く人', '精悍で低く見える顔つきと、エアロ系の統一感を優先。'], ['NOAHが向く人', '落ち着いた標準系も含め、外観の選択幅を優先。']],
    comparisonBasis: '2022年発売の90系、ガソリンS-Z・2WD・7人乗りで条件を統一。VOXY／NOAHともMZRA90Wで、主要寸法と2.0Lパワートレインは共通です。掲載画像は顔つきの比較用です。',
    representativeSpecs: [['VOXY', '2022 S-Z／6BA-MZRA90W／2WD', '4,695×1,730×1,895mm', '7人／2列目キャプテン', '2.0Lガソリン'], ['NOAH', '2022 S-Z／6BA-MZRA90W／2WD', '4,695×1,730×1,895mm', '7人／2列目キャプテン', '2.0Lガソリン']],
    usedChecks: [['顔以外は装備表で確認', '兄弟車でもオプションや内装色、装着装備は個体ごとに異なります。写真だけで安全装備の有無を判断しません。'], ['型式と座席数を照合', 'MZRA90W／95W、ZWR90W／95Wでエンジン・駆動が分かれます。車検証と7人／8人の座席構成を確認します。']],
    sources: [['トヨタ NOAH／VOXY 2022年発売資料', 'https://global.toyota/jp/newsroom/toyota/36614622.html']],
  },
  'alphard-vellfire': {
    answer: '40系の2台は車体の基本を共有しつつ、ALPHARDは品格、VELLFIREは運転する喜びとアグレッシブさを明確に分けています。単純な上下ではなく、外観とパワートレインの好みで選ぶ兄弟車です。',
    points: [
      ['キャラクター', 'ALPHARDは正統的な高級感、VELLFIREは力強い個性を公式に打ち出しています。'],
      ['エンジン', '代表的なガソリン車はALPHARDが2.5L、VELLFIREが2.4Lターボ。ハイブリッド系も設定されます。'],
      ['室内と車体', '基本パッケージは共通。外観の違いだけで室内の広さが大きく変わる車種関係ではありません。'],
    ],
    choices: [['ALPHARDが向く人', '落ち着いた品格と、同乗者中心の高級感を優先。'], ['VELLFIREが向く人', '力強い外観と、ターボを含む走りの個性を優先。']],
    comparisonBasis: '2023年発売の40系・7人乗り・2WDを基準に、ALPHARD Z 2.5Lガソリン（AGH40W）とVELLFIRE Z Premier 2.4Lターボ（TAHA40W）を比較。エンジン条件が異なるため、走りの差はこの代表仕様間の差です。',
    representativeSpecs: [['ALPHARD', '2023 Z／3BA-AGH40W／2WD', '4,995×1,850×1,935mm', '7人／2列目キャプテン', '2.5Lガソリン'], ['VELLFIRE', '2023 Z Premier／5BA-TAHA40W／2WD', '4,995×1,850×1,945mm', '7人／2列目キャプテン', '2.4Lターボ']],
    usedChecks: [['パワートレインを先に確認', 'VELLFIREのターボとALPHARDの2.5Lガソリンを同一条件とみなさず、型式・燃料種別・駆動方式を車検証で照合します。'], ['装備差を車名差にしない', 'Executive Lounge／Z系、ハイブリッド、オプションで装備は変わります。購入候補の装備表と現車を確認します。']],
    sources: [['トヨタ ALPHARD／VELLFIRE 2023年発売資料', 'https://global.toyota/jp/newsroom/toyota/39287263.html']],
  },
  'voxy-noah-esquire': {
    answer: 'ESQUIREは80系時代の上級兄弟車で、現行90系VOXY／NOAHとは世代が異なります。新車の兄弟比較ではなく、現行2台と中古ESQUIREをどう選ぶかを見るページです。',
    points: [
      ['世代', 'ESQUIREは2014年登場・2021年終了の80系。VOXY／NOAHの掲載車は2022年登場の90系です。'],
      ['選び方', '現行の安全・運転支援やパッケージを優先するなら90系、80系の上質な内外装を中古で選ぶならESQUIREが候補です。'],
      ['見分け方', 'ESQUIREは盾を思わせる縦長メッキグリル。90系VOXY／NOAHとはライトと開口部の構成が明確に違います。'],
    ],
    choices: [['VOXYが向く人', '現行装備と精悍なエアロ系デザインを優先。'], ['NOAHが向く人', '現行装備と、標準系を含む選択幅を優先。'], ['ESQUIREが向く人', '中古車前提で80系の上質な内外装を重視。']],
    comparisonBasis: '現行90系VOXY／NOAHと、生産終了した80系ESQUIREを同世代比較にはしません。諸元は90系ガソリンS-Z・2WD・7人乗りと2014年ESQUIRE Gi・2WD・7人乗り。ESQUIREの制作画像は2017年改良後の顔の概観で、2014年Giの外観・装備を証明しません。',
    representativeSpecs: [['VOXY', '2022 S-Z／6BA-MZRA90W／2WD', '4,695×1,730×1,895mm', '7人／2列目キャプテン', '2.0Lガソリン'], ['NOAH', '2022 S-Z／6BA-MZRA90W／2WD', '4,695×1,730×1,895mm', '7人／2列目キャプテン', '2.0Lガソリン'], ['ESQUIRE', '2014 Gi／DBA-ZRR80G／2WD', '4,695×1,695×1,825mm', '7人／2列目キャプテン', '2.0Lガソリン']],
    usedChecks: [['新車と中古車の条件を分ける', 'ESQUIREは2021年に生産終了。新車時価格と今の中古支払総額を直接比較せず、初度登録、走行距離、修復歴、保証と諸費用を揃えます。'], ['80系の型式と座席を確認', 'ZRR80G／85Gはガソリン、ZWR80Gはハイブリッド。2014年Giの2.0L・2WD・7人仕様を表に使用しています。7人・8人や駆動方式を同じ車両として比較しません。'], ['2017年改良後の顔を分ける', '掲載ESQUIRE画像の幅広グリルは2017年改良後の参考イメージ。2014年発売時の狭いグリルと大きい灯体を公式写真で見比べ、交換部品がないか現車の前後を確認します。'], ['駐車枠と安全装備を個体で確かめる', '代表値ではESQUIREより90系NOAH／VOXYが全幅35mm・全高70mm大きくなります。駐車幅・高さのほか、運転支援の作動条件とグレード別設定をそれぞれの年式資料で確認します。']],
    sources: [['トヨタ NOAH／VOXY 2022年発売資料', 'https://global.toyota/jp/newsroom/toyota/36614622.html'], ['トヨタ ESQUIRE 2014年発売資料', 'https://global.toyota/jp/newsroom/toyota/21796684.html'], ['トヨタ ESQUIRE 2017年改良資料・写真', 'https://global.toyota/jp/newsroom/toyota/21823080.html']],
  },
}

Object.assign(page, decisionGuides[slug] || {})

const cards = page.cars.flatMap((car) => {
  const generations = page.cars.length === 1 ? car.generations : [car.generations.at(-1)]
  return generations.map((generation) => {
    const image = page.images?.[car.vehicleName]?.standard || generation.image
    return `
    <a class="comparison-card" href="/cars/${car.vehicleName.toLowerCase().replaceAll(' ', '-')}.html">
      ${image ? `<img src="${image}" alt="${car.vehicleName} ${generation.title}" decoding="async" />` : '<span class="comparison-next-image-hold">公式画像で照合</span>'}
      <span class="comparison-card-copy">
        <span class="comparison-card-name">${car.vehicleName}</span>
        <span class="comparison-card-meta">${generation.title} · ${generation.period}</span>
        ${page.notes?.[car.vehicleName] ? `<span class="comparison-card-note">${page.notes[car.vehicleName]}</span>` : ''}
      </span>
    </a>`
  })
}).join('')

// Preserve the parser-inserted ad and exact prerendered comparison; handlers below still attach.
if (!document.querySelector('#comparison-page').hasAttribute('data-ninja-prerendered')) {
document.querySelector('#comparison-page').innerHTML = `
  <header class="comparison-hero">
    <a class="comparison-home" href="/">CARVISTA</a>
    <p class="comparison-eyebrow">${page.eyebrow}</p><h1>${page.title}</h1>
  </header>
  <section class="comparison-grid"${slug === 'voxy-noah' ? ' data-comparison-view-target' : ''} aria-label="比較一覧">${cards}</section>
  <details class="comparison-image-context"><summary>比較条件と画像について</summary><p>${page.intro}</p><p>掲載画像は公開資料をもとにした制作ビジュアルです。グレードや用品による外観差は、公式資料と現車で確認してください。<a href="/editorial-policy.html">画像の制作方針</a></p></details>
  <div class="comparison-actions comparison-actions-secondary"><button class="share-button" type="button">共有する</button><button class="copy-button" type="button">URLをコピー</button></div>
  ${page.guideNote ? `<section class="comparison-guide-note" aria-label="比較の基準"><p>${page.guideNote}</p></section>` : ''}
  <a class="comparison-more" href="/#all-cars">ほかの車種の進化を見る</a>`

if (page.answer) {
  document.querySelector('.comparison-grid').insertAdjacentHTML('beforebegin', `<section class="comparison-answer" aria-label="3秒で分かる結論"><p class="comparison-eyebrow">3-SECOND ANSWER</p><h2>先に結論</h2><p>${page.answer}</p></section>`)
}

if (slug === 'voxy-noah') {
  document.querySelector('.comparison-grid').insertAdjacentHTML('beforebegin', `<p class="comparison-pair-basis"><strong>同じ条件で横並び</strong><span>2022年・S-Z・2WD・7人乗り</span></p><div class="comparison-view-toggle" role="group" aria-label="比較画像の表示方法"><button type="button" data-comparison-view="pair" aria-pressed="true">横並び</button><button type="button" data-comparison-view="single" aria-pressed="false">1台ずつ</button></div><p class="comparison-view-hint" aria-live="polite">2台を同時に見比べます</p>`)
}

if (page.points) {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `
    <section class="comparison-decision" aria-label="購入判断のポイント"><p class="comparison-eyebrow">DECISION GUIDE</p><h2>買う前に比べたいポイント</h2><div class="comparison-decision-grid">${page.points.map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('')}</div></section>`)
}

if (page.choices) {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `
    <section class="comparison-decision" aria-label="どちらを選ぶ"><p class="comparison-eyebrow">WHICH ONE?</p><h2>どれが向く？</h2><div class="comparison-decision-grid">${page.choices.map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('')}</div></section>`)
}

if (page.representativeSpecs) {
  const specsHtml = `<section class="comparison-specs" aria-label="代表仕様の比較"><p class="comparison-eyebrow">COMPARISON BASIS</p><h2>比較条件と代表仕様</h2><p class="comparison-basis">${page.comparisonBasis}</p><div class="comparison-spec-list">${page.representativeSpecs.map(([name, condition, size, seats, powertrain]) => `<article><h3>${name}</h3><p class="comparison-spec-condition">${condition}</p><dl><div><dt>全長×全幅×全高</dt><dd>${size}</dd></div><div><dt>乗車・シート</dt><dd>${seats}</dd></div><div><dt>パワートレイン</dt><dd>${powertrain}</dd></div></dl></article>`).join('')}</div></section>`
  const usedHtml = page.usedChecks ? `<section class="comparison-decision" aria-label="中古車で確認すること"><p class="comparison-eyebrow">USED CAR CHECK</p><h2>中古車で確認すること</h2><div class="comparison-decision-grid">${page.usedChecks.map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('')}</div></section>` : ''
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', slug === 'voxy-noah'
    ? `<details class="comparison-deep-dive"><summary><strong>型式・仕様・中古車確認を詳しく見る</strong><span>正確な条件を確認する</span></summary>${specsHtml}${usedHtml}</details>`
    : specsHtml)
}

if (slug === 'voxy-noah') {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `<section class="comparison-focus" aria-label="中古車で装備を確認する"><h2>顔を比べた後は、車両ごとの座席と装備</h2><p>90系の7人乗りと8人乗りでは2列目の構造が異なります。ユニバーサルステップやハンズフリードアは装備条件を確認し、車名だけで採否を決めません。<a href="/noah-voxy-90-used-check.html">中古車の現車確認順</a>と<a href="/noah-80-90-model-codes.html">ノアの型式表</a>を参照してください。</p></section>`)
}

if (page.usedChecks && slug !== 'voxy-noah') {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `<section class="comparison-decision" aria-label="中古車で確認すること"><p class="comparison-eyebrow">USED CAR CHECK</p><h2>中古車で確認すること</h2><div class="comparison-decision-grid">${page.usedChecks.map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('')}</div></section>`)
}

if (page.sources) {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `
    <section class="comparison-sources" aria-label="公式根拠"><p class="comparison-eyebrow">FACT CHECK</p><h2>情報の確認</h2><p>${page.sources.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('、')}を優先して、車種の位置づけ・装備・仕様を確認しています。</p><p class="comparison-byline">編集：CarVista編集部 · 確認日：2026年9月3日 · <a href="/editorial-policy.html">制作方針</a></p></section>`)
}

document.querySelector('.comparison-more').insertAdjacentHTML('afterend', `<footer class="comparison-trust"><nav><a href="/#all-cars">車種一覧</a><a href="/#comparison-links-title">比較ガイド</a><a href="/about.html">運営情報</a><a href="/editorial-policy.html">制作方針</a><a href="/privacy.html">プライバシー</a><a href="/contact.html">お問い合わせ</a></nav></footer>`)

if (page.reading) {
  const readingHtml = `
    <section class="comparison-reading" aria-label="デザインの読み解き">
      <p class="comparison-eyebrow">DESIGN NOTES</p><h2>見比べるポイント</h2>
      ${page.reading.map((item) => `<article><h3>${item.heading}</h3><p>${item.text}</p></article>`).join('')}
    </section>`
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', slug === 'voxy-noah'
    ? `<details class="comparison-reading-disclosure"><summary><strong>外観の詳しい読み解き</strong><span>画像だけでは分かりにくい背景を確認</span></summary>${readingHtml}</details>`
    : readingHtml)
}

if (page.timeline) {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `
    <section class="comparison-focus" aria-label="比較する年式の整理">
      <p class="comparison-eyebrow">TIMELINE</p><h2>比較する世代を先に整理する</h2>
      <div class="comparison-next-grid">${page.timeline.map((item) => `<div><strong>${item.title}</strong><span>${item.text}</span></div>`).join('')}</div>
    </section>`)
}

if (page.focus) {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `
    <section class="comparison-focus" aria-label="フロントマスクの比較">
      <p class="comparison-eyebrow">FRONT MASK FOCUS</p><h2>顔つきを、同じ角度で読む</h2>
      <p class="comparison-focus-intro">フロントマスクの違いがもっとも読み取りやすい、正面寄りの共通アングルです。ライト、グリル、バンパーのつながりに注目して見比べてください。</p>
      <div class="comparison-focus-grid">${page.focus.map((item) => `<figure><img src="${item.image}" alt="${item.name}のフロントマスク" loading="lazy" decoding="async" /><figcaption><strong>${item.name}</strong><span>${item.label}</span></figcaption></figure>`).join('')}</div>
    </section>`)
}

document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', vehicleDecisionHtml(undefined, { pagePath: window.location.pathname }))

if (page.related) {
  document.querySelector('.comparison-more').insertAdjacentHTML('beforebegin', `
    <section class="comparison-next" aria-label="次に見比べる"><p class="comparison-eyebrow">KEEP EXPLORING</p><h2>次に見比べる</h2><div class="comparison-next-grid">${page.related.map((item, index) => `<a class="comparison-next-card" href="${item.href}" data-related-link>${item.image === null ? '<span class="comparison-next-image-hold" aria-hidden="true">比較ガイド</span>' : `<img src="${item.image || page.images?.[page.cars[index % page.cars.length]?.vehicleName]?.standard || page.cars[index % page.cars.length]?.generations.at(-1)?.image}" alt="" loading="lazy" decoding="async" />`}<span><strong>${item.label}</strong><small>${item.description}</small><b>見る →</b></span></a>`).join('')}</div></section>`)
}



} // end optional comparison render

// Bind after prerender detection so the static production HTML remains interactive.
if (slug === 'voxy-noah' && typeof document.querySelectorAll === 'function') {
  const grid = document.querySelector('[data-comparison-view-target]')
  const controls = [...document.querySelectorAll('[data-comparison-view]')]
  const hint = document.querySelector('.comparison-view-hint')
  controls.forEach((button) => button.addEventListener('click', () => {
    const mode = button.dataset.comparisonView
    grid.classList.toggle('is-single-view', mode === 'single')
    controls.forEach((control) => control.setAttribute('aria-pressed', String(control === button)))
    hint.textContent = mode === 'single' ? '横にスワイプして、1台ずつ大きく見られます' : '2台を同時に見比べます'
    if (mode === 'single') grid.scrollTo({ left: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    trackEvent('change_comparison_image_view', { comparison: slug, mode })
  }))
}


async function copyUrl(button, message) {
  const originalText = button.textContent
  const originalTitle = button.getAttribute('title')
  button.setAttribute('aria-live', 'polite')
  try {
    await navigator.clipboard.writeText(location.href)
    button.textContent = message
    button.removeAttribute('title')
  } catch {
    button.textContent = 'コピーできませんでした'
    button.title = 'ブラウザのアドレス欄からURLをコピーしてください'
  } finally {
    window.setTimeout(() => {
      button.textContent = originalText
      if (originalTitle === null) button.removeAttribute('title')
      else button.setAttribute('title', originalTitle)
      button.removeAttribute('aria-live')
    }, 2400)
  }
}

document.querySelectorAll('[data-vehicle-intent]').forEach((disclosure) => {
  disclosure.addEventListener('toggle', () => {
    if (disclosure.open) trackEvent('open_vehicle_intent', { comparison: slug, intent: disclosure.dataset.vehicleIntent })
  })
})
document.querySelectorAll('[data-referral]').forEach((link) => {
  link.addEventListener('click', (clickEvent) => {
    const click = referralClickDetails(link, clickEvent.target, window.location.pathname)
    if (click) trackEvent(click.name, { ...click.parameters, comparison: slug })
  })
})
document.querySelectorAll('[data-commerce-step]').forEach((link) => {
  link.addEventListener('click', () => {
    const click = commerceJourneyClickDetails(link, window.location.pathname)
    if (click) trackEvent(click.name, { ...click.parameters, comparison: slug })
  })
})

document.querySelector('.share-button').addEventListener('click', async (event) => {
  const button = event.currentTarget
  trackEvent('share_comparison', { comparison: slug, method: navigator.share ? 'native' : 'copy' })
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, text: page.title, url: location.href })
      return
    } catch (error) {
      if (error?.name === 'AbortError') return
    }
  }
  await copyUrl(button, 'URLをコピーしました')
})

document.querySelector('.copy-button').addEventListener('click', (event) => {
  trackEvent('copy_comparison_url', { comparison: slug })
  return copyUrl(event.currentTarget, 'コピーしました')
})

document.querySelectorAll('[data-related-link]').forEach((link) => {
  link.addEventListener('click', () => trackEvent('open_related_comparison', { comparison: slug, destination: link.getAttribute('href') }))
})

trackEvent('view_comparison', { comparison: slug })
