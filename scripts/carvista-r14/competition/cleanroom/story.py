"""An editorial story for the blank-slate CarVista homepage.

The copy, image paths and destination are grounded in the preserved
voxy90-serena-c28-family-compare.html article and its original figures/table.
No image derivatives or vehicle-size comparisons are introduced.
"""
from lxml.html import builder as H


def _figure(src, alt, model, design, href):
    return H.FIGURE(
        H.A(
            H.IMG(src=src, alt=alt, loading="lazy", decoding="async"),
            href=href,
            class_="cv-discovery-photo"
        ),
        H.FIGCAPTION(
            H.A(model, href=href, class_="cv-discovery-model"),
            H.SPAN(design, class_="cv-discovery-detail"),
        ),
    )


def build():
    """Return one clean editorial section (lxml HTML element)."""
    section = H.SECTION(
        H.DIV(
            H.DIV(
                H.H2("同じ年に生まれた、", H.BR(), "違う顔。", id="cv-discovery-title"),
                H.P("2022年のヴォクシーとセレナ。"),
                H.P("家族のクルマでも、外観の作り方はこんなに違う。気になる顔を見つけたら、3列目の使い方も比べてみよう。"),
                H.A("2台の違いを読む", H.SPAN("→", **{"aria-hidden": "true"}), href="/voxy90-serena-c28-family-compare.html", class_="cv-discovery-primary"),
                class_="cv-discovery-text",
            ),
            H.DIV(
                H.DIV(
                    _figure("/images/cars/voxy/gen4-2022.webp", "ヴォクシー90系の制作比較画像", "VOXY 90系", "上下に分かれるような顔、大きな開口部", "/cars/voxy.html"),
                    _figure("/images/cars/serena/gen6-2022.webp", "セレナC28の制作比較画像", "SERENA C28", "横方向へ広がる灯火とグリル", "/cars/serena.html"),
                    class_="cv-discovery-pair",
                ),
                H.P("比較用制作画像。実車の仕様・寸法比を示すものではありません。形状の説明は各メーカー公式資料に基づきます。", class_="cv-discovery-note"),
                class_="cv-discovery-visual",
            ),
            class_="cv-discovery-feature",
        ),
        H.DIV(
            H.DIV(
                H.H3("外観の次は、暮らしに合う一台を。"),
                H.P("3列目に人が乗る日、荷物が多い日。使い方から比べると、見えてくる違いがあります。"),
                class_="cv-discovery-next-copy",
            ),
            H.A("セレナとステップワゴンの3列目を比べる", H.SPAN("→", **{"aria-hidden":"true"}), href="/serena-c28-stepwgn-rp6-third-row.html", class_="cv-discovery-next-link"),
            class_="cv-discovery-next",
        ),
        class_="cv-discovery",
        **{"aria-labelledby": "cv-discovery-title"},
    )
    for node in section.iter():
        if "class_" in node.attrib:
            node.set("class", node.attrib.pop("class_"))
    return section
