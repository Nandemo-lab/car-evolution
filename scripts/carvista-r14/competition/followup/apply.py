"""Apply one response to both blind reviews to a new private candidate."""
from pathlib import Path
import importlib.util,os,shutil,sys
HERE=Path(__file__).resolve().parent;src=Path(sys.argv[1]).resolve();dst=Path(sys.argv[2]).resolve()
if src==dst or dst.exists():raise SystemExit('Use a new isolated directory')
routes={'home':['index.html'],'vehicle':['cars/voxy.html','cars/n-box.html'],'article':['voxy90-serena-c28-family-compare.html']}
if not (src/'selected.css').exists():raise ValueError('Selected candidate required')
shutil.copytree(src,dst,copy_function=os.link)
for name,paths in routes.items():
 css='cv-competition-follow-'+name+'.css'
 shutil.copyfile(HERE/(name+'.css'),dst/css)
 module_path=HERE/(name+'.py')
 for route in paths:
  p=dst/route
  if module_path.exists():
   spec=importlib.util.spec_from_file_location('transform_'+name,module_path);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
   s=mod.transform(p.read_text())
  else:s=p.read_text()
  s=s.replace('</head>','<link rel="stylesheet" href="/'+css+'"></head>',1)
  p.unlink();p.write_text(s)
print('Review-only response: '+str(dst))
