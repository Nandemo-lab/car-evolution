# CarVista 専属Work 引き継ぎ（2026-12-16 JST）

## 固定点
- 開発本線 `codex/phase-n-cont-integrated-20261204`、直近のコンテンツ統合head `c9979f6a225787d4e747300573ac5a1197f0e8c9`。候補1,039 URL、公式比較仕様3,169件（再集計未実施）。旧Work同時書込は未確認。変更は隔離ブランチで扱う。
- 本番**1,010 URL**。[OWNER承認済みrun 49726456829](https://github.com/Nandemo-lab/car-evolution/actions/runs/49726456829) completed/success。source `60ed3d828cc8e270ec90e876da65a7dd820b97ca`、選定 `81921f0f6cfeed41ecccc94a3b734b71d4e06320`、新Worker `c6f8e03b-87bc-4813-8032-2c9c023379bc`、path SHA256 `99bbd3b0cf2c9ce6819fc18d0f635726f140a2e0b271efe43a852c7bbc41ae6e`。
- 旧1,000 URL全保全・新規10・削除0。前後全件HTTP200/self canonical、画像364・フォント3エラー0、ブラウザ1,010件、保留29件404、広告6枠、追加10件の375/390/430px検査成功。初回成功、切り戻し未実行。RAV4、STEP WGN、VOXYおよび広告クリック計測は先行の同数更新で配信済み。GA4の専用広告クリックイベント受信は期間指定のイベント一覧で未確認（計測実クリック未実施）。
- 第3弾5件404・第5弾初回Sienta404は再現せず、失敗時の元応答証拠不足で根因未確定。異常応答保存、有限再検査、旧Worker自動切り戻しを維持。

## 進行中と次操作
1. 隔離 `codex/phase-t-1010-production-baseline-20261216` に本番baseline、packager、歴史的公開CI、回帰テストを更新済み。[PR #723](https://github.com/Nandemo-lab/car-evolution/pull/723)は5/5 CI成功後、`9150ca8f05ced3b9f1f6e47f6b97045ee7d3dad0`で統合済み。保護ジョブの再実行は不要。
2. 残29 URLはHOLD5、検索意図重複1、個別根拠ゲート未達23。[PR #724](https://github.com/Nandemo-lab/car-evolution/pull/724)は4/4 CI成功後、`799fa8fc37f5153527ce16df33b414c5161c5344`で統合。ノア90系4WDの記事と生成HTMLをトヨタ2022年公式諸元に基づき改善したが公開は保留。`docs/operations/phase-t-1010-candidates.json`を起点に、事実と出典の改善後のみ隔離検証と追加公開候補へ。品質基準を緩和しない。[PR #680](https://github.com/Nandemo-lab/car-evolution/pull/680)は未統合で重複確認が必要。
3. GSC/GA4実測は下記。AdSense/A8の報酬は未取得。買取専用イベント1件は12/16にGA4リアルタイムで受信を確認。AdSense管理画面でCarVistaは「要確認」、理由「有用性の低いコンテンツ」および「サイトの所有権を確認してください」。指定ads.txt行は既存公開設定と一致。再審査は未依頼（OWNER承認が必要）。GoogleログインはOWNERが実施済み。GSC Wizardはsubscription_required（再試行・課金しない）。正規Gmail通知では11/19のCarVista AdSense不承認が最新で詳細理由は管理画面未取得。11/28カーネクスト、11/30ガリバー在庫照会の提携承認、12/12ソコカラ申請解除。現在の報酬条件と成果は管理画面未取得。

## 検索・利用実測（2026-12-16取得）
- GSC https://carvista.jp/：7日（12/8–14）220クリック・7,373表示・CTR3.0%・平均順位9.5（前7日124・5,503・2.3%・8.8）、28日（11/17–12/14）508・約1.82万・2.8%・8.7（前28日118・3,792・3.1%・8.2）、3か月（9/15–12/14）676・約2.34万・2.9%・8.9（前3か月27・1,115・2.4%・19.3）。28日上位はノア車種80/898、VOXY62/868クリック/表示。ヴェゼル車種11/535・CTR2.1%・順位8.2、RU/RVと型式の検索意図を確認。指標はGSC画面の丸め値。
- GSCインデックス：登録済み459、未登録944。うち901は比較・見積ツールのクエリ付きURLが正規URLへ集約された「適切なcanonical」例。404は37で保留候補を含む。残件の公開リスト照合は未完了。/sitemap.xmlは12/16に再送信し、GSCで成功・最終読込12/16・検出1,010ページを実確認。登録459は公開1,010の即時インデックス数ではない。
- GA4 CarVista：7日（12/9–15）page_view 540・総ユーザー385・session_start 421（前7日431・271・324）、28日（11/18–12/15）page_view 1,609・総ユーザー1,000（前28日741・285）、90日（9/17–12/15）page_view 3,041・総ユーザー1,407（前90日424・90）。12/16本日途中はpage_view 26・総ユーザー25、専用広告クリックイベントは一覧に未表示。通常のclickイベントとは区別する。GA4ホームのカード値はイベントレポート値と不一致のため採用せず、イベントレポートの期間指定値を記録。GA4収益¥0表示はA8/AdSense報酬の確認値ではない。
- AdSense所有権照合（12/16）：管理画面の対象 `carvista.jp`/`pub-7907331904833321` と、本番TOP・ヴェゼル車種・比較記事の `google-adsense-account=ca-pub-7907331904833321`、公開 `/ads.txt` の指定行は一致。管理画面はなお「要確認」、ads.txt状態「不明」、支払情報追加・サイト接続の警告あり。所有権確認完了とは扱わず、再審査申請もしない。公開前の全sitemapページを検査するownership gateを隔離PRに追加。
- 品質監査CIは開発候補1,034ページ、失敗0・回答重複0。ただし本番1,010と対象が異なり、最短ページは約900文字で画像なしの例外が多数。公開済みヴェゼルRS駐車判断（約915文字）へHonda公式2025年発売資料に基づく入庫可否と総支払比較の三段階手順を追加。AdSense承認効果は未検証。[PR #726](https://github.com/Nandemo-lab/car-evolution/pull/726)で生成1,039ページのownership gate・ガイド改善・引き継ぎを4/4 CI成功後 `a8c0cf97a96645a63fbb534a528a891d548ad06d` に統合。本番反映は未実施。
- 次：GSCの高表示・CTR低の既存車種ページを検索意図と内部リンクで改善。GA4で12/16に本番VOXYの承認済みカーネクスト広告を実クリックし、リアルタイムで `click_vehicle_valuation` 1件受信を確認。`usedCarSearch` は提携承認メールがある一方、正確なA8クリエイティブ・現行条件が未取得でコード上 `enabled:false`、実クリック検証不可。A8は12/8から新ログイン方式。新方式のメール/パスワード欄への安全な認証試行1回が拒否され、管理画面未アクセス。移行済みか・正しいログイン用メールアドレスかはOWNER確認が必要。成果との突合、期間別の広告クリック実数・確定報酬・維持費・純利益は未取得。[PR #725](https://github.com/Nandemo-lab/car-evolution/pull/725)はGSC実測（ヴェゼル車種ページ11クリック/535表示、CTR2.1%、順位8.2）に基づくタイトル・説明改善。4/4 CI成功後 `76976be6b7977fcbd7142cc50247e509e7119b2c` で統合済み。本番反映には別途保護同数更新とOWNER承認が必要。

## 直近の改善と収益確認
- [PR #729](https://github.com/Nandemo-lab/car-evolution/pull/729)：GSCでN-BOX JF1前後期記事が28日18クリック/571表示/CTR3.2%/順位7.3（前28日7/334/2.1%/7.5）。Customを含むクエリを確認し、標準車の比較画像でCustomを判定しない手順と、公開済み2015年標準G・L対Customガイドへの内部リンクを追加。Honda公式2015年改良発表に整合。初回CIは関連カード件数を3に固定したテストで失敗し、件数連動と実リンク検査に修正。再CI4/4成功後、開発本線 `c9979f6a225787d4e747300573ac5a1197f0e8c9` に統合。本番未反映（先行同数更新の固定sourceには含まれない）。
- AdSense管理画面のCarVistaは12/16夕方も「要確認／有用性の低いコンテンツ」、ads.txt状態「不明」。審査再申請は未実施。AdSenseアカウント全体の直近7日レポートは推定収益0円・ページビュー0・広告クリック0（CarVista単体の報酬とは区別）。A8の発生・確定報酬と費用は未取得。
- 月3万円純利益の仮定試算：費用0円、1成約報酬5,000円、広告クリック→成約5%、ユーザー→広告クリック2%なら6成約・120クリック・6,000ユーザー/月。報酬1万円なら3成約・60クリック・3,000ユーザー/月。いずれも未確認の条件で、現行28日GA4総ユーザー1,000との差を示すだけ。現状収益・不足額・必要流入の確定値はA8成果と運用費確認後に算定する。

- GSCインデックス404一覧37件は最終更新12/11、表示された最終クロールは12/6–12/12。固定1,010公開リストと照合すると33件は現在公開済み、2件は品質保留中、残る2件は旧 `/voxy-generations.html` と不審な `/upload/*.m3u8`。この37件を現行404と断定しない。公開済み33件は12/16の本番全件HTTP検査に合格済みで、GSCの再クロール後に再分類する。保留URLへ無理に転送しない。

## 隔週公式調査（2026-12-16確認）
- [Trend Radar](https://github.com/Nandemo-lab/car-evolution/actions/workflows/trend-radar.yml) はactive。12/9の定期run [48203591898](https://github.com/Nandemo-lab/car-evolution/actions/runs/48203591898) は公式ソース取得エラー0・候補3件のIssue生成に成功。12/16の定期run [49743151496](https://github.com/Nandemo-lab/car-evolution/actions/runs/49743151496) は成功だが隔週gateで調査スキップ。次の予定は12/23水曜00:17 JST（GitHub Actionsの実起動は遅延し得る）。
- 現状は公式発表から候補Issueまで。**諸元・価格の照合、既存記事/比較表/DBの更新、新車ページ生成、品質テスト、本番反映は自動化されていない**。候補Issueには二輪・非車両・海外市場案件が混入した。[PR #730](https://github.com/Nandemo-lab/car-evolution/pull/730) はJST隔週境界、車両候補フィルタ、候補0件でも実行証拠保存を修正するmain向け隔離PR。対象テスト3/3・PRスマホCI成功後、main `c43e4b70adb311891bc60f0cc5da84fb0264a577` に統合済み。次回の12/23定期実行で修正後の実稼働を再確認。公開環境への自動配信権限は与えない。後続は公式変更の人手照合→既存コンテンツ差分のレビュー可能なPR→CI→保護環境OWNER承認で段階設計する。
- GSC「クロール済み・未登録」3件は12/11時点の古い分類：`/favicon.ico`、公開済み`/serena-c28-2026-black-edition.html`、`/roomy-tank-thor-justy.html`。記事2件は現行配信/本文を確認し、重大な現行不具合の証拠なし。12/16 sitemap読込後の再クロール推移を見る。

## 復旧・制約
- 1010同数更新の隔離準備：[PR #727](https://github.com/Nandemo-lab/car-evolution/pull/727)で確定1,010パス/旧Worker `c6f8e03b-87bc-4813-8032-2c9c023379bc`を固定。source `4d17de4099efd30e708dcc7ad1b09d8900f643d4`にPR #725/#726を含む。隔離run [49746424750](https://github.com/Nandemo-lab/car-evolution/actions/runs/49746424750)成功：全1,010 HTTP/canonical/ブラウザ、保留29件、ads.txtと所有権タグ1,010件、広告6枠エラー0。PR本体4/4 CI成功後 `39d48bae59980985b20deefd5078f75d03f6a96b` に統合。[保護workflow PR #728](https://github.com/Nandemo-lab/car-evolution/pull/728)をmain `3f21f7f8176178504d25c0abfb65d8ea118f0023`へ統合済み。YAML構造と全17 shell stepの構文検証成功。本番更新未実施。[保護ジョブ #49748452933](https://github.com/Nandemo-lab/car-evolution/actions/runs/49748452933)をmain SHA `3f21f7f8176178504d25c0abfb65d8ea118f0023`、隔離成功run `49746424750`、旧Worker `c6f8e03b-87bc-4813-8032-2c9c023379bc`で起動。現在 `carvista-production` のOWNER承認待ち。OWNERは直接実行画面で「Review deployments」→「carvista-production」→「Approve and deploy」。承認後にジョブの配信・1,010件のHTTP/canonical/sitemap/画像/スマホ/広告導線、旧URL維持、異常時旧Workerへの切り戻しを確認し、公開SHA/Workerを更新する。承認がない限り本番Workerは旧版のまま。
- 次回の公開では現行Worker `c6f8e03b-87bc-4813-8032-2c9c023379bc`を切り戻し先として固定し、保護環境のOWNER承認、全件HTTP/canonical/画像/sitemap/ブラウザ検査を維持する。今回のrunは旧1,000 Worker `1980523a-06c2-44ab-80e2-a20865bfed5a`へのrollbackをskipした。
- Cloudflare Free/Workers Free、既存画像、SERENA C26 HOLD、カーネクスト6枠、広告一括停止、canonical/sitemap、保護環境/OWNER承認を維持。追加課金、DNS変更、保護環境迂回、他2サイト変更は禁止。GSC/GA4の期間指定値は上記実測。A8報酬、運用費、純利益は未取得。月3万円純利益までの不足額は未算定。優先はA8成果・費用の実測取得、保護同数更新後のGSC/GA4差分測定、既存購入判断導線の改善。
