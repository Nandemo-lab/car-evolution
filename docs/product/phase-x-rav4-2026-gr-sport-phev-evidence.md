# 2026年3月RAV4 60系GR SPORT PHEVの個別仕様

トヨタの[GR SPORT個別グレード票10162154](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202603/10162154/)で2026年3月発売、型式6LA-AXAP64、5人乗り、E-Four、A25A-FXS 2,487cc、全長4,645×全幅1,880×全高1,685mm、ホイールベース2,690mm、最小回転半径5.7m、重量1,990kg、WLTC21.5km/Lを一つのグレード票で照合。[トヨタ発売資料](https://global.toyota/jp/newsroom/toyota/43984089.html)は3月9日発売と、GR SPORTが2.5L PHEV・E-Fourであることを確認できる。

既登録の[2026年3月Z PHEV票10162153](https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202603/10162153/)は4,600×1,855×1,685mm、1,980kg。同一世代・同月・同PHEVでもGR SPORTは長さ+45mm、幅+25mm、重量+10kg。駐車場の幅や全長をZで代用しない。WLTCは試験値で実走行値やEVのみの航続を示さない。

重複調査はrepo既定branchのコード検索と、開発本線のphase4～11 catalog・RAV4専用・2026 Toyota候補26ファイルを対象とし、個別票10162154の既登録を見つけなかった。未調査モジュールもあるので全件監査テストが同じsource、年次・グレード・型式・駆動の重複を検出する。GSCの28日 `/rav4-50-vs-60.html` 728表示は比較ページ単位であり、GR SPORT単独需要と見なさない。
