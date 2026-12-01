// Worked purchase decisions for existing grade articles. Every ID resolves to
// one dated manufacturer grade row; no generic model-level value is projected.
export const phase20GradePairEvidence = {
  'nbox-jf5-standard-vs-custom': {
    generation: 2, ids: ['honda-202310-nbox-standard-ff', 'honda-202310-nbox-custom-turbo-ff'],
    decision: '標準車とCustomターボは外観だけでなく動力も違う例です。高速への合流が多いなら両方を同じ経路で試乗し、タイヤ・保険・諸費用を含めた見積りを別々に取ります。',
  },
  'spacia-mk94-standard-vs-custom': {
    generation: 2, ids: ['2023-hybrid-x-ff', 'suzuki-202311-spacia-custom-xs-na-ff'],
    decision: '標準HYBRID XとCustom HYBRID XSの自然吸気FFで比べます。後席を使う日にはドア開口と足元を同じ荷物で試し、顔の好みとは別に必要な装備を見積書へ書き出します。',
  },
  'noah-90-z-vs-sz-exterior': {
    generation: 3, ids: ['2022-10141649', '2022-10141643'],
    decision: 'ガソリンFF・7人のZとS-Zを固定しました。エアロ外装の出っ張りや車庫の切り返しは公表全幅だけで確定できません。実車のドアと車止めの余白を測ります。',
  },
  'serena-c28-x-vs-highwaystar': {
    generation: 5, ids: ['nissan-c28-202211-x-ff', 'nissan-202212-serena-highwaystar-v-gas-ff-eight'],
    decision: '2022年発売時のFFガソリン8人同士です。Xの実車とハイウェイスターVの専用外装・後席の使い方を比べ、e-POWERの別年式値を今回の燃料費へ混ぜません。',
  },
  'alphard-40-z-vs-executive-lounge': {
    generation: 3, ids: ['toyota-202306-alphard-z-hybrid-ff-seven', '2023-hybrid-executive-ff'],
    decision: 'どちらも2023年のHEV・FF・7人に固定しました。2列目を実際に使う人が着席し、装備の差が必要かを先に確かめてから、用品込みの見積総額を比べます。',
  },
  'voxy-90-sg-vs-sz-grade': {
    generation: 3, ids: ['representative', '2022-gas-sz-ff'],
    decision: '2022年のガソリンFF・7人同士の例です。S-Gの8人仕様とは別にして、家族全員着席時の3列目への移動と電動ドア装備の有無を見積り対象車ごとに確認します。',
  },
  'stepwgn-rp6-air-vs-spada': {
    generation: 5, ids: ['honda-202205-stepwgn-air-gas-ff-seven', 'honda-202205-stepwgn-5'],
    decision: '同じ2022年のFFガソリン・7人のAIRとSPADAを選びました。外観だけで後席の快適装備を推測せず、現車の装着品と荷物を積んだ3列目の使い勝手を確かめます。',
  },
  'sienta-10-z-vs-g-grade': {
    generation: 2, ids: ['representative', '2022-10144763'],
    decision: '2022年のガソリンFF・7人ZとGで固定しました。両側スライドドアの操作方法と子どもの乗降を同じ車庫で試し、5人乗りやHEVの費用と混ぜて選ばないようにします。',
  },
  'move-la850-x-vs-rs-grade': {
    generation: 1, ids: ['daihatsu-202506-move-10158402', 'daihatsu-202506-move-rs-turbo-4wd'],
    decision: '2025年のX自然吸気とRSターボはどちらも4WDに揃えています。電動ドアの左右とターボの必要性を別に判断し、雪道用タイヤと購入後の整備費を見積りへ加えます。',
  },
  'rav4-60-2025-z-vs-adventure-grade': {
    generation: 1, ids: ['catalog-202512-10161352', 'catalog-202512-10161353'],
    decision: '2025年12月のHEV・4WD同士です。Adventureの外装で車庫の壁や車止めとの余白が変わるか現車で測り、Zとの差額を必要装備ごとに検討します。',
  },
}
