// The spec IDs establish exact model-year and grade examples. Safety fitment
// is sourced from each guide's dated manufacturer release, never inferred
// from dimensions or a grade label alone.
export const phase20SafetyYearEvidence = {
  'serena-c26-2013-2015-20s-emergency-brake': {
    left: ['serena', 3, 'nissan-201302-serena-20s-ff'], right: ['serena', 3, 'nissan-201511-serena-c26-01'],
    question: '中古広告の「20S・自動ブレーキ付き」は2013年改良直後の一律標準を意味しません。2015年11月以降の標準化を求めるなら、車台番号で製造時期を照会し、販売個体の警告灯・カメラ周辺の補修歴を確認します。',
  },
  'levorg-vm-2014-2017-eyesight-touring': {
    left: ['levorg', 0, 'subaru-201406-16gt-eyesight-awd'], right: ['levorg', 0, 'subaru-201708-levorg-sti-16-awd'],
    question: '2014年1.6GTと2017年1.6STI Sportは動力系と改良時期を追うための例で、グレード装備の単純な差額ではありません。ツーリングアシストが必要なら改良月と車台番号を照会し、後退時支援の装着を別欄に残します。',
  },
  'roomy-m900-2016-2018-2020-smart-assist': {
    left: ['roomy', 0, '2016-10107121'], right: ['roomy', 0, 'catalog-202009-10131166'],
    question: '2016年Xと2020年XのFFを例にします。2018年の「X除外」と2020年の全車標準化を同じ変更として扱わず、購入候補の登録月、正式グレード、前後センサーの修復歴を照合します。',
  },
  'vezel-ru-2013-2018-honda-sensing': {
    left: ['vezel', 0, 'honda-201312-vezel-x-ff'], right: ['vezel', 0, 'honda-201802-vezel-8'],
    question: '2013年Xの安心パッケージはタイプ別設定、2018年X Honda SENSINGは改良後の対象例です。販売票の「衝突軽減」を同一機能名とせず、装備表と取扱説明書の対象ページ、現車のスイッチとカメラ部の補修歴を確認します。',
  },
  'raize-2019-2021-smart-assist-acc': {
    left: ['raize', 0, '2019-gas-z-10-ff'], right: ['raize', 0, '2021-gas-z-12-ff'],
    question: '2019年Zの1.0Lターボと2021年Zの1.2Lは動力も変わるため、燃費差を支援装備の差と読み替えません。ACCの停止保持が必要なら、2021年の装備一覧と個体の電動パーキングを照合します。',
  },
  'prius-50-2015-2018-2020-safety': {
    left: ['prius', 3, 'representative'], right: ['prius', 3, 'toyota-201812-prius-a-premium-ff'],
    question: '2015年SのSafety Sense Pはメーカーオプション、2018年改良で全車標準化。2018年Aプレミアムとの比較はグレード差もあるため、2020年のICS標準化を遡及させず、販売個体の前後センサー修理歴も確認します。',
  },
  'solio-ma37-2020-2025-safety': {
    left: ['solio', 3, '2020-hybrid-mz-ff'], right: ['solio', 3, 'suzuki-202501-solio-hybrid-mz-z12e-ff'],
    question: '2020年と2025年のHYBRID MZ・FFで型式と機種記号を照合します。ACCの追従と停止保持は別の利用場面です。ブラインドスポット等は装着条件を当時の装備表と個体の警告表示で確認します。',
  },
  'forester-sj-2012-2015-eyesight-ver3': {
    left: ['forester', 3, 'subaru-201211-forester-20xt-eyesight-awd'], right: ['forester', 3, 'subaru-201511-forester-20xt-eyesight-awd'],
    question: '同じ2.0XT EyeSight系の2012年と2015年を区別します。ver.3が必要なら車台番号と改良時期を照会し、アダプティブドライビングビームはパッケージ装着と灯体修理歴を別に点検します。',
  },
  'harrier-60-2013-2017-safety-sense-parking': {
    left: ['harrier', 2, 'catalog-201312-10085682'], right: ['harrier', 2, 'catalog-201706-10110216'],
    question: '2013年と2017年のプレミアムFFを例示します。2017年のSafety Sense P標準化とICSの設定条件を別に確認し、前後バンパーの補修、センサー装着、車庫での安全な操作方法を販売店と照合します。',
  },
  'tanto-la650-2021-acc-electric-parking': {
    left: ['tanto', 3, 'daihatsu-201907-tanto-10122381'], right: ['tanto', 3, 'daihatsu-202109-tanto-x-turbo-ff'],
    question: 'Xターボ・FFを2019年と2021年で固定しました。2021年改良の電動パーキングとACCの設定は装備表の対象タイプを確認し、停止保持が必要なら実車の操作表示と前方カメラ周辺の修復歴を販売店へ照会します。',
  },
}
