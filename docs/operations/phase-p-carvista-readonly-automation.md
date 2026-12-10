# CarVista Cloudflare 読み取り専用監査の自動化

## 対象と限界

この監査は本番Worker `carvista-static` の配信状態と `carvista.jp` の公開サンプル、当日のアカウント合計Workersリクエスト、契約と当期Workers従量費用を読み取る。GitHub Actionsは保護環境を指定しないため、mainでの日次・手動実行に毎回のOWNER承認を要しない。PRでは構文と権限分離のみを検査し、秘密を渡さない。Worker、ルート、DNS、課金、デプロイは操作しない。

既存の `carvista-production` 保護環境、`CARVISTA_CF_DEPLOY_TOKEN`、`CARVISTA_CF_ACCOUNT_ID`、旧DNS監査用 `CARVISTA_CF_READ_TOKEN` と `carvista-zone-read` は変更しない。保護環境の承認要件は本番配信で継続する。既存の限定トークンを新監査へ転用しない。

監査はWorker一覧・直近デプロイ100%単一バージョン、subscription全件、Workers Freeの**明示的な行**、UTC当日の合計リクエストが10万未満、当期Workers従量費用ゼロの**明示的な行**、サイトマップ461件以上で重複・他ドメインなし、TOPと重要な購入ページのHTTP/canonicalを要求する。不明、API 403、欠損、URL不一致は失敗する。CloudflareのFreeがsubscription一覧や費用APIに現れない場合、実際にFreeでも監査は赤になり得る。別途ダッシュボードの契約表示を本人が確認するまで「無料確証」と扱わない。日次の少数ページ検査は公開前後の全URL・内部リンク・画像・スマホ検査を代替しない。ログはHTTP状態、件数、真偽のみで、トークン、アカウントID、APIレスポンス、料金値は出さない。

## OWNERによる一度の設定

1. [Cloudflareダッシュボード](https://dash.cloudflare.com/) で `carvista-static` を持つ**CarVistaの既存アカウント**を選択する。Manage account → Account API tokens（新UIでは Settings → Account settings → Account API tokens）→ Create token → Start from scratch。対象アカウント限定、期限1年の新トークンに `Billing Read`、`Account Analytics Read`、Workers製品 `Metadata Read-Only` のみ付与する。Workers `Editor`/`Admin`、DNS変更、課金変更は付与しない。トークン名の例は `CarVista account read-only audit`。Review tokenで対象アカウントと権限を確認し、発行時の一度だけ表示される値をコピーする。
2. [CarVista Actions Secrets](https://github.com/Nandemo-lab/car-evolution/settings/secrets/actions) に**Repository secret** `CARVISTA_CF_ACCOUNT_AUDIT_TOKEN` を登録し、[Actions Variables](https://github.com/Nandemo-lab/car-evolution/settings/variables/actions) に同じアカウントのIDを**Repository variable** `CARVISTA_CF_ACCOUNT_AUDIT_ID` として登録する。値をチャット、PR、Issue、ログに貼らない。積立のトークンやアカウントIDを使わない。
3. [Actionsの監査ワークフロー](https://github.com/Nandemo-lab/car-evolution/actions/workflows/carvista-account-readonly.yml) をmainで `Run workflow` するか翌日の日次実行を待つ。最初の結果が赤なら、サマリーの状態・件数をもとに契約プラン表示、課金、権限、公開状態を調査する。トークン期限前に同じ手順で更新する。未設定も失敗とし、成功と誤認しない。

CloudflareがFreeをAPIで明示しない場合、[Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) で同一アカウントの `Free` 表示、利用量、対象Workerを一度目視確認し、日付が読める証拠を残す。秘密、決済・個人情報は隠す。有料Workers契約なしや利用量が閾値未満という事実だけではFreeを断定しない。

## 承認済み固定マニフェストの将来自動配信案（未実装）

まずmanifestの固定SHA、旧公開URL全保全、新規URLのcanonical/内部リンク/画像/広告設定、未公開URLの404、TOPとスマホ4幅、全CIを別ジョブで検査し、合格結果を同一SHAに署名・紐付ける。配信ジョブはそのSHAとmanifestハッシュが一致するときのみ既存Workerに適用し、直前バージョンを保存、全公開URLを検査し、失敗時に自動rollbackする。同時配信はconcurrencyで禁止し、Cloudflare Workersの無料枠・課金条件を事前に確認する。

現状の本番配信は `carvista-production` のOWNERレビューを維持する。承認済み範囲を毎回レビューなしで配信する設定は、OWNERがmanifest単位の委任範囲、保護ルール変更、失敗時停止基準を別途明示的に判断した後に設計・変更する。保護環境を解除したり別環境へ配信secretをコピーして承認を迂回しない。読み取りトークンに配信権限は与えない。
