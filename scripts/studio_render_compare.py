"""Compare visible rendered art against independently fixed production screenshots."""
import base64,json,pathlib,zlib
from PIL import Image
from studio_floor_guard import require,sha
DETAIL_LOCK_SHA='30f8dde806386a6aca94843972ed3e79790014adb6d37b285a59154ae4d6fcea'

def sharpness(image):
 p=list(image.convert('L').resize((96,72),Image.Resampling.BOX).getdata())
 return sum(abs(4*p[y*96+x]-p[y*96+x-1]-p[y*96+x+1]-p[(y-1)*96+x]-p[(y+1)*96+x]) for y in range(1,71) for x in range(1,95))/(94*70)

def load_detail_lock(path,lock):
 raw=pathlib.Path(path).read_bytes()
 require(sha(raw)==DETAIL_LOCK_SHA,'detailed visual lock changed')
 o=json.loads(raw);rows=o['renders']
 require(o['artifactSha256']==lock['artifactSha256'] and set(rows)==set(lock['renders']),'detailed lock reference mismatch')
 for k,v in rows.items():
  require(v['png']==lock['renders'][k]['originalPngSha256'] and len(zlib.decompress(base64.b64decode(v['gray'],validate=True)))==48*36 and v['edge']>0,'invalid local reference '+k)
 return rows

def max_tile(errors,w,h,channels,tile):
 return max(sum(errors[(y*w+x)*channels+c] for y in range(yy,min(yy+tile,h)) for x in range(xx,min(xx+tile,w)) for c in range(channels))/(min(tile,h-yy)*min(tile,w-xx)*channels)
   for yy in range(0,h,tile) for xx in range(0,w,tile))

def compare_art(image,reference,css_size=None,detail=None):
 image=image.convert('RGB')
 if css_size is None:css_size=image.size
 w,h=reference['size']
 require(abs(css_size[0]/w-1)<=.075 and abs(css_size[1]/h-1)<=.075,'art frame size changed')
 actual=image.resize((24,18),Image.Resampling.BOX).tobytes()
 expected=base64.b64decode(reference['pixels'],validate=True)
 require(len(actual)==len(expected)==24*18*3,'invalid visual sample')
 errors=[abs(a-b) for a,b in zip(actual,expected)]
 mean=sum(errors)/len(errors);large=sum(x>18 for x in errors)/len(errors);p95=sorted(errors)[int(len(errors)*.95)]
 local=max_tile(errors,24,18,3,3)
 require(mean<=5.0 and p95<=18 and large<=.05 and local<=18,f'visual regression mean={mean:.3f} p95={p95} large={large:.3f} local={local:.3f}')
 result={'mean':round(mean,4),'p95':p95,'large':round(large,4),'localRGB':round(local,4)}
 if detail is not None:
  gray=image.convert('L').resize((48,36),Image.Resampling.BOX).tobytes()
  fixed=zlib.decompress(base64.b64decode(detail['gray'],validate=True))
  require(len(fixed)==len(gray)==48*36,'invalid high-resolution reference')
  diffs=[abs(a-b) for a,b in zip(gray,fixed)]
  patch=max_tile(diffs,48,36,1,6)
  ratio=sharpness(image)/detail['edge']
  require(sum(diffs)/len(diffs)<=5 and patch<=17 and .80<=ratio<=1.35,f'local visual regression patch={patch:.2f} sharpness={ratio:.3f}')
  result.update(localGray=round(patch,4),sharpnessRatio=round(ratio,4))
 return result
