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

    # Lead with the source article's actual decision and a model-independent
    # visual checklist. Do not infer actual seat shape, arrangement or dimensions.
    klass(answer, "cv-article-answer")
    lead.append(answer)
    lead.append(frag("""<section class="cv-family-test" aria-labelledby="cv-family-test-title">
      <div class="cv-family-test-title">
        <h2 id="cv-family-test-title">家族で試す、3つのポイント</h2>
        <a href="#family-check">詳しい比較条件 ↓</a>
      </div>
      <div class="cv-family-test-body">
        <figure class="cv-family-diagram">
          <div class="cv-family-diagram-plan" aria-hidden="true">
            <div class="cv-family-diagram-front">車両前方</div>
            <div class="cv-family-diagram-zone"><span>1列目</span><i class="cv-family-seat"></i><i class="cv-family-seat"></i></div>
            <div class="cv-family-diagram-zone cv-family-row-two"><span>2列目</span><i class="cv-family-child-seat"><b>1</b></i><i class="cv-family-route">↓</i></div>
            <div class="cv-family-diagram-zone cv-family-row-three"><span>3列目</span><i class="cv-family-seat"></i><i class="cv-family-route"><b>2</b></i></div>
            <div class="cv-family-diagram-zone cv-family-cargo"><span>荷室</span><i class="cv-family-luggage"><b>3</b></i></div>
          </div>
          <figcaption>確認位置の概念図。実車の座席配置・寸法を示す図ではありません。</figcaption>
        </figure>
        <ol class="cv-family-check-list">
          <li><strong>チャイルドシートを置く</strong><span>ふだんの取付位置で試す。</span></li>
          <li><strong>3列目へ移動する</strong><span>子どもが安全に移れるか。</span></li>
          <li><strong>荷物を同時に積む</strong><span>3列目を起こし、同じ荷物で比較。</span></li>
        </ol>
      </div>
    </section>"""))

    # Use the two original images, both exactly 1408×668 in the approved asset library.
    # 7/8 seats and 1730/1695 mm are explicitly scoped to the exact grades below.
    lead_visual = frag('''<section class="cv-article-lead" aria-labelledby="cv-article-lead-title">
        <div class="cv-article-decision">
          <div><h2 id="cv-article-lead-title">外観と代表仕様を並べて確認</h2></div>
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
    caption_notes = frag('<div class="cv-article-caption-notes" aria-label="制作画像の注意事項"></div>')
    for ix, (fig, spec) in enumerate(zip(image_figures, visual_specs)):
        model, grade, seats, drive, code, length, width, height = spec
        block = frag(f'''<div class="cv-article-car">
           <div class="cv-article-car-label"><div><h3>{model} <span>{grade}</span></h3><p>{drive} ／ {code}</p></div></div>
           </div>''')
        img = one(fig, "./img")
        raw_caption = one(fig, "./figcaption")
        note = etree.Element("p", id=f"cv-article-photo-note-{ix}")
        note.text = raw_caption.text_content()
        caption_notes.append(note)
        raw_caption.text = "比較用制作画像"
        img.set("width", "1408")
        img.set("height", "668")
        img.set("loading", "eager")
        img.set("decoding", "async")
        klass(fig, "cv-article-car-figure")
        fig.set("aria-describedby", note.get("id"))
        expand = etree.Element("a", href=img.get("src"), Class="cv-article-photo-expand")
        expand.set("class", expand.attrib.pop("Class"))
        expand.set("data-cv-article-expand", "")
        expand.set("aria-label", f"{model} {grade} の画像を拡大")
        fig.insert(0, expand)
        expand.append(img)
        caption = etree.SubElement(expand, "span")
        caption.text = "画像を拡大 ↗"
        block.append(fig)
        cargrid.append(block)

    # Shared comparison matrix: both values are aligned, with the scope and units
    # fixed in the original article's grade-specific manufacturer evidence.
    comparison = frag('''<table class="cv-article-quick-specs"><caption>代表仕様の比較（2022年発売期）</caption>
    <thead><tr><th scope="col">比較項目</th><th scope="col">VOXY S-G</th><th scope="col">SERENA X</th></tr></thead>
    <tbody><tr><th scope="row">乗車定員</th><td><strong>7</strong><span>人</span></td><td><strong>8</strong><span>人</span></td></tr>
    <tr><th scope="row">全長</th><td>4695<span>mm</span></td><td>4690<span>mm</span></td></tr>
    <tr><th scope="row">全幅</th><td>1730<span>mm</span></td><td>1695<span>mm</span></td></tr>
    <tr><th scope="row">全高</th><td>1895<span>mm</span></td><td>1870<span>mm</span></td></tr></tbody></table>''')
    cargrid.addnext(comparison)
    comparison.addnext(caption_notes)
    # Keep the original article's caution (not a generated interpretation).
    original_caution = one(appearance, "./p")
    klass(original_caution, "cv-article-image-caution")
    caption_notes.addnext(original_caution)
    original_caution.addnext(frag('<a class="cv-article-prefill" href="/choose-two-vehicles.html?left=voxy%3A3&amp;right=serena%3A5#custom-compare-result">VOXY 90系とSERENA C28を選んだ状態で比較する <span aria-hidden="true">→</span></a>'))
    dialog = frag('''<dialog class="cv-article-photo-dialog" aria-labelledby="cv-article-photo-heading">
        <div><h2 id="cv-article-photo-heading">外観を大きく見る</h2><button type="button" aria-label="拡大画像を閉じる">閉じる ×</button></div>
        <img alt=""><p>比較用制作画像。実車の仕様・寸法比を示すものではありません。</p>
      </dialog>''')
    lead_visual.append(dialog)
    body.append(frag('''<script>(()=>{const d=document.querySelector('.cv-article-photo-dialog');if(!d||!d.showModal)return;let previous;document.querySelectorAll('[data-cv-article-expand]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();previous=a;const i=a.querySelector('img'), target=d.querySelector('img');target.src=i.src;target.alt=i.alt;d.showModal();}));d.querySelector('button').addEventListener('click',()=>d.close());d.addEventListener('close',()=>previous&&previous.focus());})();</script>'''))

    # The practical comparison immediately follows the visual/specification evidence.
    compare.set("id", "family-check")
    klass(compare, "cv-article-chapter cv-article-comparison")
    rows = compare.xpath('.//tbody/tr')
    for row in rows:
        cells = row.xpath('./td')
        for cell, label in zip(cells, ["公式資料で分かること", "候補車で試すこと"]):
            cell.set("data-label", label)
    lead.append(compare)
    grades.set("id", "grade-details")
    klass(grades, "cv-article-chapter cv-article-grade-details")
    lead.append(grades)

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
