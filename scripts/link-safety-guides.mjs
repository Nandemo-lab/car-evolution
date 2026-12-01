import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
export const safetyLinks = {
  'forester-sl-premium-vs-sport-powertrain.html': ['forester-sj-2012-2013-side-airbag-power-gate', '新型SLのS:HEVとターボを購入費で比べる際、古いSJ系も予算候補に戻すなら、2013年10月改良でサイド・カーテンエアバッグと電動ゲートの展開グレードが広がったことを確認します。年式だけで両装備の装着を推測せず、車台番号とオプション票、現車でゲートを点検。SLの動力とSJの中古整備費は別の見積りとして比較してください。', '旧SJのエアバッグとゲート条件'],
  'forester-sl-2025-premium-vs-xbreak-shev.html': ['forester-sl-2025-eyesight-x-ex-grades', 'Premium S:HEVとX-BREAK S:HEVを同じ動力で比べる場合でも、EyeSight Xを使いたいなら各EX付きグレードを選び直す必要があります。新世代EyeSightとEyeSight Xを同じ機能一覧にせず、渋滞時ハンズオフ等の対象と運用条件を2025年公式表と説明書で確認。用品と保険を含む総額も非EXとは分けて見積もります。', 'S:HEVのEX・非EX装備を確かめる'],
  'insight-ze2-ze4-hybrid-body-choice.html': ['insight-ze2-ze4-honda-sensing-used', 'インサイトZE2とZE4の荷室と動力を比べるとき、安全支援も世代で切り分けます。2018年ZE4はHonda SENSINGを全タイプ標準と発表し、渋滞追従機能付きACCや後方誤発進抑制を含みます。2009年ZE2のIMAやハッチの使い勝手と混ぜず、中古個体のカメラ整備、電池診断、保証と購入総額をそれぞれ確認してください。', 'ZE2とZE4の安全支援を確認する'],
  'crv-rs-forester-sl-long-drive.html': ['crv-rs-forester-sl-2025-2026-driver-assist', '2026年CR-Vと2025年フォレスターを長距離用に比較するなら、CR-VはRS BLACK EDITIONのHonda SENSING 360、フォレスターはEX系3グレードのEyeSight Xという装着条件を先に分けます。二社の「高度運転支援」を同じ作動範囲と読み替えず、必要な渋滞・車線変更支援を各年式の取扱説明書で照合してください。', '両車の運転支援をグレード別に確認'],
  'legacy-bp-2003-vs-2006-face.html': ['legacy-bp-2008-eyesight-vs-br-2010', 'BPの2006年前後の顔を見分けた後、さらに2008年の2.0GT EyeSightを中古候補に含めるなら、同名の2010年BR新型EyeSight ver.2と制御範囲が異なります。BP発売車すべてにEyeSightがあるとは言えず、正式グレードと車台番号を確かめます。外観の比較と安全機能、ターボの整備・保証を別々の購入条件にしてください。', 'BP末期とBRのEyeSightを区別する'],
  'forester-sk-2018-vs-sl-2025-eyesight-generation.html': ['forester-sh-2007-side-airbag-option', 'SKとSLのEyeSight世代差を調べる際、さらに価格の低いSH系を候補へ戻すなら、2007年発売の2.0XS/XTのサイド・カーテンエアバッグはメーカーオプションでした。衝突を避ける運転支援と衝突時のSRSを別欄にし、SHの装着票と修理記録を確認。新しいSLの歩行者保護装備を旧SHへ遡らせません。', '旧SHのエアバッグ設定も確認する'],
  'delica-mini-2025-limited-vs-premium-mirror.html': ['delica-mini-b3-ba-2025-parking-view', '2025年登録のデリカミニを選ぶ時は、6月発売の初代B3 Limited Editionと10月発売の新型BAを区別します。B3の自動防眩ルームミラー変更を、新型BAのDELIMARU Packageにある3Dマルチアラウンドモニターと同じ装備と扱いません。正式型式、グレードと車台番号を固定して駐車時の表示を実車で確認してください。', 'B3とBAの駐車支援を分ける'],
  'crv-rw-2018-gas-seven-vs-hybrid-five.html': ['crv-rw-rs-2018-2026-honda-sensing-360', '2018年CR-Vのガソリン7人とハイブリッド5人を比べる場合、Honda SENSINGは発売時に全グレード標準と発表されています。2026年RS BLACK EDITIONのSENSING 360とは範囲が異なるため、同じ名称から旧RW系に新機能を推測しません。家族の定員と必要な運転支援、カメラ修理の記録を別々の購入条件として確かめてください。', '2018年型と2026年型の支援範囲'],
  'legacy-bp-2003-vs-br-2009-wagon.html': ['legacy-br-2009-2010-eyesight-ver2', 'BPからBRへ乗り換える場合、2009年発売のBR全車に2010年のEyeSight ver.2が付くわけではありません。後席と荷室の改善を目的にBRを選ぶ人も、高速追従が必要なら2010年の2.5i EyeSight等の正式グレードを確認。2.5GTの変速機と装備を同じ条件にせず、車台番号、カメラ整備と保証を見積りに併記してください。', '2009年BRと2010年EyeSight ver.2を分ける'],
  'forester-sj-2012-vs-2015-face.html': ['forester-sj-2012-2015-eyesight-ver3', 'SJの2015年改良は顔だけでなくEyeSight ver.3への移行とアドバンスドセイフティパッケージの設定も確認点です。夜の山道での照明支援を重視するなら灯火パッケージを別に照合し、2012年発売車へver.3を遡らせません。発売月、車台番号、ガラスやランプの修理履歴を購入個体に戻して確認します。', 'SJの外観とEyeSight世代を別に照合する'],
  'forester-sk-2018-xbreak-vs-advance.html': ['forester-sj-2017-20il-eyesight-exception', 'SKのX-BREAKとAdvanceに加えて一世代前のSJ中古車を価格候補へ入れる場合、2017年改良の2.0i-LはEyeSight ver.3標準化の例外です。2.0i EyeSightと似た名前でも安全支援の有無が違うため、発売時グレードと車台番号を確かめ、安い中古価格に必要な整備費と装備差を別々に見積もってください。', '旧SJの2017年2.0i-L例外を確認する'],
  'delica-mini-2023-rear-seat-cargo-balance.html': ['delica-mini-2023-g-premium-mipilot', '2023年デリカミニの後席を家族4人と荷物で試す際、毎日の乗降側も確認します。G/Tは助手席側電動スライドとe-Assist、Premium系は運転席側電動スライドとMI-PILOTを追加した発売時条件です。後席のスライド量と運転支援の有無を混ぜず、駐車向きと高速利用頻度を先に決めて現車を選びます。', '後席の使い方とPremium装備を分ける'],
  'serena-c26-2010-vs-2013-face.html': ['serena-c26-2013-2015-20s-emergency-brake', 'C26セレナの2013年末改良では、顔つきとともにエマージェンシーブレーキとLDWが20Sを除くグレードで標準化されました。20Sは2015年11月に自動ブレーキ標準へ変更。2014年型20Sと2015年末以降の20Sを同じ安全仕様で買わないよう、車台番号とオプション票を照合します。'],
  'serena-c27-2016-dual-backdoor-parking.html': ['serena-c26-2013-2015-20s-emergency-brake', 'C27のデュアルバックドアと中古C26を価格で比較する際、C26の2013年改良車は20Sだけエマージェンシーブレーキ標準化の対象外でした。2015年11月には20Sも標準化。荷室開閉の使い勝手と、候補個体に実際に備わる安全装備を分けてください。'],
  'levorg-vn-forester-sl-family-cargo.html': ['levorg-vm-vn-eyesight-x-used', 'VN型レヴォーグと新型フォレスターを家族用途で比べる際は、比較的安いVM型も含めてEyeSightの世代を分けます。VMのver.3、VNの新世代アイサイト、グレード条件付きのEyeSight Xを同じ装備として扱わず荷室の使い方と共に確認してください。'],
  'cx5-kf-corolla-cross-2023-family.html': ['cx5-ke-2012-2013-2015-scbs-safety', '家族用SUVの候補に価格の低い初代CX-5 KEを追加する場合、2012年型のSCBSはXD L Package標準、XD/20Sはメーカーセットオプション、2013年10月から全車標準と分けます。KF型の2017年安全装備をKEの中古車へ適用せず、候補個体の発売月と注文書を確認してください。'],
  'roomy-2016-vs-2020-face.html': ['roomy-m900-2016-2018-2020-smart-assist', 'ルーミーの顔つきが2016年型から2020年改良型へ変わる間にも、2018年11月にスマートアシストⅢが導入されました。ただしXは標準化の対象外。2016年のⅡ、2018年のⅢ、2020年の全車標準化を初度登録と正式グレードで分けてください。'],
  'roomy-2016-gs-ff-4wd-used-choice.html': ['roomy-m900-2016-2018-2020-smart-assist', '2016年発売時のG“S”はスマートアシストⅡを標準装備しますが、同じ2016年のGやXと混同できません。FFと4WDを先に決めたらG“S”の正式名称と装備票を照合し、2018年以降のⅢを初期型へ遡らせないでください。'],
  'roomy-m900-sienta-10-family-size.html': ['roomy-m900-2016-2018-2020-smart-assist', 'ルーミーM900系をシエンタ10系より取り回しで選ぶ時も、2016年発売のGとG“S”の安全支援は同一ではありません。2018年スマートアシストⅢのX除外、2020年の全車標準化を分け、家族が必要な支援機能を候補車の注文書で確認します。'],
  'aqua-nhp10-2014-vs-2017-face.html': ['aqua-nhp10-2015-2018-safety-sense-pedestrian', '初代アクアの2014年型と2017年型を外装で比べても、2015年11月に導入されたSafety Sense CがS/Lに付くとは限りません。さらに2018年4月の昼間歩行者検知とICSオプションは別条件です。必要機能を年次・グレード・装備票で確認してください。'],
  'aqua-nhp10-2011-vs-2014-face.html': ['aqua-nhp10-2015-2018-safety-sense-pedestrian', '2011年と2014年の顔を見分けた後に2015年以降の中古候補を加える場合、Toyota Safety Sense Cは2015年11月改良からの設定です。S/Lはオプションだったため、後期風の外装だけで装着車と判断せず車台番号と注文書を照合してください。'],
  'aqua-2011-vs-2021-exterior.html': ['aqua-nhp10-2015-2018-safety-sense-pedestrian', '初代NHP10と2021年発売の2代目を比較する時は、初代内でも2015年Safety Sense C設定と2018年昼間歩行者検知の導入が分かれます。NHP10のS/Lは2015年時点ではオプション。安全装備を一律の「初代」として扱わないでください。'],
  'freed-2024-gas-vs-ehev-choice.html': ['freed-gb5-2016-2019-sensing-reverse', '新型GT系との費用比較で旧GB5系も候補に残すなら、2016年発売時のHonda SENSINGはタイプ別、2019年改良時には全タイプ標準と後方誤発進抑制追加という年次差があります。燃費と安全装備を同じ個体の発売時仕様でそろえて比較してください。'],
  'harrier-30-2003-vs-2007-grille.html': ['harrier-60-2013-2017-safety-sense-parking', '30系から60系へ乗り換えるなら、2013年発売の60系と2017年6月改良車を同じ安全装備として扱いません。2017年のToyota Safety Sense P全車標準と、別条件のICS・電動パーキングを分け、型式と装備票を照合してください。'],
  'vezel-ru-2013-vs-2018-face.html': ['vezel-ru-2013-2018-honda-sensing', 'RU系ヴェゼルは2013年発売時のタイプ別あんしんパッケージと、2018年2月改良時のHonda SENSING全タイプ標準を区別します。顔つきでは装着を確定できないため、2018年登録車は改良月と注文書のタイプを確認してください。'],
  'cx5-kf-2017-vs-2021-face.html': ['cx5-ke-2012-2013-2015-scbs-safety', 'KF系の2017年型と2021年型の外観を確認する前に、価格候補の初代KEは安全技術の年次差も大きい点に注意してください。2012年のSCBSはXD L Package標準、XD/20Sはセットオプション、2013年10月以降は全車標準。KEとKFを混ぜず現車の発売月・装着票を照合します。', '中古の初代KEも候補に含める場合'],
  'cx5-kf-gas-vs-diesel-2020.html': ['cx5-kf-2017-feb-aug-safety', 'CX-5 KFの燃料方式を選ぶ前に、安全支援を2017年2月発売車と8月標準化車で分けます。先進ライト等の全車標準化と、ALH・MRCCの個別装備条件を同一視せず、候補車の年次カタログを確認してください。'],
  'n-one-jg1-2012-vs-2017-style.html': ['n-one-jg1-jg3-honda-sensing-mt', 'N-ONE初代JG1の前期後期を外観で見分けた後、2代目JG3を選ぶ場合はHonda SENSINGを別の世代条件として確認します。2020年型RS 6MTにもACCはありますが、渋滞追従ACCと誤発進抑制等は6MT対象外です。'],
  'move-la150-2014-vs-2017-face.html': ['move-la150-2014-2015-2017-smart-assist', 'ムーヴLA150の2014年発売、2015年のスマートアシストII採用、2017年のIII採用は別の境界です。後期の顔つきだけで歩行者対応とパノラマモニター装着を断定せず、グレードと装備表を照合します。'],
  'roox-b4-2020-vs-2023-face.html': ['roox-b4-2020-2023-propilot-mirror', 'B4系ルークスは2020年発売時から対象のプロパイロットエディションがあります。2023年のインテリジェントルームミラーはメーカーオプションで、自動防眩式ミラー全車標準とは別の装備です。外観差と装備差を分けます。'],
  'alphard30-serena-c28-family-value.html': ['vellfire-30-2015-2018-safety-sense', '2015年型30系アルファード・ヴェルファイアの兄弟車を中古候補に含めるなら、2018年1月改良の第2世代Toyota Safety Sense全車標準、夜間歩行者・自転車検知、LTAを改良前の車へ遡らせません。'],
  'forester-sl-crosstrek-gu-garage-choice.html': ['crosstrek-gu-2023-2024-eyesight-x', 'クロストレックGU系をフォレスターSLと比較する際は、2022年発表の新世代アイサイトと広角単眼カメラ、2024年追加のPremium S:HEV EXだけに設定されたアイサイトXを分けて確認します。車体サイズで運転支援の装着を判定しません。'],
  'raize-2019-g-ff-4wd-city-suv.html': ['raize-2019-2021-smart-assist-acc', 'ライズ2019年型と2021年改良車では、スマートアシストの標準化、夜間歩行者検知、ACC停止保持の条件が異なります。駆動方式の比較に加え、個体の電動パーキングと装備表を照合してください。'],
  'kicks-p15-crosstrek-gu-suv-drive.html': ['kicks-p15-2020-2022-propilot-fcw', 'キックスP15のプロパイロットは2020年発売時から全車標準。2022年改良では前方衝突予測警報FCWを全グレード標準化し、周囲確認装備には上位グレード条件があります。駆動比較と安全装備の年式差を分けます。'],
  'legacy-bp5-levorg-vn-wagon-replacement.html': ['levorg-vm-2014-2017-eyesight-touring', 'レガシィBP5からVN型へ乗り換える前に、中間の中古VM型も検討するなら2014年発売のEyeSight ver.3と2017年8月改良のツーリングアシスト全グレード標準を分けてください。荷室と予算に加え、高速の支援と後退時自動ブレーキの個別装着を確認します。', '中間候補VMの2017年改良を確認する'],
  'tanto-la650-spacia-mk94-opening.html': ['tanto-la650-2021-acc-electric-parking', 'タントLA650系を家族の送迎で選ぶ際、助手席側の開口だけで運転支援の有無を決めません。2021年改良ではXターボ・カスタムRS系の電動パーキング標準化と、X・カスタムX系のスマートクルーズパックのオプション設定を分けて確認します。'],
  'sienta-170-funbase-used-check.html': ['sienta-170-2015-vs-2018-safety', 'FUNBASEの2018年登場と安全装備の改良は別の確認点です。2015年型ではSafety Sense Cはオプション、2018年改良では昼間歩行者検知を追加。中古の個体ごとに装備表を照合します。'],
  'sienta-10-seats-used-check.html': ['sienta-170-2015-vs-2018-safety', '10系から170系も購入候補に戻すなら、古い世代の安全支援を現行型と同じ機能名だけで比較しません。2015年のオプション条件と2018年の改良内容を先に切り分けます。'],
  'noah-80-used-check.html': ['noah-voxy-80-2016-vs-2017-safety', '80系ノアの中古車では2016年のSafety Sense C設定と2017年改良後のグレード・福祉仕様の脚注を確認。発売年と車名だけで搭載を断定しないよう、装備表と個体の状態を並べます。'],
  'voxy-80-used-check.html': ['noah-voxy-80-2016-vs-2017-safety', '80系ヴォクシーの2016年一部改良と2017年マイナーチェンジは異なる区切りです。Safety Sense Cの装着条件を希望グレードで確かめる手順を別記事にまとめました。'],
  'n-box-jf3-used-check.html': ['nbox-jf3-jf5-honda-sensing', 'JF3/JF4はHonda SENSINGの表記だけでJF5/JF6の近距離衝突軽減ブレーキや駐車センサーと同一視できません。Hondaのモデル年別表で必要機能を一つずつ確認します。'],
  'n-box-jf5-used-check.html': ['nbox-jf3-jf5-honda-sensing', '2023年登場のJF5/JF6を探す際は、Hondaのモデル年別安全装備一覧を利用し、JF3/JF4とACC・近距離衝突軽減・駐車センサーの範囲を分けます。作動を試す危険な確認は行いません。'],
  'freed-gb5-used-check.html': ['freed-gb5-2016-2019-sensing-reverse', 'GB5系フリードは2016年発売時のHonda SENSINGタイプ別装着と、2019年10月改良時の全タイプ標準・後方誤発進抑制追加を区別します。2019年登録車は改良月を車台番号で確認し、バンパー修理と後方センサーを販売店で照合してください。'],
  'freed-2024-seats-used-check.html': ['freed-gb5-gt-honda-sensing', 'GT系のタイプ別設定にあるブラインドスポット情報や後退出庫サポートを、全車標準と誤認しないようにします。座席仕様と同じく、見積書にタイプ・メーカーオプションを明記して照合してください。'],
  'spacia-mk53s-used-check.html': ['spacia-mk53s-2020-safety-options', 'MK53Sの2020年仕様変更では夜間歩行者対応やACCの追加が発表されました。ただし非装着車とHYBRID Xのパッケージ条件があるため、2020年式という登録年だけでは装着を確定できません。'],
  'spacia-mk94s-family-used-check.html': ['spacia-mk53s-2020-safety-options', '先代MK53Sを価格候補に含めるなら2020年改良時の安全支援パッケージの装着有無を別に確認します。次世代MK94Sの機能名を先代へ当てはめず、年次の装備表を使ってください。'],
  'serena-c27-powertrain-used-check.html': ['serena-c26-2013-2015-20s-emergency-brake', 'C27のガソリン/e-POWERを選ぶ前に旧C26を中古候補に残すなら、2013年12月改良の20Sは自動ブレーキ標準化の例外です。2015年11月の20S標準化を境にして、安全支援・駐車支援・動力の違いを個別の見積と装備票で確認してください。', '旧C26の20Sを候補に残す場合'],
  'serena-c28-seats-check.html': ['serena-c27-c28-propilot-used-check', 'C28は2022年発表でプロパイロット全車標準、2.0はe-POWER LUXION標準という区別があります。座席数と併せ、運転支援の種類とグレードを見積書で別々に確認してください。'],
  'used-car-condition-checklist.html': ['corolla-cross-2021-2023-safety', '安全装備を確認する具体例として、カローラクロスは2021年発売時にToyota Safety Sense全車標準、2023年改良時に交差点での検知範囲とPDAを拡充。候補車の発売月と装備表が必要です。'],
  'prius60-corolla-cross-family-choice.html': ['corolla-cross-2021-2023-safety', 'カローラクロスの2021年型と2023年改良型は、Toyota Safety Senseの搭載という共通表記だけで同じ機能とは扱えません。後席やサイズと同様、安全支援の必要項目を発売年で照合してください。'],
  'prius-30-50-used-check.html': ['prius-50-2015-2018-2020-safety', '50系プリウスを候補にするなら2015年のSafety Sense PのS/Eオプション条件、2018年のTSS全車標準化、2020年のICS全車標準化を区切って装備表と個体を確認します。'],
  'rav4-50-corollacross-family-garage.html': ['rav4-2019-2020-parking-safety', 'RAV4 2019年型はICSのメーカーオプション条件、2020年8月の改良は全車標準化という差があります。車庫の寸法とは別に、候補車の駐車支援装着を資料で確かめてください。'],
  'rav4-50-hybrid-vs-phv-choice.html': ['rav4-2019-2020-parking-safety', 'RAV4の動力方式を比較した後は、2019年発売車と2020年8月改良車でインテリジェントクリアランスソナーの装着条件が異なることを確認。PHVの装備をガソリン・ハイブリッドへ転用しません。'],
  'yaris-2020-gas-vs-hybrid-choice.html': ['yaris-2020-2021-2024-safety', '2021年ヤリスの全車速追従レーダークルーズ標準化はハイブリッド車とガソリン1.5L・CVT車に限られ、停止保持機能はありません。2024年の交差点検知範囲拡大も別年次です。1.0LやMTへ装備を一般化せず、型式と注文書を確認します。'],
  'vitz-130-vs-yaris-210-exterior.html': ['yaris-2020-2021-2024-safety', 'ヴィッツからヤリス210系へ乗り換える場合、ヤリス2020年発売、2021年改良、2024年改良で運転支援の発表内容が異なります。車名変更だけで最新機能が付くとは限りません。'],
  'solio-family-used-check.html': ['solio-ma37-2020-2025-safety', 'ソリオMA37Sの2020年発売車と2025年改良車はACCの停止保持や交差点対応などの条件が異なります。G・HYBRID MXのセーフティ サポート非装着も含め、グレードと個体の装備表を確認します。'],
  'solio-ma37-2020-vs-2025-face.html': ['solio-ma37-2020-2025-safety', '2025年改良車を顔つきで区別した後も、停止保持機能付ACCやブラインドスポットの搭載条件を外観から決められません。2020年型の非装着仕様も含め公式装備表で確認してください。'],
  'stepwgn-rp-family-used-check.html': ['stepwgn-rp-2015-2016-2022-sensing', '5代目RP系の2015年発売と2016年改良、2022年6代目RP6のHonda SENSINGは標準・タイプ別条件が違います。わくわくゲートだけでなく必要な支援機能を候補個体で照合します。'],
  'stepwgn-rp-standard-vs-spada.html': ['stepwgn-rp-2015-2016-2022-sensing', '標準とSPADAの外観を比べた後も、Honda SENSINGの発売時条件を別に確認。2016年の装備充実グレードと2022年全タイプ標準化を同じ表記で混同しないようにします。'],
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [file, [slug, note, heading]] of Object.entries(safetyLinks)) {
    const path = resolve(root, file)
    const html = await readFile(path, 'utf8')
    const href = `/${slug}.html`
    if (html.includes(href)) continue
    const section = `<section><h2>${heading || '安全装備をモデル年で確認'}</h2><p>${note}</p><p><a href="${href}">公式資料に沿った装備の確認表</a></p></section>\n`
    if (!html.includes('<footer class="guide-footer">')) throw Error(`Guide footer missing: ${file}`)
    await writeFile(path, html.replace('<footer class="guide-footer">', section + '<footer class="guide-footer">'))
  }
  console.log(`Connected ${Object.keys(safetyLinks).length} existing guides to safety decisions`)
}
