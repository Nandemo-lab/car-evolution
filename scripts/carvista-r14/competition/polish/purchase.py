"""Mark existing native purchase workspace; leave all financial controls and scripts intact."""
import re

def transform(html: str) -> str:
    main = re.search(r'<main\b[^>]*cv-comparison-workspace[^>]*>', html)
    if not main:
        raise ValueError("Comparison workspace missing")
    return html[:main.end()-1] + " data-cv-polish-purchase>" + html[main.end():]
