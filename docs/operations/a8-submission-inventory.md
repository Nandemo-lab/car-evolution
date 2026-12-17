# A8広告掲載URL：公開証拠後の差分照合
既存のTrend Radarが検証する固定本番広告構成に対し、A8管理画面の提出済URLを照合するオフライン補助機能。広告主リンクへのアクセス、申請、提出・削除、広告クリックは行わない。既存の定期設定は変更しない。

1. 保護付き本番公開の最終成功とartifactを確認し、固定本番pinを更新する。先にURLを提出しない。
2. A8「広告掲載URL管理」から対象2案件の全ページを取得し、正規URLだけを抜き出す。氏名、アカウントID、広告リンクや秘密情報は含めない。全件取得できなければ complete は false。
3. 入力JSONの site を carvista.jp、sourceSha を確認済み固定本番pinのsourceSha、complete を全件取得の真偽値、programs.gulliver と programs.carnext を提出済の正規URLの配列にする。未取得案件はキーを省略する。空配列は全件取得して0と確定した場合だけ使用。
4. `node scripts/a8-submission-inventory.mjs config/trend-affiliate-production.json a8-export.json`
5. missing のみ、実配信と掲載条件を確認してA8へ提出。extra は自動削除しない。提出成功画面と全件一覧で照合し、Issue #733へ記録。サイトのURL以外は保存しない。

この確認は提出状況のみ。A8提携承認・停止・リンク稼働・成果は別途実管理画面で確認する。
