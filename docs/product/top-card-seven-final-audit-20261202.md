# TOP車種画像7件の再監査（2026-12-02）

対象は `9e5907f75798ea449256e02d567e7d01edef3af1` のTOPにある7件。`public/images/top-cards/*.webp` の実画像を並べ、`vehicle-image-verification-registry.tsv` とメーカー公式資料の掲載車種・年式・グレードに照らした。7ファイルとも存在し、配信形式・遅延読み込み・パスの不具合ではない。掲載停止は外観の不一致による明示的なHOLDである。

| 車種 | 既存TOP候補と個別の不一致 | 公式照合先・代替候補の制作条件 |
|---|---|---|
| VOXY | `top-cards/voxy.webp` の下部に菱形発光列と三眼状の灯体。公式2022年S-Zの灯体・フロント開口と異なる。 | [Toyota公式アルバム](https://global.toyota/jp/album/images/36614622/) のS-Z黒系前3/4を基準に、グレード、オプション、灯火、グリル、ホイールを一致させた独立制作物を新規用意。`80-zs-post-facelift-v1.png` は2017年ZSとして照合済みだが、最新90系の代替にはできない。 |
| NOAH | `top-cards/noah.webp` の白い横帯と三つの四角い発光体。公式2022年S-Z白色車の前面と異なる。 | 同アルバムのNOAH S-Z前3/4を基準とする。`gen4-2022-front.webp` はPARTIALで未承認。 |
| PRIUS | `top-cards/prius.webp` の多段白色灯火帯と銀縁の大きなロア開口。公式2023年Z HEVの顔と異なる。 | [Toyota公式アルバム](https://global.toyota/jp/album/images/38482486/) のZ HEV前3/4を基準とする。歴代50系のPARTIAL画像を60系として流用しない。 |
| VEZEL | `top-cards/vezel.webp` の下部四角形発光体4個。公式e:HEV Zの横長灯体と異なる。 | [Honda公式スタイリング](https://www.honda.co.jp/VEZEL/webcatalog/design/) のe:HEV Zと年式・グレードを固定して新規制作。 |
| SOLIO | `top-cards/solio.webp` の巨大な黒いメッシュ開口と灯火が2025年標準HYBRID MZと異なる。 | [Suzuki公式改良資料](https://www.suzuki.co.jp/release/a/2025/0116/index.html) の標準車を基準とする。`gen3-2015.webp` は2015年HYBRID MZとしてVERIFIEDだが、現行代表画像に年代を伏せて転用しない。 |
| DELICA MINI | `top-cards/delica-mini.webp` の四角い5開口グリル、大きな中央エンブレム、バンパーサイドの意匠欠落。2025年新型と異なる。 | [Mitsubishi公式発表](https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20250918_3.html) の2025年モデルを基準に新規制作。既存 `ba6a-2025-t-premium.webp` もPARTIAL。公式発表の画像そのものは報道用または非営利目的限定と明記されているため、CarVistaの商用配信には転用しない。 |
| STEPWGN | `top-cards/stepwgn.webp` の巨大なメッシュグリルと三眼状の灯体。公式2022年AIR/SPADAの横方向を基調とした前面と異なる。 | [Honda公式写真](https://global.honda/jp/news/2022/4220526-stepwgn/image_download.html) のAIRかSPADAの一方を定めて、フロント、灯体、ホイールを新規制作物で照合する。 |

## 制作・掲載ゲート

- 既存7ファイルは357画像の保全対象。画像を加工、削除、差し替えず、`src/discovery.js` の明示的HOLDも維持する。SERENA C26のHOLDも維持。
- 既存画像の制作物であるという注記とファイルのハッシュは、特定年式・グレードの外観が一致する根拠にはならない。公式写真は照合資料として使う。再配信に必要な利用許諾が確認できない限り写真自体をコピーしない。
- 代替は独立した新規Assetとして作り、元資料、対象車両・年式・グレード、制作経路、利用根拠、前面と側面の照合記録、別レビューを台帳へ残す。承認済みの画像公開ゲートを通してから各カードを個別に復活させる。現時点でこの条件を満たす**最新世代の既存TOP候補は0/7**。

## メインビジュアルの別件

`src/assets/home/voxy-90-forest-20261201.webp` は357画像とは別管理の制作画像。Toyotaの[現行デザイン情報](https://toyota.jp/voxy/design/)と上記S-Z公式アルバムを比較すると、画像下部の菱形発光列・三眼状の灯体の表現についてグレード特定と一致を確認できない。今回の指示では採用済み構図・表示を維持したままCSS境界を修正する。外観が正確な実車写真だという主張は行わず、既存の「制作ビジュアル」altとサイトの制作注記を維持する。新規Assetを制作・照合して差し替える判断は、画像公開ゲートで別途行う。
