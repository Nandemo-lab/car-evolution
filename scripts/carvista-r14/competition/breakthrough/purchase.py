"""Opt-in mobile form redesign, keeping the original financial engine and form."""
from pathlib import Path
import re,sys

def transform(source):
    # Do not serialize or rebuild the form; native control identity matters.
    m=re.search(r'<form\b[^>]*\bid="custom-compare"[^>]*>',source)
    if not m: raise ValueError("Native comparison form missing")
    t=m.group()
    if 'data-cv-breakthrough' in t: return source
    return source[:m.start()]+t[:-1]+' data-cv-breakthrough="selection">'+source[m.end():]

if __name__=='__main__':
    a,b=map(Path,sys.argv[1:3])
    if a.resolve()==b.resolve(): raise ValueError("Isolated output must differ")
    b.write_text(transform(a.read_text()),encoding='utf-8')
