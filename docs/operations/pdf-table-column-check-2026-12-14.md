# 公式PDFの結合セルとグレード列：2026年12月14日確認

## 誤読を防ぐ確認順

1. 検索結果やPDFテキスト抽出の行を、そのまま個別グレード列に対応付けない。原本PDFの該当ページを画像で開き、グレード・駆動方式の見出しと数値セルの横方向の範囲を確認する。
2. 全高や燃費のように複数列で同じ値を共有するセルは、横にまたがる範囲を確認する。角括弧、山括弧、メーカーオプション注記と「代表値」の条件を記録する。
3. 年式別の別資料やメーカー個別グレード表で照合し、矛盾があれば原本を再確認するまで記事・比較仕様・監査の期待値を変更しない。

## 今回の確認

| 原本と確認列 | 原本画像で照合した値 | 開発本線の扱い |
| --- | --- | --- |
| [Honda 2021 VEZEL主要諸元 P29](https://www.honda.co.jp/factbook/auto/VEZEL/202104/P29.pdf)、e:HEV Z・FF／4WD | 全高1,590／1,590mm。同じ1,590のセルはZ両駆動とPLaYを横断。X両駆動の1,580mmとは別 | `/vezel-ru-vs-rv.html` の2021 Z・FF 1,590mm、2013 RU3との差15mmを維持。PDF検索抽出のZ・FF 1,580mmは結合セルの列誤認。誤修正PR #637は閉鎖・未統合 |
| [Honda 2015 N-BOX主要諸元](https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf)、標準ターボLパッケージ・4WD | DBA-JF2、全高1,800mm、標準車重1,010kg、JC08 21.4km/L。山括弧の1,020kgは後席スライド装着時 | `phase11CatalogSpecs['n-box:0']` の非装着車1,010kgを維持 |
| [Toyota 2015 PRIUS主要諸元 P7](https://toyota.jp/pages/contents/carlineup/archive/prius/2015-12/pdf/prius_main_s_201512.pdf#page=7)、2WD／E-Four | 全高1,470／1,475mm、JC08 37.2／34.0km/L。角括弧はE-Four、Eグレードの40.8km/Lは別欄 | `phase4CatalogSpecs['prius:3']` のA系・S系各駆動条件を維持 |
| [Nissan 2023 ROOX主要諸元 P3](https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA1/20230417/roox_specsheet.pdf#page=3)、S・Xターボ2WD | Sは5AA-B44A／950kg、Xターボは4AA-B45A／970kg。ともに全高1,780mmで、4WD欄は別ブロック | `phase19CatalogSpecs['roox:0']` の2列を維持 |
| [Toyota RAV4主要諸元 2026年9月 P1](https://toyota.jp/pages/contents/rav4/003_p_001/pdf/rav4_spec_202609.pdf#page=1)、HEV Z／Adventure | Zは1,855mm幅・1,720kg・WLTC 22.5km/L、Adventureは1,880mm・1,710kg・22.9km/L。PHEV列とは別 | `phase6CatalogSpecs['rav4:1']` の2025年12月2列とToyota個別諸元を突合し、混同なし |

上の5表について、原本画像とサイトの対象行に新たな誤記は確認されなかった。検索流入の優先判断にはGSC 28日実測の `/cars/n-box.html` 444表示、`/rav4-50-vs-60.html` 728表示、`/prius-30-vs-50.html` 260表示を使用。ROOXの表示数はこの照合では未取得である。
