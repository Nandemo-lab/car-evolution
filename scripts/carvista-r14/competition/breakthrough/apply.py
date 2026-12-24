"""Build fresh five-route review candidate; keep fixed prior candidate unchanged."""
from pathlib import Path
import importlib.util,os,shutil,sys
here=Path(__file__).resolve().parent
src,dst=map(lambda x:Path(x).resolve(),sys.argv[1:3])
if src==dst or dst.exists():raise SystemExit('New private directory required')
if not (src/'cv-competition-follow-article.css').is_file():raise ValueError('Wrong source candidate')
shutil.copytree(src,dst,copy_function=os.link)
routes={'home':['index.html'],'vehicle':['cars/voxy.html','cars/n-box.html'],'article':['voxy90-serena-c28-family-compare.html'],'purchase':['choose-two-vehicles.html']}
shutil.copyfile(here/'shared.css',dst/'cv-breakthrough-shared.css')
for kind,paths in routes.items():
    module=here/(kind+'.py');style=here/(kind+'.css')
    if style.exists():shutil.copyfile(style,dst/('cv-breakthrough-'+kind+'.css'))
    for route in paths:
        p=dst/route;s=p.read_text()
        if module.exists():
            spec=importlib.util.spec_from_file_location('transform_'+kind,module);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
            s=mod.transform(s)
        styles='<link rel="stylesheet" href="/cv-breakthrough-shared.css">'
        if style.exists():styles+='<link rel="stylesheet" href="/cv-breakthrough-'+kind+'.css">'
        s=s.replace('</head>',styles+'</head>',1)
        p.unlink();p.write_text(s)
print('Private review candidate: '+str(dst))
