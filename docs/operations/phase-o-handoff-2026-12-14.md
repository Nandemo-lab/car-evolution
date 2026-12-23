# 2026-12-14 開発引き継ぎ：CarVista

## 本番と開発の境界
- 2026-12-14 に実本番 `https://carvista.jp/sitemap.xml` を取得し、461 URL を確認。第3弾661 URLは未公開。
- 第3弾の保護配信run [47932054059](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059) は、661のWorker配信後に以下の5記事が公開後HTTP 404となり失敗。直前の461 Workerを自動復旧し、復旧検査が成功した。原因はログから確定できず、単純な再実行は行わない。
  - `/legacy-bl-2006-20i-vs-20r-at-running-cost.html`
  - `/legacy-bl-2006-20gt-vs-specb-5at.html`
  - `/legacy-bl-2005-20gt-vs-specb-at-tire.html`
  - `/alphard-20-2008-350x-vs-350s-ff-eight.html`
  - `/alphard-20-2008-350g-vs-l-ff-seven-roof.html`
- 失敗runのローカル包装661 URLブラウザ検査は成功。Wranglerは1,265ファイルを読み取り383アセットをアップロードし826アセットを既存扱いとした。公開後全URL検査でのみ5記事の404を検出。ファイル欠落、エッジ、キャッシュ、経路処理のどれが原因かは未確定。
- 第3弾は既存の固定ソース/manifest、461 Workerの捕捉、独立CI、保護環境OWNER承認、全URL・画像・広告の公開後監査と失敗時切り戻しを必須とする。第4弾以降の前提として661公開を仮定しない。

## 開発
- 既存6記事の車庫・費用判断PR #607を4 CI成功後に開発本線 `codex/phase-n-cont-integrated-20261204` へ統合したSHA: `851d12898d6440f2edf8ebe62d0ce7a251d8c05f`。
- この時点の候補は1,033 URL、公式比較仕様3,106件。本番461とは別。
- 独立PR #608 はN-BOX対ソリオ、フォレスター対CX-5、キックス対ヴェゼルの新規3記事（候補+3 URL）。PR #609 はトヨタの公式仕様10件（URL+0）。それぞれ対象テスト成功、隔離CI確認中として開始した。両PRの統合・候補数更新は最終CIとGitHub状態を再取得して判断する。

## 次回
1. GitHubの本線SHA、#608/#609と全CI、保護環境の待機ジョブを最初に再取得する。成功済みCIは再実行しない。
2. 第3弾の5件404を、固定packageと実Worker/CDN経路の差として調査する。修正候補の隔離検証と本番461保全を満たすまで再配信しない。
3. GSC・GA4・A8の検索流入、インデックス、収益はこの記録では未取得。測定したときだけ数値を追加し、候補URL数から流入増を推定しない。

## 追記：統合後の実測
- PR #609（公式仕様10件）とPR #608（新規購入判断3記事）は、それぞれ4系統の隔離CIが全成功後に開発本線へ統合済み。最終の内容変更SHAは `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4`。
- この統合済みSHAを隔離作業ツリーで `npm run build:cloudflare` し、1134/1134テスト成功、サイトマップ1,036 URL、公式比較仕様3,116件、孤立0、内容/リンク/画像/広告監査エラー・警告0。比較可能138/140世代。6つの既存アフィリエイト枠、承認画像357枚とTOP画像7枚の監査エラー0。
- 本番サイトマップを再取得して461 URL。開発候補1,036 URLの本番配信は未実施。

## 保護環境の待機ジョブ
- [run 48672092651](https://github.com/Nandemo-lab/car-evolution/actions/runs/48672092651) は2026-12-10に起動された旧固定源の第3弾661 URL配信ジョブ。当初の記録時は `waiting` だったが、GitHub API再確認では2026-12-13 15:50:42 UTCに `completed/cancelled`。現在承認できる旧待機ジョブではない。別の第3弾run 47932054059は661配信後に5 URLで404となり461へ切り戻し済み。現行の別run [49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293) は当時 `waiting` だったが現在は取消済みで、過去5件404の根本原因は未確定。固定SHA、現行461 Worker、全661隔離検査、失敗時のCloudflare証拠保存と切り戻しを独立確認するまで承認は推奨しない。

## 追記：夜間の公式比較仕様と公開準備
- #611 はスバル レヴォーグ3仕様を追加し `93a1c21ded9ba37e9892609291147380fa2690c2` に統合。#614 は Playwright の Chromium 導入時に外部apt配信の403で止まるCI手順を修正し `84c3592abec0c11980f378863670a1a0e43f6837` に統合。修正後のステージブラウザ・モバイル検査は成功した。
- #617 はスズキ2015年スペーシアMK42S X・Tの4仕様を加え、4系統のCI成功後に `2007a1f57d0eb9f1c995347c2db2911ee253bb64` へ統合。#622 は2020年MK53SのHYBRID G・Xの4仕様を加え、4系統のCI成功後に `e622e29a0850b9002de98b5390aa00418bc63770` へ統合。この時点の公式比較仕様は3,127件、開発候補は1,036 URL。本番配信は行っていない。
- #618 は2015年MK42SのX対TおよびTの2WD対4WDの購入判断2記事を追加し、N-BOX歴代ページとスペーシア内部導線を改善。4系統のCI成功後に `7e0f91694518b577e72dd45f1074ab30272ad908` へ統合。開発候補は1,038 URL、公式比較仕様は3,127件。この増分は本番未公開。
- 本追記を含む別差分は、スズキ2013年MK32SのG・X・T駆動別5仕様と2015年MK42S Gの2仕様を、メーカーの発売時表と機種記号で確認して追加する。#618統合後の差分ブランチで `npm run build` 成功、1,147/1,147テスト、1,038 URL、公式比較仕様3,134件、孤立0、監査エラー・警告0。GitHubの現行headの全CIはこの差分PRで判定する。
- 第5弾準備 #613 は固定ソース `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4` の1,000 URL、後回し36件を全HTTP/ブラウザ検査するCIを整備し、`12bf8d74741dd666085b49b59ba1566e4768d04e` に統合。第3弾661・第4弾856の成功を前提とする保護配信であり、本番1,000 URL公開を意味しない。
- コンテンツ類似性監査の #619 は、同じ1,031コンテンツページで5分22.156秒から7.082秒へ短縮し、出力JSONのバイト一致を確認して `39c828ae0d2643e4088a8eae743ee1214e766562` に統合。本番のサイトマップは引き続き461 URL。第3弾の旧承認待ちrunは承認しない。
- 別担当の本番461 URL内の読み取り監査では、承認済み6ページ `/cars/noah.html`、`/cars/voxy.html`、`/cars/tanto.html`、`/noah-80-vs-90.html`、`/voxy-80-zenki-kouki.html`、`/tanto-la600s-vs-la650s.html` にカーネクスト各1枠をlive DOMで確認。前半3件は `car-before-back-home`、後半3件は `comparison-before-more`。6件のリンク・ピクセルは同じA8案件 `a8_s00000014380003` と `a8mat=4BGVY4+36WOJ6+32YG+HYFLU`、事前費用比較リンク各1、Gulliver/usedCarSearchは各0。固定候補 `b31727e` と開発本線の広告・分析・ページ処理・監査コードは同一で、一括停止時に6枠を抑止する既存テスト11/11成功。本番bundleにGA4 `G-0KJP4GT8H8` とイベント送信ロジックはあるが、`click_vehicle_valuation`／`open_valuation_precheck` の実受信、A8クリック・報酬は未取得。実広告クリック、本番設定変更は行っていない。

## 追記：仕様PRと重複の再確認
- #626 は2013年MK32Sの5仕様と2015年MK42S標準Gの2仕様を、4系統のCI成功後に `03436e99253f29035ce5f7dcb7745d4175dce5b7` へ統合。開発候補1,038 URL、比較仕様3,134件、ローカル全テスト1,147件成功。#623 はTOPの視覚検査時のapt配信障害を回避しつつフォント検査を維持して `d79092e21928064ac7bed5ee41597b97e4cf7676` に統合。#628 はN-BOX中古車の見積導線とヴェゼル型式検索を改善し `316cb09836d900c1b3447f57feee3cb9c9fea732` に統合。
- #630 は2020年スペーシア カスタムHYBRID GS／XS／XSターボの2WD・4WD、合計6仕様を、スズキの発売時WLTC／JC08表で照合し、4系統のCI成功後に `1db360a95cc28faf114d586f994619438caae433` へ統合。2020年の型式はトヨタ認定中古車個別グレードで二次照合し、当該年・当該グレードのメーカー資料にない寸法、質量、回転半径を登録しない。開発候補1,038 URL、比較仕様3,140件、ローカル全テスト1,148件成功、孤立0、品質監査エラー・警告0。本番配信数はこのPRでは変わらない。
- 次の差分は2015年5月カスタムGS／XSと8月GSターボ／XSターボの各2WD・4WD、合計8仕様。発売月と標準／ターボを分離し、メーカー2件の発売表に記載されたJC08だけを数値仕様に採用。型式DAA-MK42Sは二次照合と明記。対象限定テストで既存全行の同月・同グレード・同駆動・同型式を照合し、異なるIDを付けた実質重複を拒否する。2017年二代目の10列と2023年三代目の10列は既登録と確認し、追加仕様として計上しない。#630統合後の差分ブランチで `npm run build` 成功、1,149/1,149テスト、1,038 URL、比較仕様3,148件、孤立0、監査エラー・警告0。PR全CIまでは未統合として扱う。
- 第3弾失敗run `47932054059` の固定源は `93b`／選定`4b`、Worker `97051d5`。Wranglerは383アセットを新規アップロードし826を再利用、約23秒後の661経路全HTTP検査では5選定記事のみ404、残656経路・画像364・フォントは正常。自動切り戻し `b11d` 後の本番461経路は正常。旧runのCloudflare応答ヘッダー・配信エッジmanifestが保存されていないため、根本原因は依然未確定とする。#612はローカルWranglerで661経路全HTTP成功と次回失敗時のヘッダー／hash／Worker保存、#629は成功5分後の独立した読み取り専用661経路監査を追加した。保護ジョブ [49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293) は当時OWNER承認待ちだったが現在は取消済み。新run 49162104678 がOWNER承認待ちで、本番は461 URL。
- GSCの2026-12-07時点のインデックス状態を現HTTPと照合。リダイレクトエラー1件の `/voxy-70-80-90.html` は現在308で `/cars/voxy.html` へ一度だけ移動し、終点は200・live sitemap掲載・self canonical。クロール済み未登録4件のうち `/favicon.ico` は200だがsitemap外、`/parking-height-1550-compact-hybrid.html`、`/serena-c28-2026-black-edition.html`、`/roomy-tank-thor-justy.html` はいずれも現HTTP200・live 461 sitemap内・self canonical・noindexなし。過去のGSC分類だけから現行配信障害とは判断しない。

## 追記：仕様の開発本線統合と出典境界
- #633 は2015年スペーシア カスタム8仕様を4系統CI成功後に `a781653dddd540573869d23f5cf0c5cd152d2e69` へ統合し、比較仕様3,148件。#634 の未公開画像境界監査は `7c18d3b4c22aaf41918e0f4007572e0ce787c8b7` に統合。#635 のMK94S対MK54S購入判断1記事は `705e9b3459ce551608120673723e037ab26eaf2e` に統合し、開発候補1,039 URL。
- #636 は2025年1月ソリオ バンディットHYBRID MVのFF／4WD 2仕様をスズキ発売資料と同日付販売会社価格表で照合。ローカル1,150テスト、候補1,038 URL（#635統合前の検査）、仕様3,150件、孤立0、監査エラー・警告0、画像境界監査成功。4系統CI成功、最新#635との競合0を確認して `9c2ead39358e171f13bfa77e6cc71ed977ea27c3` に統合した。統合後の開発候補は1,039 URL、比較仕様3,150件。開始時3,116件からの仕様追加は+34件。2020／2025年の別年式、標準ソリオ／バンディットの別外観・装備系列を物理グレード単位で照合し、2017・2023年スペーシアの既登録20列は重複として追加していない。
- この追記と別の2020年12月ソリオ バンディットHYBRID MV 2仕様は、[スズキ発売表](https://www.suzuki.co.jp/release/a/2020/1125/)と[同社当時の主要諸元表](https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/208.pdf)に基づく次の差分。全CIと統合までは開発本線の3,150件に計上しない。
- 初代・2代目パジェロの型式別旧年式について三菱公式の車史とリサイクル型式一覧を再確認したが、車史は代表寸法のみで同一年式・型式・グレード・変速機の個別諸元を結べない。1999年度環境報告書は3代目V68W／V75Wの記載で、旧L／V20系の根拠にならない。一次資料を得るまで数値登録は保留し、SERENA C26 HOLDと同様に推測値を作らない。

## 追記：ソリオの駆動方式とハイブリッド方式
- 上記の2020年12月バンディットMV 2仕様は #638 の4系統CIがすべて成功し、最新本線との競合0を確認して `558631b1d44c1fe515066e7c47ece2f2d286b582` に統合。開発候補1,039 URL、公式比較仕様3,152件（開始3,116件から+36）、全テスト1,152件、孤立0、監査エラー・警告0。本番は461 URLのまま。
- 次差分は2016年11月バンディットHYBRID SV（DAA-MA46S、2WD、5AGS、JC08 32.0）と2022年12月SV（5AA-MA47S、2WD、5AGS、WLTC 22.3）の2仕様。2016年型はメーカー2017環境報告書の同グレード列で重量990kgと駆動システムを確認、型式の救援資料で寸法を照合した。2022年型の定員5名は同型式・同グレードの2024メーカー諸元表で確認するが、2022発売時の重量・寸法へは遡及しない。JC08とWLTCは別試験モードで直接差分を作らない。次差分のローカル `npm run build` は1,153/1,153テスト、1,039 URL、比較仕様3,154件、孤立0、監査エラー・警告0、画像境界正常。PRの全CIと統合までは本線の3,152件に計上しない。

## 追記：SV仕様統合後の保存境界
- #640 の2016年・2022年ソリオ バンディットHYBRID SV 2仕様は4系統CI成功後、#639統合済み本線との競合0を確認し、`494dcb1f4b53634a0f911e11b00d90c0c69ae59d` に統合。開発候補1,039 URL、比較仕様3,154件（開始3,116件から+38）、ローカル全テスト1,153件、監査エラー・警告0。本番は461 URLから変更なし。
- 2023年6月ヴェルファイアハイブリッドExecutive Lounge 7人乗りのFF／E-Four 2仕様は、トヨタ認定中古車の[FF個別表](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202306/10149472/)と[E-Four個別表](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202306/10149473/)で型式6AA-AAHH40W／45W、重量2,250／2,310kg、WLTC17.5／16.5km/L、7人・全高1,945mmを照合した。ローカルcommit `efe3c2136abdd8175c2284ab1dfb850ebfff9d50` の全buildは1,154/1,154テスト、1,039 URL、比較仕様3,156件、孤立0、監査エラー・警告0、画像境界正常。実行環境がofflineとなった後、同じ4ファイルをGitHub connectorでdraft PR [#641](https://github.com/Nandemo-lab/car-evolution/pull/641)（head `65b17fce722a3e8f32d84a42b305f781512482a4`）へ再構成した。4系統CIがすべて成功し、GitHub mergeable=true・差分4ファイルを確認後、開発本線 `4440b84e74f119efe7b63395dded67a500812c0c` へ統合。開発候補1,039 URL、比較仕様3,156件（開始3,116件から+40）。本番461 URLは未変更。
- 別担当がメーカーPDF原本画像で10行を追加再監査。[2022年シエンタ表](https://toyota.jp/pages/contents/carlineup/archive/sienta/2022-08/pdf/sienta_main_s_202208.pdf#page=20)4行、[2016年STEP WGN表](https://www.honda.co.jp/auto-archive/stepwgn/normal/2017/common/pdf/stepwgn_spec_list.pdf#page=1)4行、[2022年セレナC28表](https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3)2行は既存仕様値と一致。日産PDFの検索抽出はe-POWER X／XV燃費列を逆に再構成したが、原本画像と[日産環境資料](https://faq2.nissan.co.jp/usr/file/attachment/61340_02.pdf)はX20.6／XV19.3km/Lで一致。誤記・追加仕様は0で、抽出テキストだけを根拠に仕様変更しない。

## 追記：カローラ クロス2025年の装備境界と重複防止
- 2025年8月発売GR SPORT（6AA-MXGH15、1,500kg、WLTC23.3km/L）と2026年7月改良後GR SPORTは同型式・同車両重量・同燃費だが、トヨタ[2025年装備表](https://toyota.jp/pages/contents/corollacross/001_p_003/pdf/corollacross_spec_202508.pdf#page=2)でBSM＋安心降車アシストと床下透過パノラミックビューモニターはメーカーオプション、[2026年沿革](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_CROSS/)ではGR SPORTに標準設定。中古車の装着有無を実車・書類で確認する判断差がある。2025年個別グレード票は[10158205](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_CROSS/202508/10158205/)。
- #642初回headは新規行で同じ個別票を重複登録し、Content candidate integrityの対象テストで同一source2件を検出（全1,155件中1件失敗）。`src/phase5-catalog-specs.js` に既登録 `catalog-202508-10158205` があるため新規行を完全撤回し、その既存行に2025年メーカーオプション条件だけ追記。修正head `a6a4ade9149f5185a5d6ff84ca40198172704534` で4系統CI全成功、競合0を確認し、開発本線 `20977f6694f8809979399bee05c52d7cdbe5d665` へ統合した。開発候補1,039 URL、比較仕様3,156件（開始3,116件から+40）で変化なし。本番461 URLで変化なし。以後の重複照合は `compare-selection.js` の直書き行に加え、全phase catalog moduleを検索する。

## 追記：第3弾失敗ログの個別アセット証拠（2026-12-14再照合）
- [失敗run 47932054059 の deploy job](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059) は固定ソース `93b7bf20dbf4048979774110070f5df0f81db896` と選定 `4bffe3a54c59919d4543da112962942e5e7190b3` から661 URLを包装。隔離ブラウザは661 URL・後回し334 URLで失敗0。Wrangler 4.169.0は1,265ファイルを読み、383の新規・変更アセットをアップロードし、Worker version `97051d5e-7d3a-4302-a6eb-6f4812d72ea6` を作成した。切り戻し直前のログでは同versionが100%配信となっていた。
- Wranglerの変更アセット表示には、404になった5件のうち `/legacy-bl-2005-20gt-vs-specb-at-tire.html` と `/alphard-20-2008-350g-vs-l-ff-seven-roof.html` の2件が明記される。残り3件はWranglerが変更一覧を省略したため、個別のアップロード／再利用の区別をログから確認できない。「383件成功」を「5件すべての配信manifest収録成功」と読み替えない。
- 新Worker配信約23秒後の実HTTP検査で本番サイトマップ661件中5記事が404、他656件と承認画像364件・フォント3件は通過。旧Worker `b11d79b3-ac18-466e-85e6-d66fcc258fa4` へ自動切り戻した後、461 URL検査は成功した。
- 当時の検査は404のHTTP statusとcanonicalの失敗のみ記録し、応答本文hash、`CF-Ray`／`CF-Cache-Status`／`Age`等のヘッダー、配信POP、配信中Workerと個別アセットmanifestの対応を保存していない。したがって、エッジ更新の伝播、404キャッシュ、アセットmanifest、個別ルーティングのいずれも確定原因ではない。Wranglerの `No targets deployed` 表示だけを原因と扱わない。
- #612 は隔離Wrangler runtimeで661 URL全HTTPを検査し、次回失敗時に5件のヘッダー・本文／包装hash・active Workerを切り戻し前に記録する。#629 は公開後に独立して661 URL全量を再検査する。いずれも今回の過去ログに欠けた証拠を遡って作るものではない。[新たな保護run 49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293) は当時OWNER承認待ちだったが現在は取消済みで、新run 49162104678 が保護環境で待機中。現本番461 URL。承認または再配信の結果を未実施のまま成功と記録しない。

## 追記：個別公式諸元URLの全件重複防止とフォレスター統合（2026-12-14）
- 2026年RAV4 PHEV GR SPORTの個別トヨタ票 `10162154` は、調査中の新規候補PR #645と既存 `src/phase12-toyota-more-specs.js` の両方に現れた。登録済み行を確認して[#645](https://github.com/Nandemo-lab/car-evolution/pull/645)を閉鎖・未統合。新規仕様件数は0。既存行のWLTC値は原本諸元表との列対応を追加照合できず、今回追補しない。
- [#647](https://github.com/Nandemo-lab/car-evolution/pull/647) で `npm run audit:spec-source-ids` を追加し、全車種・全世代の登録仕様からトヨタ認定中古車の個別グレードURLとSUBARU U-Car `cat_id` を正規化して重複検出する。末尾スラッシュや `baitai=iphone` などのクエリ差も同じ票と判定。共通メーカーPDFの複数グレード列は対象外であり、全仕様の物理グレード重複を無条件に網羅したとは主張しない。Content candidate integrity の全build前に自動実行する。
- 初回CIは既存の2002年2月FORESTER XT 4AT AWD `cat_id=4502592` を、phase11簡略行とphase19詳細行で二重登録していた実欠陥を検出。メーカー[個別諸元票](https://ucar.subaru.jp/php/catalog/grade.php?cat_id=4502592) と両行のSG5型式・寸法・重量・駆動・変速機が一致。半径5.3m・旧10・15モード燃費13.0km/Lを持つphase19行を保持し、phase11行を削除した。旧 `leftGrade`/`rightGrade` IDを含む共有比較URLは読み取り時だけ正規IDへ移し、新規リンクは正規IDで生成。2002年X20対XTの購入ガイドの固定ID、HTML公式URL、表示値も正規行へ変更して記事の実出力テストを追加。
- 初回修正CIで固定記事の旧IDとslug未設定のテストfixtureに起因する失敗を修正し、最終HEAD `8069db0ed8746a623c2cf4e85b268734ab3752c3` は「Content candidate integrity」「Phase N staged browser gate」「Candidate mobile check」「Adopted TOP design regression」の4系統が全成功。最新devの別PR #646と変更ファイル競合なし、GitHub mergeable=true確認後、開発本線 `392d1fb2bd5ab0d8b559dc627f33c676879e351c` に統合。比較仕様は **3,155件**（開始3,116件から純増39件、#647で実重複1件削除）、開発候補 **1,039 URL**、本番 **461 URL**。保護配信ジョブはOWNER承認待ちで、本番変更は未実施。

## 追記：RAV4 PHEV GR SPORTの2026年WLTC公表値と用途分離
- トヨタ[2026年3月RAV4 GRスポーツ個別票10162154](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202603/10162154/) は、6LA-AXAP64・4WD・1,990kg・全長4,645/全幅1,880/全高1,685mmと、**WLTCモード燃費21.5km/L**を同じ票に明記。抽出列の曖昧なPDFや未記載のPHEV測定内訳を根拠にしない。
- [#651](https://github.com/Nandemo-lab/car-evolution/pull/651) で既存 `src/phase12-toyota-more-specs.js` の同じ公式ID行へ専用 `phevWltcFuelEconomy` を追補。一般 `fuelEconomy` は設定せず、HEVとの自動燃費差・共通燃料単価の費用試算に混ぜない。比較画面はPHEVセルを「公式WLTC値は下段」と案内し、別行に21.5km/Lと非計算条件を表示。対象テストは年月・型式・値・出典・非計算を確認。別担当が個別票を独立照合して事実誤記を見つけず、最終head `be014050881d803d676ed22d106334569de1648a` は4系統CI全成功、競合0でdev `afddf96392dc10882348b4e5919d7be654f00256` へ統合。**仕様+0/URL+0**、合計 **3,155仕様・1,039開発URL・461本番URL**。本番配信のOWNER承認待ちは継続。

## 追記：失敗runの証拠ZIPを期限前に回収（2026-12-14）

- 失敗run [47932054059](https://github.com/Nandemo-lab/car-evolution/actions/runs/47932054059) の `carvista-wave3-evidence`（ID `16111471433`、ZIP 6,212 bytes、GitHub API失効予定 **2026-12-15 07:24 JST**）は、ローカル実行環境がoffline/gateway 502で展開できなかった。読み取り専用の[#660](https://github.com/Nandemo-lab/car-evolution/pull/660) をmain `4599056a56aa9d4deac4ce4a37b5ae2714d34b55`へ統合してGitHub Actions runner上で回収。[run 49158291707](https://github.com/Nandemo-lab/car-evolution/actions/runs/49158291707) は成功、ダウンロードされたZIPのGitHub表示digestは `sha256:ea04ca9061a2bfd2ab67a5f144c51ae6bb7d44c5a6ca4339de99a370f18b3ec4`。許可した項目のみ記録した[後継artifact 16694732252](https://github.com/Nandemo-lab/car-evolution/actions/runs/49158291707/artifacts/16694732252) は2026-12-21 05:14 JSTまで保存予定。
- 展開された収録ファイルは **`new-indexing-urls.txt`（12,382 bytes）と `release-diff.json`（13,904 bytes）の2件のみ**。両方に当時404となった5記事の正確なパスが全件含まれる。固定ソース `93b7bf20dbf4048979774110070f5df0f81db896` の `scripts/release-diff.mjs` は前者を `indexingQueue`（追加URLの一覧）から、後者を `previousUrlCount,candidateUrlCount,newUrlCount,indexingQueue,removed` の5キーから作る。これで5件が公開選定リストに載った証拠は増えたが、エッジ配信成功を証明しない。
- 収録2ファイルには**当時の5件のHTTP応答status/headers、`CF-Ray`による配信POP、`CF-Cache-Status`、本文hash、Workerと個別asset manifestの対応、アセットhashは保存されていない**。失敗ジョブログではWranglerのアップロード一覧に2記事だけ明記、3記事は一覧省略。この現存証拠から404のキャッシュ・配信伝播・asset manifest・URL処理のどれが根本原因か断定できない。
- 修正済み第三弾の**隔離**Wrangler Asset Runtime全661経路HTTPは [run 49131378312](https://github.com/Nandemo-lab/car-evolution/actions/runs/49131378312)／job `151135063411` で成功。一方、修正済み**本番**保護run [49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293) は当時 `waiting`／結論なしだったが2026-12-14に取消し、本番前後のHTTPステップは未実行。後続の新run 49162104678 も保護環境で待機中。#652の5分後監査と#657の第5弾856件ゲートで修正した選定順序誤判定を、この過去5件404の原因と混同しない。次のOWNER承認判断では固定SHA、現在の461 Worker、全661の隔離検査と切り戻し、失敗時のヘッダー・hash・POP証拠保存を確認する。保護環境は迂回せず、未成功を公開済みと記録しない。


## 追記：トヨタ個別票に基づく既存グレード燃料条件とPHEV表示（2026-12-14）

- [#655](https://github.com/Nandemo-lab/car-evolution/pull/655) は既存の2023年6月ヴェルファイア Z PremierガソリンFFのトヨタ[個別票10149476](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE/202306/10149476/) が指定する無鉛プレミアムに表記を訂正。既存ハイブリッドZ Premierの[個別票10149474](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_HYBRID/202306/10149474/) はレギュラー。共通燃料単価フォームでの誤比較を止め、既存の5年費用購入ガイドは年10,000kmと仮定単価プレミアム190円/L・レギュラー170円/L、ガソリン10.3km/L・HEV17.7km/Lで1年の丸め済み差88,421円・5年を丸め済み年間差×5の442,105円と明記。単価は市況や将来価格ではない。生成HTML一致・計算式の回帰を修正し、最終HEAD `fa826088e11ec5ff801b56f3b07f1f755876755e` の4系統CIが成功、dev `48b99500a5a72d78c17c6c1abe1ef137551d5eec` に統合。**既存記事改善1/仕様+0/URL+0**。
- 調査中の2025年1月ヴェルファイアPHEV Executive Lounge・6人乗りトヨタ個別票 `10155726` は、既存 `src/phase11-toyota-fifth-specs.js` に登録済みで、[#662](https://github.com/Nandemo-lab/car-evolution/pull/662) の全カタログ公式source ID事前検査が実重複を検出。**#662は閉鎖・未統合、新規+0**。[#663](https://github.com/Nandemo-lab/car-evolution/pull/663) は既存行へ同票に記載のWLTC16.7km/LだけをPHEV専用 `phevWltcFuelEconomy` として追補し、汎用 `fuelEconomy` 未定義、HEV燃費差・燃料費推計から除外する対象テストを追加。4系統CI成功後dev `b45e610cc96964928b470cf01ed16eaf7733f8e0` に統合。**仕様+0/URL+0**。
- [#668](https://github.com/Nandemo-lab/car-evolution/pull/668) は同じ保存済みphase11の2025年1月アルファードPHEV Executive Lounge・6人乗り `6LA-AAHP45W` のトヨタ[個別票10155736](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_PHEV/202501/10155736/)を再照合。既存行にのみWLTC16.7km/LのPHEV専用欄を追加し、HEVと同単価費用比較しない回帰テストを置く。**仕様+0/URL+0**。最終HEAD `377238586dcfba96f706b0eca0858317c34f0925` で4系統CI全成功、他変更は引き継ぎ文書のみで競合なし、dev `92f593f3e00530ce2a3484092a5462f68cd58a0a` へ統合。
- 現時点の確認済み開発本線の公式比較仕様 **3,155件**（開始3,116から純増39、2002年フォレスター実重複1件を削除）。第3弾保護環境の本番公開はOWNER承認待ちで、現本番461 URL。

## 注意：第3弾旧保護runは承認・rerunしない（2026-12-14）

- 取消済みの旧[run 49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293) は当時のworkflow固定SHA `5dc2e382` を実行する。旧workflowの失敗診断は1回最大150秒×4回と最終3分を費やす余地があり、job制限65分超過時に自動rollbackまで到達しない残余リスクがある。保護環境承認や旧runのrerunは**行わない**。
- 改善した[#665](https://github.com/Nandemo-lab/car-evolution/pull/665) はmain `437e4b517f2adfa23ffacaa9cdee9b4de711f2cb` に統合済み。旧runへは遡及適用されない。独立レビューとCI後の[#669](https://github.com/Nandemo-lab/car-evolution/pull/669) が旧runをcancelし、新しい保護ジョブ [49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678) を固定SHA `e4138f0ee19963ea64b2f2e8fec404fdb2f0950f` で作成。書込権限の一時workflowは[#671](https://github.com/Nandemo-lab/car-evolution/pull/671)で削除。本番公開成功は未確認で461 URLのまま。

## 2026-12-14 午前：旧保護run取消・新承認待ちrunと後続公開条件（最新）

- 今夜の開始時点（公式比較仕様PR #611の統合前）の開発本線実SHAは `ab723d91fea7eb2ea4639c04a361102283b3a702`（候補1,036 URL／公式比較仕様3,116）、mainは `137aa362b3bf6d0c206fa358abe99fc55c710a9d`。この数値を生成した最終コンテンツ固定SHAは `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4` で、開発branch tipとは異なる。現main `4370a2f1640977a363096f45f29060f236928f5f` と新保護run自身の凍結SHA `e4138f0ee19963ea64b2f2e8fec404fdb2f0950f` も別物。


- [一度限りの自動整理run 49162061967](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162061967) は `completed/success`。旧[49132327293](https://github.com/Nandemo-lab/car-evolution/actions/runs/49132327293) は固定旧SHA `5dc2e3826c025975490535def04a67a714f6124b` のまま `completed/cancelled`。新[第3弾run 49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678) は固定main SHA `e4138f0ee19963ea64b2f2e8fec404fdb2f0950f`、`waiting`／結論なし、保護環境 `carvista-production` のOWNER承認待ち。旧ジョブを承認・rerunしない。新ジョブを承認するかはOWNER判断で、保護環境を迂回しない。
- #665 は新ジョブ内で全661 URL・画像364を実HTTP検査し、1件の404でも時間制限付き診断から切り戻す。保護ジョブはまだ承認されておらず**本番661のHTTP検査も配信も未実施**。ローカルWranglerの**隔離**全661 HTTP成功は[49131378312](https://github.com/Nandemo-lab/car-evolution/actions/runs/49131378312)／job `151135063411` で確認済み。新診断/切り戻しのCIは[49159927600](https://github.com/Nandemo-lab/car-evolution/actions/runs/49159927600)、Mobile [49159927611](https://github.com/Nandemo-lab/car-evolution/actions/runs/49159927611) 成功。一度限りの `actions:write` workflow/scriptは[#671](https://github.com/Nandemo-lab/car-evolution/pull/671)でmain `2e7dbcc8eef1f199727df3624ec20d580945b474` から削除。削除後も新ジョブの凍結SHAは変わらない。
- 追加の一次照合では5記事すべて固定源 `93b7bf20...` の静的生成ルートに小文字綴りのHTMLが存在（約26.98–27.46KB）、固定選定200に含まれ、deferred・redirect対象外。候補生成欠落・URL綴りの仮説はこの固定源では支持されない。失敗Wranglerログは新規・変更383アセットのうち**表示が先頭100件で打切り**、5記事中2件のupload表示だけ確認、残り3件のupload／reuseは判定不能。旧失敗時の配信edge原因はなお未確定。再発時には(1)失敗5記事のCF-Ray/POP/cache状態・active Worker版・HTTP status／本文hash、(2)旧新Worker versionのasset inventoryにおける当該パスとhashを突合する。新配信前の隔離全量成功を配信edge成功と同一視しない。\n- 第3弾成功の5分後に全661を読み取り再監査するworkflowは旧取消runに固定されていたため、[#674](https://github.com/Nandemo-lab/car-evolution/pull/674)で新run `49162104678`／SHA `e4138f0` に再固定し、固定条件の回帰テストも更新。専用CIとMobile成功後main `4370a2f1640977a363096f45f29060f236928f5f` に統合。保護runがsuccessになるまで実監査未起動。\n- 過去404の失敗run `47932054059` の回収ZIPは `release-diff.json` と `new-indexing-urls.txt` のみで、対象5件はいずれも選定記録に存在。失敗応答の `CF-Ray`／POP／headers、該当asset hash、実エッジ版の証拠を含まず、404機序は**未確定**。#612/#629と#665は次回の証拠を保存する修正であり、過去原因を確定した修正ではない。現本番サイトマップは一度限りの実行時に461件を検証済み、最新のactive Worker版はこの公開前チェックでは認証付き再照合できず、保護ジョブ内で固定期待値 `b11d79b3-ac18-466e-85e6-d66fcc258fa4` と照合する。
- 第4弾856：mainの[#672](https://github.com/Nandemo-lab/car-evolution/pull/672)で旧取消run固定を新run `49162104678` とSHA `e4138f0` に更新（main `7c59ae9f2b519e4a3274b193f492a3c5314eca83`）。固定候補源 `40c45197353abae230e0759cb54047fff115a7e8`、選定 `a1d5ce8b03e3fda1d01ab2b642785d43cb628451`、隔離候補CI [47871890840](https://github.com/Nandemo-lab/car-evolution/actions/runs/47871890840) 成功。**第3弾の新runがcompleted/successかつ本番661の全件HTTPが成功し、active 661 Workerを記録するまで第4弾はdispatch・承認しない**。第3弾失敗時は固定成功run IDを再審査し、別PRで更新が必要。
- 第5弾1000：固定源 `b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4`、選定 `2a4205ff85c75faaf079b2e64dd885635b2bc87d`、隔離候補CI [49131562312](https://github.com/Nandemo-lab/car-evolution/actions/runs/49131562312) 成功。**第4弾856の本番成功run IDとactive 856 Worker確認後のみ**保護dispatchが許される。第6弾1150は現開発候補1,039 URLから不足しており、公開候補・隔離全量検査とも未完成。数合わせはしない。
- 開発本線の最新[#670](https://github.com/Nandemo-lab/car-evolution/pull/670)は費用ガイド生成器に `fuelCostEligibility` を適用し、ヴェルファイア2023ガソリンのプレミアムとHEVのレギュラーを共通燃料単価で誤比較する記事生成を拒否。既存7記事のHTML/数値一致、Content 1,162テスト成功。開発統合SHA `b2a19fbcc68ba00b2ab87fb68cb6c19927e17e79`、仕様+0、URL+0。現開発1,039 URL／公式比較仕様3,155件、本番461 URL。

朝の最優先操作は、新[第3弾保護ジョブ 49162104678](https://github.com/Nandemo-lab/car-evolution/actions/runs/49162104678) の固定SHA・差分・失敗時切り戻しをレビューし、OWNERが承認判断すること。承認後も全661の本番HTTP結果と切り戻し結果を確認するまで第4弾へ進めない。

## 追加調査：失敗Worker版の静的アセット一覧APIと権限境界（2026-12-14）

- 失敗時のWranglerログに表示されたWorker版は `97051d5e-7d3a-4302-a6eb-6f4812d72ea6`。Cloudflare[Workers静的アセットの説明](https://developers.cloudflare.com/workers/static-assets/)は、版ごとに要求パスをファイルへ結ぶmanifestが存在し、その版にパスがない場合は返却が失敗し得ると説明する。ただし、この一般的な仕組みを今回の5件404の確定原因と扱わない。
- Cloudflare[Assets API一覧](https://developers.cloudflare.com/api/workers/assets/upload/)はアセットuploadとupload-session作成の**POST 2件**のみを掲載。公開された読み取り専用APIに「既存Worker版の全path/hash manifestをGETする」endpointは見当たらない。[Direct Uploads](https://developers.cloudflare.com/workers/static-assets/direct-upload/)は登録時に全path・個別hashをPOSTし、既存アセットを再利用しても新しい版のmanifestへそのパスを含める必要があると記す。照会目的のupload-session POSTは状態変更を伴うため、今回実施しない。
- Cloudflare[Get Worker Version API](https://developers.cloudflare.com/api/workers/versions/methods/get/)の**GET返却 `assets`** は公開schema上 `config` と機密扱いの `jwt` の2属性で、個別path/hashを返さない。同じページの `asset_manifest_sha256` はTerraform **作成用Resource** の任意入力欄に現れ、GETのReturns／read-only Data sourceには現れない。これを「失敗版のmanifest hashを取得した」と解釈しない。GET版メタデータで版URLなどを確認する余地はあるが、それだけでは5件のasset在庫を立証できない。
- 既存 `CARVISTA_CF_READ_TOKEN` はGitHubの `carvista-zone-read` 保護環境でDNS/zone取得に使用し、Worker版GETに必要な `Workers Content Read-Only` 等の権限は未確認。別の `CARVISTA_CF_DEPLOY_TOKEN` は `carvista-production` 保護環境内でのみ使う。OWNER承認のない保護環境や追加権限を迂回せず、**失敗版／現行版のGETも実施していない**。版URLによる個別GETは有効化と正確なURLが確認できれば補助的な経路検査にはなるが、manifest全path/hashの取得とは異なる。今後も404機序は未確定として、失敗時ヘッダー・Worker版・本文hashおよび配信前に保存する固定manifestを照合する。


## 追記：2026年プリウスPHEVの既登録WLTC値を専用欄へ分離（2026-12-14）

- 既存 `src/phase-r-prius-sienta-2026-specs.js` の2026年7月プリウスPHEV G（[トヨタ個別票10163994](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202607/10163994/)）とZ（[同10163992](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202607/10163992/)）は、いずれも6LA-MXWH61・FF・WLTC 25.9km/Lで、車重のみそれぞれ1,560/1,570kg。票と既存の行を別々に照合した。新たな2仕様を登録したのではなく、**既存の2行を修正**した。
- 修正前はこの25.9を汎用 `fuelEconomy` に置いていたため、同時期HEV G FFのWLTC28.4との `comparableFuelEconomy` が2.5km/Lを返し、比較画面のPHEV専用表示条件も働かず、HEV対PHEVの数値差を表示できる状態だった。購入時には充電費用等の条件が異なり、この差を費用判断の指標に使わない。
- [#676](https://github.com/Nandemo-lab/car-evolution/pull/676) でこの2行の25.9を `phevWltcFuelEconomy` 専用欄へ移動。実数値・出典・型式・年式・車重は維持。HEVとの自動燃費差は `null`、共通単価の費用試算はPHEV対象外、個別公表WLTCは比較画面の専用行へ表示する。対象回帰と全Contentテスト **1,162/1,162** 成功、「Phase N staged browser gate」「Candidate mobile check」「Adopted TOP design regression」も成功。GitHub mergeable=true clean、最新開発本線との競合なしを確認し、dev `a6d6b0708fdd29a7f7a895f3a31ca8f40eb4a7b4` に統合。
- **仕様新規+0、既存仕様修正2行、既存記事修正0、新規URL+0**。現開発候補1,039 URL・公式比較仕様3,155件・本番461 URL。第3弾新保護ジョブはOWNER判断待ちで、過去5件404の根本原因は未確定。本番・main・広告設定はこの変更で触っていない。

## 追記：2026年11月改良RAV4 Adventureの公式個別仕様（2026-12-14）

- [トヨタ2026年11月個別票10165499](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202611/10165499/)は、6AA-AXAN64・4WD・5人、全長4,620×全幅1,880×全高1,680mm、ホイールベース2,690mm、最小回転半径5.7m、車重1,710kg、A25A-FXS 2,487cc・無鉛レギュラー・電気式CVT、WLTC22.9km/Lの2026年11月Adventureを個別に示す。[2025年12月Adventure個別票10161353](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202512/10161353/)では型式・主要寸法・重量・WLTCは同じ。新しい数値性能があると扱わない。
- [トヨタ2026年11月2日の一部改良発表](https://global.toyota/jp/newsroom/toyota/44936457.html)とトヨタ公式車種一覧でマルチテレインセレクト新設の年次装備差を確認。2025年12月の個体へ新装備を転用せず、2026年11月版の車検証・装備を照合する購入判断に限定。検索実測では /rav4-50-vs-60.html は28日4クリック/728表示で、50系・60系の寸法検索も確認済み。検索順位向上・収益増加は未測定。
- [#678](https://github.com/Nandemo-lab/car-evolution/pull/678) は src/phase12-toyota-more-specs.js にこの実グレード **1行** と対象テストを追加。候補調査は名称にRAV4を含むphase moduleと主要2026 moduleに限定し、「全moduleを手作業で調査済み」と主張しない。CIで実際に**全3,156行**の公式個別source ID事前検査を行い、distinct 1,921・duplicates 0。Contentテスト **1,162/1,162** とステージブラウザ・TOP回帰・モバイルの4系統が成功。GitHub mergeable=true clean／当時最新devと競合なしを確認し、dev SHA 85e0cfe9b46d37aeb3b44cfc15d5368863955607 に統合。**新規公式比較仕様+1（累計3,156、開始3,116から純増40）／新規記事URL+0（開発候補1,039）／本番公開+0（461のまま）**。第3弾の404根本原因と保護承認判断は未解決。本PRによるmain・本番・広告設定変更はない。
