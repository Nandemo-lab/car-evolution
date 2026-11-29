# Cloudflare認証経路の変更とローカルCodex実行票

WorkのクラウドブラウザではGoogleとメール・パスワードでCloudflareが403を返した。前者と後者の発生は事実。パスワード誤り、アカウント停止、Cloudflareによる特定環境の制限のどれが原因かは未確定。同じクラウドブラウザで再試行しない。現在のWork executorは `wrangler whoami` が未認証、`gh auth status` も未認証。秘密情報をチャットへ要求しない。

## 正規経路の比較

| 経路 | 現状とOWNER操作 | 権限・継続性・費用・復旧 |
| --- | --- | --- |
| A 普段のPCのブラウザ | このPCのCloudflareログイン状態は未確認。本人が未ログインなら一度だけ通常ログイン。 | ダッシュボード操作だけなら既存権限。Workの403との挙動差は未確認。無料。後続の恒久化にはDを使う。 |
| B ローカルCodex＋Wrangler OAuth | ローカルPCで `wrangler login` または公式の `--device` が可能。PCの実状態は未確認。 | 認証した本人の権限が適用され、単発デプロイは可能。OAuthをCIの継続認証に転用しない。既存versionへ復旧可能。 |
| C Cloudflare公式GitHub連携 | 既存WorkerのSettings→Buildsから連携可能。現行接続の有無は未確認。 | CloudflareとGitHubアプリの認可が必要。main pushで自動公開し得るため、レビュー済みSHAの手動ゲートとの整合確認が必要。無料条件は現行契約で確認。 |
| D GitHub Actions保護環境＋APIトークン | `.github/workflows/deploy-cloudflare-static.yml` は準備済み。`carvista-production`の実設定とSecretは未確認。 | 既存 `carvista-static` 個別Editorだけを用い、DNS/Routes権限を付けない。初回設定後はWork環境のOAuthに依存しない。公開対象SHAを固定し、直前versionへ戻す。GitHub公表の公開repo環境機能は無料枠対象だが、現在の請求額は別に確認。 |
| E 既存認証・デプロイ経路の再利用 | Workに再利用可能なWrangler/gh認証はない。PCの既存セッション、GitHub環境Secret、Cloudflare Builds接続は未確認。 | 有効なものがあれば権限・用途を検証して再利用。未知のSecretを上書き・失効しない。 |
| F 別の無料商用配信 | Cloudflare Pages等の公式経路はあり得るが、既存Workerから移しDNS/配信構成を変更する。 | 今回の最小変更ではない。追加課金は禁止。DNS、Routes、Custom Domainは個別承認対象。 |

**推奨は「普段のPCで初回認証し、Dを完成させる一つの経路」**。Aは初回の入口で、恒久運用はD。Cloudflareの個別Worker Editorは既存Workerのコード更新・ロールバックを許可し、設定済みRouteの変更がない更新にはRoutes Writeが不要。ただしCustom Domainには個別Workerロールの制限があるため、現状を先に確認し、実権限が承認範囲を超えれば止める。Cloudflare公式GitHub連携の自動公開は今回使わない。

## ローカルCodexへ渡す一括指示

```text
Nandemo-lab/car-evolution のmainを対象に、Cloudflare carvista-static の恒久デプロイを一度で確立してください。WorkクラウドブラウザでのログインはGoogle・メール方式とも403なので絶対に再試行しません。OWNERが普段使うPC上の既存のCloudflare/GitHub認証だけを確認し、未ログインならCloudflareへの一度の本人認証だけをOWNERに依頼してください。秘密値、コード、トークン、パスワードはチャット・PR・コード・ログへ出力しません。追加課金はしません。

1. mainのSHA、現行carvista.jpの配信元・111 URL等の実値、既存carvista-staticのWorker名・version・Route/Custom Domainを読み取り、変更前状態を記録。PR #13の全面デザインはmainに混ぜない。現行のWorkerと本番配信元が一致しない場合はDNS/Routeを勝手に変えず、ここで公開の判断を停止して具体的な切替案を提出。
2. Cloudflareで対象Worker限定EditorのAccount API tokenを作れるか画面で実確認。Workers Routes Write、DNS Edit、全Worker編集、不要な管理権限を含むなら発行せず停止。既存トークンが適切なら再利用可能性を調べ、使用中のものを失効させない。本人認証以外の画面操作はローカルCodexが担当。
3. GitHubのcarvista-production環境がmainのみ、必要な保護ルールを持つか確認。環境Secret CARVISTA_CF_DEPLOY_TOKEN と CARVISTA_CF_ACCOUNT_ID に安全に登録。秘密値をコマンド引数・履歴・画面キャプチャ・ログへ出さない。GitHub CLI等で安全な受渡しができなければ、OWNERに一度だけSecret入力欄での本人操作を依頼する。Secretの存在と更新日だけを記録。
4. main上の .github/workflows/deploy-cloudflare-static.yml を確認。expected_shaをその時点の完全なmain SHAに固定してmainから手動起動。ビルド・103以上のテスト・サイト監査・承認済み357画像のSHA256・distバイト一致・承認済み字体/デザイン差分のゲートが通ることを確認してから既存Workerへ配信。
5. carvista.jpが当該Workerから配信されていることを確かめ、sitemapの全URLのHTTP 200/自己canonical、3フォントの配信バイト、357画像の本番バイト、375/390/430pxとPC、検索・比較・既存広告・GA4を検証。GitHub統合、Workerデプロイ、本番表示を別々に記録。未公開URLを公開扱いしない。
6. 新規URLだけSearch Consoleの正規UIまたはAPIでインデックス申請。申請数・未申請・登録結果を区別。申請上限を守る。GSC/GA4/A8の認証済みデータと請求画面を確認可能な範囲で取得し、実測と未取得を分ける。
7. 直前の正常Worker version IDと対応SHAを記録し、障害時はCloudflare内のrollbackまたはGitHubコミットから再ビルド。トークン更新・失効手順を秘密値抜きで残す。DNS、Route、Custom Domain、全面デザイン、広告追加、AdSense再申請、課金は別の個別承認がない限り実行しない。

初回ログインでも403等が出たら同じ方法を繰り返さず、事実と次の正規経路を報告。他のCarVistaコンテンツと積立タイムマシンの作業は止めない。
```

GitHubの環境ブランチ制限とSecretは実際の設定が未確認で、Workflowのファイルに `environment:` があることだけを保護ルールの証拠にしない。CLI実行のための別のGitHubログインが必要なら、PCの既存認証を優先する。

## OWNERがPCを開いたときの一括確認（現在は操作不要）

ローカルCodexが同一PCの既存正規セッションから、Cloudflareの現行Worker、GitHub保護環境、GA4の各サイトとプロパティの対応、A8の提携・発生・確定・否認、3ドメインの契約先・更新単価・更新日を先に読み取る。既存権限で読めた項目はOWNERに再ログインを求めない。領収額と継続費用は分け、未確認額は0円にしない。

本人認証が必要なサービスだけを最後にまとめ、OWNERはそのPCの正規画面で一度ずつ認証する。パスワード、コード、APIトークン、請求情報の画面キャプチャをチャットやPRへ渡さない。CloudflareのWorkクラウドブラウザは使用しない。認証後の設定・検証はローカルCodexが担当する。対象Worker個別権限を超えるCloudflare権限、DNS・Route・Custom Domain変更、全面デザイン統合、新規広告、本番移行、有料契約は別の事業判断として停止する。
