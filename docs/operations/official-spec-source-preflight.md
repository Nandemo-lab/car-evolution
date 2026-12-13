# 個別グレード出典IDの事前重複監査

比較仕様を追加する前に `npm run audit:spec-source-ids` を実行する。全車種・全世代の `availableComparisonSpecs` を集計し、Toyota認定中古車の個別グレードURLとSUBARU U-Carの `cat_id` が別の仕様行で再利用されていないか検出する。PRのContent candidate integrityでも `npm ci` の直後・全候補ビルドの前に同じ監査を行う。出力に既存と候補の行IDが示されたら、先に既存の仕様を確認し、新規行は追加しない。

メーカーPDFの複数グレード共通表はこの個別ID監査の対象外。正しい表の列を `sourceColumn` や `sourceTableColumn` で分離し、従来の `npm run audit:compare-specs` と全件テストで検証する。個別出典URLが一意でも、グレード、年次、型式、駆動、装備やメーカーオプションが正しいとは限らないため、原本と突き合わせる。

2026年12月14日の#642で2025カローラ クロスGR SPORTが `phase5-catalog-specs.js` に、#645で2026年RAV4 PHEV GR SPORTが `phase12-toyota-more-specs.js` に収録済みと判明した。コード検索を対象module名だけで絞ると見落とす。この検査はファイル名に依存せず、選択画面に登録済みの全仕様を検査する。

初回preflight CIはSUBARU `cat_id=4502592` の既存二重登録を検出した。2002年2月Forester XT 4AT 4WDの同一公式個別票を、`phase11-subaru-mitsubishi-more-specs.js` の簡略行（URLに `baitai=iphone`）と `phase19-round2-specs-a.js` の詳細行が参照していた。後者の公式照合済み寸法・半径・10・15モード燃費を保持して前者を削除し、比較仕様数を1減らす。URLの追加クエリや末尾スラッシュだけでは別グレードと扱わない。

既存共有URLの `leftGrade`／`rightGrade` に削除済み旧ID `subaru-200202-forester-xt-4at-awd` がある場合だけ、読み取り時に保持行 `subaru-200202-forester-xt-awd-4at` に置換する。以後のリンク生成は保持行IDとなり、重複仕様を復活させない。
