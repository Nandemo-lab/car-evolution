"""Build representative review stage directly from native official application output.
Only five HTML routes replaced; no release, no deploy, no main merge.
The input must be a fresh build of the exact reviewed application source.
"""
import argparse
from pathlib import Path
import shutil
import home, purchase, vehicle, article, chrome
HERE=Path(__file__).parent
def compose(raw,out):
    raw=raw.resolve();out=out.resolve()
    if raw==out or out.exists(): raise ValueError('Use a new, isolated output directory')
    home.mount(raw,out)
    p=out/'choose-two-vehicles.html'
    s=purchase.transform((raw/p.name).read_text(encoding='utf8'));p.unlink();p.write_text(s,encoding='utf8')
    for ext in ('css','js'): shutil.copyfile(HERE/('purchase.'+ext),out/('cv-clean-purchase.'+ext))
    vehicle.mount(raw,out)
    p=out/article.ROUTE
    s=article.transform((raw/article.ROUTE).read_text(encoding='utf8'));p.unlink();p.write_text(s,encoding='utf8')
    shutil.copyfile(HERE/'article.css',out/'cv-clean-article.css')
    for route in ('index.html','cars/voxy.html','cars/n-box.html','choose-two-vehicles.html',article.ROUTE):
        target=out/route
        content=chrome.transform(target.read_text(encoding='utf8'),route)
        target.unlink();target.write_text(content,encoding='utf8')
    shutil.copyfile(HERE/'chrome.css',out/'cv-clean-chrome.css')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('raw',type=Path);p.add_argument('out',type=Path);a=p.parse_args();compose(a.raw,a.out)
