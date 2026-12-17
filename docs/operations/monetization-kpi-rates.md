# CarVista 収益KPI集計 — 同一計測元の比率（2026-12-17）
  
既存の `scripts/monthly-monetization-kpi.mjs` を使用する。ネットワークや広告クリックは発生しない。集計データは CarVista の同一期間・同一サイト範囲だけを採用し、個人情報、広告URL、クリック明細を入力しない。既存の定期タスクは変更しない。

## 追加する任意入力
- GA4: `ga4Users`（対象期間のユーザー数）、既存の `pageViews` と広告イベント集計。
- GSC: `gscImpressions`（表示回数）、`gscAveragePosition`（平均掲載順位）、既存の `gscClicks`。
- A8: 各既存 `a8Programs` 行に `a8Impressions`（A8の表示回数を公式レポートから取得）。全案件集計でない場合は `a8ExportComplete` を false または省略する。

未取得値は null（または省略）。実測された 0 以外を 0 で埋めない。A8確認報酬・発生報酬と費用の既存入力ルールも維持する。

## 出力
- `gscCtr`: GSCクリック ÷ GSC表示回数。
- `a8ReportedCtr`: A8クリック ÷ A8の報告表示回数（実際の閲覧機会、GA4のPV、ユニークユーザーCTRとは別物）。
- `ga4AffiliateEventsPerPageView`: GA4広告クリックイベント ÷ GA4 PV。複数イベントを含み、広告露出CTRではない。
- `a8PeriodConfirmedYenPerClick`: 同一期間の確定報酬 ÷ A8クリック数（成約確認タイミングが異なるのでクリックコホートの収益ではない）。
- 比率は小数（0.03=3%）。分母0、未取得値、未完全集計は null。クリックが報告表示数を上回った場合はCTRを null、原数を維持し `qualityWarnings` で通知する。
- 月次差分および既存12/17広告更新前後の等長期間比較に追加指標を含める。GSC・GA4・A8の集計確定日が対象期間末に届いていないとき、該当指標は null とする。

## 実行
```sh
node scripts/monthly-monetization-kpi.mjs aggregate-month.json previous-month.json
node scripts/monthly-monetization-kpi.mjs --release-window aggregate-windows.json
node --test tests/monetization-kpi.test.js
```

12/17当日時点のA8集計、28日GA4集計、7日GSC集計は異なる期間なので、この比率計算のために混合しない。12/31の期限前（12/24既存隔週編集）に等長期間の確定状況・同一対象件数を確認してから集計する。未確認の広告収益または成約を推測しない。

## A8案件範囲の照合（2026-12-17追加）

`expectedA8Partners` は対象期間に発生・確定報酬を計上し得る、CarVistaとして確認済みの全案件の内部partnerキー一覧。終了案件でも未確定成果が残る期間は含める。現在の60枠版の2案件は `a8_s00000014380003`（カーネクスト）と `a8_idom_stock_inquiry_04_0916`（ガリバー）。審査中6案件は承認前に掲載・収益化済みと扱わない。

`a8ExportComplete: true` だけでは全体の実測値としない。対象期間の案件台帳、同一サイト・同一期間の各レポート行、集計確定日を確認してから指定する。行の欠落・想定外の案件・台帳未入力があれば `a8ScopeStatus` と `missingA8Partners` / `unexpectedA8Partners` に明示し、案件別観測値を残しても全体CTR・確定報酬・純利益を null にする。報告画面に行がないことをゼロと扱わない。明示的なゼロ行は正規レポートで確認できた場合だけ入力可能。

12月16日までのカーネクスト14,080表示・2クリックは単一案件の途中経過。ガリバー未取得のまま全案件収益0円と判定しない。12/31期限前の既存12/24隔週編集で差分取得し、同じ入力形式で `--release-window` または月次集計を実行する。追加の定期タスク、ブラウザ自動クリック、広告通信は不要。

## 購入判断機能利用後の広告集計（次期開発、未公開）

- `decision_context` は同じタブで直近30分以内に記録済みの所有費・複数台保有費・ローン・リースの試算使用イベントがある `recent_tool`、ない `no_recorded_tool`、保存や読取不能等の `unavailable` の3区分。記録時刻のみsessionStorageに保持。金額・距離・候補キー・追加IDは送信しない。入力やエラーだけでは記録しない。
- GA4広告クリックとviewイベントに付く区分であり、個人の照合・成果報酬の対応付け・因果効果ではない。未記録は未利用の確定ではない。自動テストで実広告をクリックしない。
- 本番反映日とGA4の区分利用可能性を確認してから、既存の月次処理へ同一期間・同一サイト・イベント範囲の集計行を入力する。集計APIやカスタムディメンションが未設定/未取得なら未取得。広告管理画面のA8 impと混ぜない。
- `managedVisibility` / `legacyVisibility` で区分別の集計を行う場合のみ、実稼働確認日の `decisionContextLiveOn` と全行の `decisionContext` を指定する。区分無しの合計行との混在禁止。公開日以前を含む、未確定、未取得、欠落のあるデータでは区分別成果を断定しない。レポートの `byDecisionContext` は条件を満たすときだけ表示。値はクリックイベント数÷広告視認イベント数であり、CTRや成約率ではない。


## 月次・公開前後比較の期間証拠（追加・未公開）

月名だけではGA4直近28日、GSC直近7日、A8月途中のデータを同一月の実測とみなせない。取得済み原数や比率は観測値として維持し、月次差分と月間純利益は対象期間を確認できた場合だけ表示する。

月次JSONに次の任意オブジェクトを追加できる。各取得元（`ga4`、`gsc`、`a8`、`adsense`、`operatingCost`）について、実データの開始・終了日、固定JSTタイムゾーン、実際の取得日、確定済み最終日、取得定義IDを記録する。以下は入力形式の例（架空の日付・取得定義であり実測ではない）。

```json
{
  "monthlyCoverage": {
    "gsc": {
      "start": "2026-11-01",
      "end": "2026-11-30",
      "timezone": "Asia/Tokyo",
      "asOfDate": "2026-12-04",
      "settledThrough": "2026-11-30",
      "definitionId": "carvista-gsc-web-all-devices-v1"
    }
  }
}
```

- `definitionId` は実際のプロパティ・検索種別・フィルタ・指標定義等の組合せを表す公開可能な内部キー（個人情報、認証情報、広告URLは禁止）。定義変更時は別IDにし比較を抑止する。同じIDの入力だけでは範囲や定義を自動確認できないので、取得時に実際のレポートを確認する。
- 対象月の全暦日・JST・取得日が月末より後・確定日が月末以降・定義IDがある取得元だけ `complete`。他は `not-verified`、`window-mismatch`、`window-not-closed`、`not-settled`、`definition-unverified` を表示。未取得の期間証拠は省略し、未来の日付や便宜的な確定日は入力しない。
- 月次差分は両月で取得元の `complete` および同じ定義IDが必要。原数の差分であり、月の日数差を正規化した成長率ではない。別取得元の確認状況を混同しない（GA4未確定でも確定済みGSCは比較可能）。
- 月間純利益はA8全案件範囲・各金額の取得に加え、A8・AdSense・運用費のすべての月次期間証拠が必要。実測0でない限り0を補填しない。CLIには現在・前月双方の期間証拠を併記する。
- 既存 `--release-window` ではGA4/GSC/A8の確定日チェックに加え、各7日窓の `adsenseSettledThrough` と `operatingCostSettledThrough` も指定する。月次期間証拠は7日窓の代用不可。未入力・期間末未確定なら該当金額と純利益差分は null。等長日数比較でも因果効果ではない。

定期スケジュール新設、広告通信、未承認案件掲載は行わない。

## 次回以降の公開前後比較（実公開日を固定）

旧 `--release-window` 入力（12/17の履歴用）は引き続き読めます。新しい公開を比較する場合は、事後検査成功のGitHub Actions runと実配信SHAを確認してから、入力のトップレベルに `release: { liveDay, runId, sourceSha, windowDays }` を指定します。日付は実際に公開を確認したJST日付（承認日・起動日ではない）、runIdは文字列、sourceShaは40桁、windowDaysは7/14/28のいずれか。指定日を除く前後同日数を自動計算します。月またぎでは各reportのperiodをその窓の終了年月にし、月次集計とは扱いを分けます。

各窓の `definitionIds` に GA4・GSC・A8・AdSense・運用費の実際に同一である計測定義のID（キー: ga4, gsc, a8, adsense, operatingCost）と既存の各確定日を記録します。前後どちらかが未取得・未確定・定義不一致なら該当する差分をnullにし、原数と理由を維持します。A8の発生日起点とクリック日起点を同一視せず、公開前後の差を因果的改善と断定しません。このオフライン処理自体はrunの真正性を確認しないため、成功した公開の証拠との照合は必須です。
