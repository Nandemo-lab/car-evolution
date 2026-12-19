# CarVista OWNER操作・完了条件（2026-12-19 11時台）
対象はCarVistaのみ。本番 d1e6eb6、運用main 86257d9、未公開基点164d828、1018 URL / 64枠（Gulliver48/Carnext12/InsWeb4）/保留25。AdSense再申請・広告有効化、ログイン設定や権限変更、請求、契約、問い合わせ送信は代行していない。この手順はOWNER自身の操作用。パスワード、OTP、OAuthクライアント秘密、ADC JSON、アクセストークンはチャット・GitHub・ログへ送らない。

## 1. AdSense（スマホで可）
現場確認11:10 JST：carvista.jp「要確認」「有用性の低いコンテンツ」、ads.txt不明、最終更新11/19 12:05。所有権確認欄あり。受付済み表示なし。公開ads.txtの既存一致証拠はあるが、管理画面の承認とは別。
1. [CarVistaサイト詳細](https://adsense.google.com/adsense/u/0/pub-7907331904833321/sites/detail/url=carvista.jp) に既存アカウントで入る。他ドメインを触らない。
2. 「サイトの所有権を確認してください」を開く→「ads.txt スニペット」を選ぶ。提示される行と [実公開ads.txt](https://carvista.jp/ads.txt) の既存行が一致することを見比べる。既存行を重複追加せず、広告スクリプトも追加しない。Googleの認識が不明なら所有権確認方法画面の案内に従い、失敗した理由を記録。
3. 「ポリシー違反が見つかりました」→「有用性の低いコンテンツ」を確認。64枠版の公式仕様・比較・購入判断・独自計算、編集・プライバシー改善の公開済み証拠を確認した上で、「問題を修正しました」をOWNERが判断してチェック→「審査をリクエスト」。別のアカウント有効化タスクが阻む場合は、ホームの必須項目を確認し、支払い情報はOWNERが自身で入力判断。勝手に広告有効化しない。
4. 完了条件：carvista.jpの確認画面に受付完了、またはサイト一覧で「準備中」（審査中）等の審査進行状態、更新日時が変わったことを確認。画面の実際の表示を伝える。「準備完了」＝承認、ads.txt承認・アカウント有効化・収益実測は別。現時点いずれも未確認。
5. 承認後も現候補 src/adsense-pilot-policy.js の固定SHA+対象3URL以内+既存アフィリエイト/観測対象/保留排除+プレースホルダー実機検査条件を維持。自動広告を勝手に有効化しない。

## 2. A8（スマホで可）
1. [A8メディア管理画面](https://media-console.a8.net/) を開く。12/8以降の新ログイン画面を確認済み。「ログインID」は移行時に登録したメールアドレス（メディアIDではない）、「パスワード」は移行後のパスワード。未移行の場合のみ https://media-console.a8.net/sso-migration に進む。既存会員登録を利用し、新規会員登録しない。
2. 「このデバイスを信頼する」は30日間二段階認証省略。共有端末ではチェックを外す。自身の端末でもOWNER判断。ログインし、要求された場合はA8の正規二段階認証画面で確認コードを本人が入力。
3. 完了条件：ログインフォームではなく対象メディア管理ホームとレポート画面が開き、媒体CarVistaが選択できる。ログイン情報・確認コードは送らない。現状はログイン画面、最新レポートは未取得。ログイン後は対象メディアの案件別/日別/素材別の期間、タイムゾーン、表示/クリック/発生額/確定額を同じ期間で保存。過去14883/14882表示の定義とGA4 viewを分ける。残り5案件（MOTA/CTN/TIREHOOD/定額カルモくん/楽天Car車検）で正式な提携状態と条件を確認。
4. インズウェブの追加URL https://carvista.jp/seven-seat-compact-vs-minivan-total-budget.html を対象メディアの正式な掲載URL提出機能で必要時一回のみ提出し、受付記録を確認。旧3URL再提出なし。機能が表示されない場合は勝手に別メールを送らず保留。
5. 既存の未送信問い合わせ文案（noon-continuation.md）。合計14,883のうち14,882がカーネクストという過去値だけでは、掲載開始日/対象メディア/素材の表示定義/集計遅延/真の露出を区別できない。完全な日別・素材別比較でも説明できない場合に、A8に表示計測条件（バナー/テキスト、タグ、未読込、複数枠、重複、遅延、正常性の正規確認方法）を尋ねる。送信はOWNER承認後。実広告クリック・意図的広告表示は禁止。

## 3. 無料公式Google API（PC推奨、既存クライアント優先）
### 共通のAPI有効化（OWNER）
- [Google Cloud Console](https://console.cloud.google.com/) の上部プロジェクト選択で既存CarVista用の認証プロジェクトを選ぶ。不明/存在しない場合は勝手に新規プロジェクトや請求先を作らず確認を依頼。
- [Search Console API](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com) で対象プロジェクト名を再確認→「有効にする」（既に「管理」なら有効、再有効化不要）。同様に [Google Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com) 。請求先アカウント・有料機能・有料プランを要求されたら中止。無料枠の利用上限は既存 free-data-acquisition-20261219.md の公式リンク参照。
- 有効化しただけでは実認証でも実データ取得でもない。

### Search Console
- [対象URLプレフィックスの設定](https://search.google.com/search-console/settings?resource_id=https%3A%2F%2Fcarvista.jp%2F) →「ユーザーと権限」で実行用の既存Googleユーザーが閲覧できることを確認。OWNER自身の既存Googleユーザーなら追加不要。別の既存実行用識別子が必要な場合のみ「ユーザーを追加」→対象の正確なメールアドレス→最小の制限付き権限から確認、API/Inspectionで足りなければ具体的な不足権限をOWNERに提示して判断。所有者権限は新規不要。プロパティは https://carvista.jp/ （末尾スラッシュ、ドメイン型ではない）。
- OAuthスコープ https://www.googleapis.com/auth/webmasters.readonly 。Search AnalyticsとURL Inspectionは読み取り。URL Inspectionはインデックス済み状態の確認であり、登録要求やライブテストではない。
### Google Analytics
- [GA4対象プロパティ](https://analytics.google.com/analytics/web/#/a398584127p549213202/) でプロパティID 549213202 を選ぶ→管理（歯車）→プロパティの「アクセス管理」。既存対象ユーザーを確認。追加が必要なら「＋」→「ユーザーを追加」→既存実行用の正確なメールアドレス→「閲覧者」だけ指定→追加。アカウント全体/編集・管理権限は付与しない。OAuth scope https://www.googleapis.com/auth/analytics.readonly 。
### 短期認証と接続確認
- [認証情報](https://console.cloud.google.com/apis/credentials) で既存のデスクトップ用OAuthクライアントを確認。既存の承認済み認証を優先。なければOWNER自身が既存プロジェクトの「認証情報を作成」→「OAuthクライアントID」→「デスクトップアプリ」、CarVista read-only と識別できる名前。Google Auth Platformの同意画面を要求されたら既存の設定を確認し、テストユーザーはOWNERのGoogleアカウントのみ、要求スコープは上記2つだけ。新規クライアント作成・同意に迷う/請求・組織権限を求められたら停止。テスト用OAuthの認証は期限切れがあり得るため定期実行の完成とは扱わない。既存クライアント情報を第三者へ送らない。
- OWNERが管理しているローカル実行環境で、Google公式CLIを利用可能な場合に限り、既存クライアントのJSONを私有フォルダへ保存して次のコマンドを実行。実行環境に既に同スコープのADCがあれば再取得不要。クライアントJSONやADCをGit/チャットへ貼り付けない。Windows・PCのパスは実在する私有パスに変更。
```sh
gcloud auth application-default login --client-id-file="/private/existing-oauth-client.json" --scopes="https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/analytics.readonly"
```
- Google画面で対象アカウントと許可内容を確認し、読取だけ許可。既存設定に書き込み権限等が求められたら中止。認証はその実行環境内に保持され、ChatGPTクラウドやGitHub Actionsへ自動移転されない。OWNERが使用環境で操作できない場合は既存UI手動取得を維持し、別途安全な認証引継ぎを確認。
- 対象repoの現ブランチで実データ読み取りの最小プローブを実行：
```sh
node scripts/free-google-kpi.mjs --gsc-end=2026-12-17 --ga4-end=2026-12-18 --out=/private/path/new-probe.json --probe-only --adc
```
- 私有ディレクトリは実在のものに変更。ファイルは新規のみ、日付は次回確定実測に合わせる。両API retrieved、health retrieved、終了0を確認。401/403/429は既存停止条件・原因切分け、権限の無断拡大や再試行連打なし。請求プロジェクトが要求される場合は具体的な表示を確認し、勝手に請求を有効にしない。
- 次に7/28/90、ページ/検索語句、URL inspection/GA4広告イベントの取得結果を同一窓・定義で照合。既存月次KPIタスクの1/1実行で実測と通知結果を確認。実環境に認証/gcloud/ADCは未設定の既知状態、UI実測と22合格済差分は保全。実通信・実認証・定期自動実行は未完了。新規定期タスクなし。長期は承認済の安全な実行環境と短期認証を用意できた場合のみ接続、長期秘密鍵を勝手に作成しない。

公式根拠：
- https://developers.google.com/webmaster-tools/v1/how-tos/authorizing
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
- https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart
- https://cloud.google.com/docs/authentication/provide-credentials-adc
- https://cloud.google.com/sdk/gcloud/reference/auth/application-default/login
- https://support.google.com/adsense/answer/12170222

## 11時台開発・無料枠の実検査
- 公式GSC UIの28日（11/20–12/17）：581クリック、約20,900表示、2.8%、平均順位8.7。上位25ページ実測のうち観測優先例 Spacia 934表示/8クリック/0.9%/8.0、RAV4 50/60 830/5/0.6%/7.4、N-BOX hub 562/7/1.2%/7.6、CX-5 hub 425/5/1.2%/12.2、Prius hub 413/4/1.0%/13.3。直近の公開改善/観測ロックを保全し、これらのタイトルや説明文は今回再編集しない。既存N-BOX JF1 578/19/3.3%/7.3、タントLA600S 447/16/3.6%/7.8、ノア80/90 488/13/2.7%/6.3の個別購入情報を確認。既に現車・費用判断を備えるため重複追加なし。7日212、90日762、PV1805は保存済み実測（今回再取得なし）。
- 独自購入判断：既存2台持ちの初年度キャッシュフローに売却代金入金月（購入後0〜24、任意）を追加。売却月・残債清算は従来通り、入金月を分離、初年度に入らない入金は差引から除く。空欄は同月仮定と表示し実測扱いしない。テスト仮定例、4か月目清算4万円/6か月目入金55万円で途中月末累積支払51.8万円、初年度差引23.4万円。13か月目入金なら初年度78.4万円支払。売却・保険額はユーザー入力。月内の必要資金は保証しない。生成元と生成HTMLの該当セクション一致、既存12＋差分7テスト合格（実ブラウザ/全体QA未実施）。
- Actions公式UI 11:12 JST：$7.61/$12、残4.39 USD相当、追加請求0、storage 0/0.5 GB、12月1～31期間、リセットまで13日。時刻は未確定（試算では1/1 00:00 UTC仮置き）。既存定期予備235分×0.006=1.41 USD、共有予備1 USD（任意保守値）、追加開発枠1.98 USD相当。共有消費により変動。旧Cloudflare615/100000は前回値、Vercel/維持費/純利益未取得。定期設定変更なし。
- 新規ローカル実行入口 `node scripts/actions-budget-check.mjs --input=/private/path/verified-jobs.json`。公式請求取得後120分内、追加請求0、期間内、Linux標準Runner、全予定jobのcount/timeoutMinutes、定期予備と共有bufferを明示する。入力JSONは snapshot（source: official-billing-display、includedMills/usedMills/billableMills/observedAt/resetAt）、reservedJobs / plannedJobs（name,count,timeoutMinutes,runner: linux-standard）、sharedBufferMills。金額は千分の1 USD。rateは既存Linux 0.006 USD/min、変更されていないことを公式価格で確認する。外部呼び出し/CI実行なし。exit 1=停止、exit 0=予算上の助言のみ・公開承認ではない。計画job不明・Runner不明・期限切れ・課金発生・余裕ゼロは停止。CLI3テスト＋既存ガード6テスト合格。
- 実測残量に基づく70+80分の公開ジョブだけの最大試算0.90ドル、追加枠1.98から引くと1.08ドル。未知の全体QAを入力した実ローカルCLIは exit 1 のhold。必要な品質検査が全て明確で予算内と確認できるまで起動しない。これは課金上限設定ではない。Actions追加起動0、公開・新規契約・スケジュール追加0。
