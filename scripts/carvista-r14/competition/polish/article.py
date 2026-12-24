"""Place the source-backed seating decision and exterior comparison in one editorial spread."""
import re

def transform(html: str) -> str:
    head = re.search(r'<main\b[^>]*data-family-editorial[^>]*>', html)
    appearance = re.search(r'<section class="family-visual" id="family-appearance">.*?</section>', html, re.S)
    seating = re.search(r'<section class="family-seat-decision"[^>]*>.*?</section>', html, re.S)
    if not head or not appearance or not seating or appearance.end() != seating.start():
        raise ValueError("Expected fixed family comparison sources")
    seat = seating.group()
    test = re.search(r'<div class="family-seat-test">.*?</div>(?=</section>)', seat, re.S)
    if not test:
        raise ValueError("Expected source-backed seat test")
    seat = seat[:test.start()] + seat[test.end():]
    # Use the original sections, with their original anchors, data, citations
    # and image disclosures. Move the practical check AFTER the visual spread.
    spread = '<div class="cv-polish-dossier">' + seat + appearance.group() + '</div>' + test.group()
    html = html[:appearance.start()] + spread + html[seating.end():]
    html = html[:head.end()-1] + ' data-cv-polish-article>' + html[head.end():]
    return html
