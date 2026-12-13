// Compare the two 2023 Custom XS powertrains on the same drive and test cycle.
// The model-code distinction is not a generation change or a real-world fuel bill.
const launch = 'https://www.suzuki.co.jp/release/a/2023/1109/'
const specs = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf#page=1'
const environment = 'https://www.suzuki.co.jp/about/csr/environmental_info/pdf/spacia.pdf#page=1'

export const phaseUSpaciaModelCodeBuyers = [{
  slug: 'spacia-mk54s-vs-mk94s-2023-custom-xs-used', car: 'spacia',
  title: 'スペーシアMK54SとMK94Sの違い｜2023年カスタムXSのターボ選び',
  intro: '同じ2023年発売の3代目スペーシア カスタムHYBRID XSを2WDで固定し、自然吸気のMK94SとXSターボのMK54Sを比べます。型式の数字を世代の前後や4WDの意味として読まないための中古車確認です。',
  answer: 'スズキの公式表ではカスタムHYBRID XSの自然吸気2WDは5AA-MK94S、WLTC 23.9km/L。カスタムHYBRID XSターボの2WDは4AA-MK54S、WLTC 21.9km/Lです。両方2023年発売の3代目で、別世代ではありません。過給の必要性を家族同乗の普段の道で確かめ、燃料代や中古の価格差は実車と見積条件から判断します。',
  imageOmittedReason: '照合済み制作画像はありません。同じ2023年カスタムXSの自然吸気とターボを同条件で示す画像は未制作です。外装だけで過給方式を判定せず、メーカー資料と車検証・実車を照合してください。',
  facts: [
    ['MK94S・自然吸気', '2023年カスタムHYBRID XS・2WD・CVT、5AA-MK94S。R06D系、WLTC 23.9km/L'],
    ['MK54S・ターボ', '同年カスタムHYBRID XSターボ・2WD・CVT、4AA-MK54S。R06A系、WLTC 21.9km/L'],
    ['世代と駆動', 'MK54SとMK94Sは同じ3代目。各型式に2WDと4WDがあるため、数字だけで駆動方式を決めない'],
    ['装備の境界', '後席マルチユースフラップは発売時に両カスタムXSへ採用。標準HYBRID Gまで一律に広げない'],
    ['試験燃費', '同じ2WD・WLTCで比べた値。実燃費、坂道の走りや中古車の燃料代・売却額ではない'],
  ],
  inspection: '車検証の5AA-MK94S／4AA-MK54S、正式グレード、初度登録と2WDの販売仕様を確認します。外装がカスタムでもXSターボとは限りません。販売店にエンジン・整備記録、過給機周辺の点検、タイヤ、保証範囲と支払総額を二台分書面で示してもらいます。4WDや後年の改良車をこの2WDの燃費比較へ混ぜません。',
  fieldCheck: '家族と普段の荷物を載せて、送迎路に近い坂道、合流、低速の車庫出入りを両車で試します。後席フラップとスライドドアも動かし、ターボが必要な場面を記録します。車庫の高さ・幅は用品やミラーを含む実車で確かめ、型式だけで通行可能と判断しません。',
  decision: '自然吸気車が普段の乗員と経路を満たすなら、その個体の整備・保証と総支払額で選べます。満載や坂でターボの利点を実際に確認したなら、過給機の点検履歴と保証を価格差と併せて比べます。WLTCの2.0km/L差から実際の年間燃料費や中古価格差の回収を断定せず、走行距離・燃料単価・実燃費の幅を自分の条件で試算してください。',
  decisionTable: { title: '同じ年式・グレード・2WDで型式を固定', columns: ['確認点', 'カスタムXS・MK94S', 'カスタムXSターボ・MK54S'], rows: [['動力と試験値', '自然吸気R06D系、WLTC 23.9km/L', 'ターボR06A系、WLTC 21.9km/L'], ['同乗試乗', '坂道と合流で不足がないか', '加速の必要性と状態を確認'], ['中古車の証拠', '型式・整備・保証・見積', '同条件に過給機の整備と保証を追加']], body: 'どちらも2023年発売の3代目。燃費はメーカー試験値であり実際の費用を示しません。グレード、駆動、装着品と個体の状態を揃えます。' },
  checkSteps: ['2023年カスタムXSの2WD同士で型式・エンジンと装備表を照合する。', '家族同乗の同じ経路で坂道・後席・ドアを試し、整備履歴を確認する。', '支払総額、タイヤ、過給機の保証と燃料費の複数条件を比較する。'],
  sources: [['スズキ2023年スペーシア発売・装備注記', launch], ['スズキ2023年型の装備・諸元', specs], ['スズキ車種別環境情報・型式とWLTC', environment]],
  related: '/spacia-model-code-years.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '二台の実見積を比較する',
}]
