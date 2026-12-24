"""Apply B only to an isolated preview, preserving all original asset references."""
from pathlib import Path
import shutil, sys
src=Path(sys.argv[1]).resolve();dst=Path(sys.argv[2]).resolve()
if src==dst or dst.exists():raise SystemExit('Use a fresh isolated output directory')
shutil.copytree(src,dst,copy_function=__import__('os').link)
for n in ('index.html','choose-two-vehicles.html'):
 p=dst/n;t=p.read_text();p.unlink();p.write_text(t.replace('</head>','<link rel="stylesheet" href="/competition-b.css"></head>'))
shutil.copyfile(Path(__file__).with_name('competition-b.css'),dst/'competition-b.css')
