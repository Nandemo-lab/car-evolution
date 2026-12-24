"""Clean-room print-inspired purchase guide for VOXY/SERENA.

Native content sections, exact original prose, figures, sources, links and
metadata are retained. Only their presentation and order are redesigned.
Numeric lead uses the existing phase11 grade-specific manufacturer's data.
"""
from lxml import html, etree

ROUTE = "voxy90-serena-c28-family-compare.html"


def frag(value):
    return html.fragment_fromstring(value)


def one(node, expr):
    found = node.xpath(expr)
    if len(found) != 1:
        raise RuntimeError(f"{expr}: expected one element, got {len(found)}")
    return found[0]


def klass(node, name):
    node.set("class", name)
    return node


def transform(source):
    """Return a complete HTML document string from official raw HTML."""
    doc = html.document_fromstring(source, parser=html.HTMLParser(encoding="utf-8", remove_comments=False))
    head = one(doc, "//head")
    body = one(doc, "//body")
    main = one(doc, "//main")
    if len(main) != 17:
        raise RuntimeError("Unexpected article structure; review source rather than silently dropping content.")
    (nav, header, answer, appearance, compare, only_photo, uses, related, third_row,
     official, motor, motor_related, estimate, visibility, grades, footer, next_article) = list(main)

    for old in head.xpath('.//link[@rel="stylesheet"][contains(@href,"/assets/sienta-")] | .//style'):
        old.getparent().remove(old)
    head.append(frag('<link rel="stylesheet" href="/cv-clean-article.css">'))
    main.set("class", "cv-clean-article")
    main.attrib.pop("data-cv-ux", None)
    body.set("data-cv-clean-article", "")
    for node in list(main):
        main.remove(node)

    # The raw navigation's original links remain intact.
    klass(nav, "cv-journal-nav")
    navlinks = frag('<div class="cv-journal-navlinks"></div>')
    navlinks.append(nav[1])
    navlinks.append(frag('<a href="/choose-two-vehicles.html">購入・維持費比較 <span aria-hidden="true">↗</span></a>'))
    nav.append(navlinks)
    band = frag('<div class="cv-journal-band"></div>')
    band.append(nav)
    main.append(band)

    lead = frag('<article class="cv-journal"></article>')
    lead.set("aria-labelledby", "cv-article-title")
    main.append(lead)
    one(header, "./h1").set("id", "cv-article-title")
    klass(header, "cv-article-heading")
    lead.append(header)

    # Use the two original images, both exactly 1408×668 in the approved asset library.
    # 7/8 seats and 1730/1695 mm are explicitly scoped to the exact grades below.
    lead_visual = frag('''<section class="cv-article-lead" aria-labelledby="cv-article-lead-title">
        <div class="cv-article-decision">
          <div><h2 id="cv-article-lead-title">比べたいのは、家族の動きやすさ。</h2></div>
          <a href="#grade-details" class="cv-article-difference"><span>代表ガソリン仕様の全幅差</span><strong>35<span>mm</span></strong><span>下の2仕様を比較　↓</span></a>
        </div>
        <div class="cv-article-cars"></div>
        <p class="cv-article-lead-note">定員・外寸は2022年発売期の下記代表グレードの公式値。車種全体の定員・寸法を示すものではありません。</p>
        <nav class="cv-article-local" aria-label="この記事の目次">
          <a href="#grade-details">外観と寸法 ↓</a><a href="#family-check">3列目の確認 ↓</a><a href="#buy-check">購入時の確認 ↓</a><a href="#sources">公式資料 ↓</a>
        </nav>
      </section>''')
    lead.append(lead_visual)
    cargrid = one(lead_visual, './/div[@class="cv-article-cars"]')
    one(appearance, "./h2").set("class", "cv-visually-hidden")
    # Keep the original heading as context for the original visual evidence.
    cargrid.addprevious(appearance[0])
    image_figures = appearance.xpath('./figure')
    visual_specs = [
        ("VOXY", "90系 S-G", "7", "ガソリン・2WD", "6BA-MZRA90W", "4695", "1730", "1895"),
        ("SERENA", "C28 X", "8", "ガソリン・FF", "5BA-C28", "4690", "1695", "1870"),
    ]
    for fig, spec in zip(image_figures, visual_specs):
        model, grade, seats, drive, code, length, width, height = spec
        block = frag(f'''<div class="cv-article-car">
           <div class="cv-article-car-label"><div><h3>{model} <span>{grade}</span></h3><p>{drive} ／ {code}</p></div><div class="cv-article-seats" aria-label="乗車定員 {seats}人"><strong>{seats}</strong><span>人</span></div></div>
           <dl class="cv-article-specs" aria-label="公表外寸">
             <div><dt>全長</dt><dd>{length}<span>mm</span></dd></div>
             <div><dt>全幅</dt><dd>{width}<span>mm</span></dd></div>
             <div><dt>全高</dt><dd>{height}<span>mm</span></dd></div>
           </dl></div>''')
        img = one(fig, "./img")
        img.set("width", "1408")
        img.set("height", "668")
        img.set("loading", "eager")
        img.set("decoding", "async")
        klass(fig, "cv-article-car-figure")
        block.insert(1, fig)
        cargrid.append(block)
    # Keep the original article's caution (not a generated interpretation).
    original_caution = one(appearance, "./p")
    klass(original_caution, "cv-article-image-caution")
    lead_visual.insert(3, original_caution)

    # Original conclusion in full, no concealed content.
    klass(answer, "cv-article-answer")
    lead.append(answer)

    # Detailed source and specification: moved up to just under the visual evidence.
    grades.set("id", "grade-details")
    klass(grades, "cv-article-chapter cv-article-grade-details")
    lead.append(grades)
    compare.set("id", "family-check")
    klass(compare, "cv-article-chapter cv-article-comparison")
    rows = compare.xpath('.//tbody/tr')
    for row in rows:
        cells = row.xpath('./td')
        for cell, label in zip(cells, ["公式資料で分かること", "候補車で試すこと"]):
            cell.set("data-label", label)
    lead.append(compare)

    # Three continuous editorial chapters, not individually boxed cards.
    experience = frag('<div class="cv-article-paired"></div>')
    for node in (only_photo, uses, visibility):
        klass(node, "cv-article-prose")
        experience.append(node)
    lead.append(experience)

    buying = frag('<div id="buy-check" class="cv-article-purchase"></div>')
    for node in (estimate, motor, motor_related):
        klass(node, "cv-article-prose")
        buying.append(node)
    lead.append(buying)

    # Existing interactive details and all official-reference links stay functional.
    official.set("id", "sources")
    klass(official, "cv-article-sources")
    lead.append(official)

    # Keep every original navigation destination, with a real comparison action and
    # compact editorial list of specific next reads at the end.
    last = frag('<div class="cv-article-next"></div>')
    for node in (related, third_row, next_article):
        klass(node, "cv-article-prose")
        last.append(node)
    lead.append(last)
    klass(footer, "cv-article-footer")
    main.append(footer)

    return html.tostring(doc, encoding="unicode", doctype="<!doctype html>", method="html").replace("viewbox=", "viewBox=")
