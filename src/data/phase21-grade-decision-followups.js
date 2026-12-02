// Additional existing grade pages with a concrete official two-grade example
// and a purchase condition that remains outside the catalog specifications.
export const phase21GradeDecisionFollowups = {
  'forester-sl-premium-vs-sport-powertrain': {
    car: 'forester', generation: 5, ids: ['subaru-202504-forester-premium-shev-awd', 'subaru-202504-sport-awd'],
    decision: 'Premium S:HEVとSPORTは同じ2025年発売のAWDでも動力が違います。長距離で荷物を積む頻度を先に決め、試乗の加速と後席の使い方を同じ経路・乗員で比べます。',
    estimate: '車両本体だけでなく、希望するEX装備の有無、タイヤと保証、納車整備を2台の見積りに明記。S:HEVの公表燃費からSPORTの将来売値や修理費を算出しません。',
  },
  'levorg-vn-2021-gth-vs-sti-sport-r': {
    car: 'levorg', generation: 1, ids: ['subaru-202010-gth-ex-awd', 'subaru-202111-levorg-sti-sport-r-ex-awd'],
    decision: 'GT-H EXは2020年1.8L、STI Sport R EXは2021年2.4L。アクセル操作と後席を同じ経路で試し、2021年改良の装備を初期のGT-Hへ遡らせません。',
    estimate: '車検証の型式とタイヤ、足まわりの整備記録を照合し、用品、保証、保険の見積条件を揃えます。公表燃費の差だけで2.4Lを必要とする利用場面や総支払額を決めません。',
  },
  'vellfire-40-z-premier-vs-executive-lounge': {
    car: 'vellfire', generation: 2, ids: ['toyota-202501-vellfire-z-premier-hev-ff', 'toyota-202501-vellfire-executive-hev-ff'],
    decision: '2025年のHEV・FF・7人同士なら、Executive Loungeの2列目装備を使う家族が実際に乗ってから選べます。PHEVの6人仕様やZ Premierターボの見積りとは分けます。',
    estimate: '2列目と乗降の必要装備、保証と用品を同じ書式で価格表へ。見た目だけでExecutive Loungeの後席装備が中古個体に完全装着と決めず、現車と注文書で確認します。',
  },
  'roox-bb-standard-vs-highwaystar': {
    car: 'roox', generation: 1, ids: ['nissan-202509-roox-s-ff', 'nissan-202509-roox-highway-turbo-ff'],
    decision: '2025年S・NAとハイウェイスターGターボはFFの4人でもエンジンと外装が違います。子どもの送迎で電動ドアが必要かと、高速利用でターボが必要かを別々に現車で試します。',
    estimate: 'ドア装備、タイヤ、ターボ系の点検と保証を個別明細にし、Sとハイウェイスターの価格差を外観だけの費用と呼びません。車庫の高さ・開口も実車で確認します。',
  },
  'tanto-la650-standard-vs-custom': {
    car: 'tanto', generation: 3, ids: ['daihatsu-201907-tanto-10122381', 'daihatsu-201907-tanto-10122389'],
    decision: '2019年のXターボとカスタムRSはFFターボの4人で固定しました。助手席側の乗降と後席の動きを両車で試し、通常Xの自然吸気車の条件を混ぜません。',
    estimate: 'スライドドア、足まわり、タイヤ、保証の実見積りを左右に記入。カスタム外装の部品交換歴は現車で照合し、公式諸元だけから中古の修理費を推定しません。',
  },
  'rav4-50-adventure-vs-gz-face': {
    car: 'rav4', generation: 0, ids: ['2019-adventure-4wd', '2019-10120925'],
    decision: '2019年ガソリン4WD・5人同士ですがAdventureとG Z packageで外装を選ぶ用途が違います。車庫の入口、ドア開口と荷物の出し入れを同じ場所で試します。',
    estimate: 'タイヤ、希望する安全・駐車装備、用品と整備記録を別欄で見積り、外装の好みを燃費だけの損得に置き換えません。後付け部品は駐車可能寸法に含めて測ります。',
  },
  'corolla-cross-2021-hybrid-g-vs-z': {
    car: 'corolla-cross', generation: 0, ids: ['2021-10139984', '2021-10139982'],
    decision: '2021年HEV・FFのGとZを例にします。電動バックドアなど必要な装備が候補の標準かメーカーオプションかを注文書で確かめ、同じ荷物を積んでゲートの開き方を試します。',
    estimate: '後席を同じ位置にしたまま車庫の後方余白、保証、タイヤと諸費用込みの見積りを比較。2025年改良車の装備や価格を2021年車へ転記しません。',
  },
  'hustler-mr92-2020-hybrid-g-vs-x': {
    car: 'hustler', generation: 1, ids: ['2020-g-ff', '2020-x-ff'],
    decision: '2020年HYBRID GとXの自然吸気FFを固定しました。安全支援の非装着仕様やシート素材などは車台番号と注文書で照合し、外観写真だけで装着済みと判定しません。',
    estimate: '冬用タイヤ、内装の使用状態、納車整備と保証条件を同じ書面に並べます。ターボや4WDの公表値をこの2台の燃料費比較に混ぜません。',
  },
  'spacia-mk94-hybrid-g-vs-x-2023': {
    car: 'spacia', generation: 2, ids: ['2023-hybrid-g-ff', '2023-hybrid-x-ff'],
    decision: '2023年標準スペーシアのHYBRID GとXをFF同士で固定。後席の荷物・乗降と電動ドアの必要性を普段の駐車枠で試し、カスタムの装備を標準顔へ投影しません。',
    estimate: '必要なスライドドア装備、タイヤ、保証と購入諸費用を同条件で見積り、グレード差を架空の修理発生額に換算しません。子どもの座席適合は現車と取扱説明書で確認します。',
  },
  'serena-c28-luxion-vs-highwaystar-v': {
    car: 'serena', generation: 5, ids: ['nissan-202304-serena-epower-luxion-ff-seven', 'nissan-202304-serena-epower-highwaystar-v-ff-eight'],
    decision: '2023年e-POWER・FFでもLUXIONは7人、ハイウェイスターVは8人の対象例です。7人を超える日があるかを先に数え、最後列を起こした荷室と通路を実車で試します。',
    estimate: '運転支援の装着条件、後席装備、タイヤと保証を候補別の明細へ。8人用の席が必要なら、7人LUXIONの値下げ額で定員不足を補うことはできません。',
  },
}
