import sys
from PIL import Image
import numpy as np
src,outdir=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGB'); a=np.asarray(im).astype(float)
# distance from white -> alpha (soft matte, un-premultiply against white)
mn=a.min(axis=2)
alpha=np.clip((255-mn)/255*1.0,0,1)
alpha=np.clip((alpha-0.06)/0.94,0,1)  # remove faint background texture
rgb=np.where(alpha[...,None]>0, (a-255*(1-alpha[...,None]))/np.maximum(alpha[...,None],1e-3),255)
rgb=np.clip(rgb,0,255)
out=np.dstack([rgb,alpha*255]).astype(np.uint8)
o=Image.fromarray(out,'RGBA'); bbox=o.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); print('bbox',bbox)
pad=12; b=(max(0,bbox[0]-pad),max(0,bbox[1]-pad),min(o.width,bbox[2]+pad),min(o.height,bbox[3]+pad))
full=o.crop(b); full.save(f'{outdir}/mhz-logo-horizontal.png',optimize=True); print('full',full.size)
# symbol: columns left of text. find gap between mark and wordmark
A=np.asarray(full.getchannel('A'))>40; cols=A.any(axis=0)
# find largest run of empty columns in the middle
runs=[];start=None
for i,c in enumerate(cols):
    if not c and start is None: start=i
    if c and start is not None: runs.append((start,i)); start=None
runs=[r for r in runs if r[0]>50]; gap=max(runs,key=lambda r:r[1]-r[0]); print('gap',gap)
sym=full.crop((0,0,gap[0]+4,full.height)); sb=sym.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); sym=sym.crop(sb)
sym.save(f'{outdir}/mhz-mark.png',optimize=True); print('mark',sym.size)
word=full.crop((gap[1]-4,0,full.width,full.height)); wb=word.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); word=word.crop(wb)
word.save(f'{outdir}/mhz-wordmark.png',optimize=True); print('word',word.size)
# palette: cluster saturated opaque pixels
px=np.asarray(full).reshape(-1,4); px=px[px[:,3]>250][:,:3].astype(float)
sat=px.max(1)-px.min(1); px=px[sat>80]
cent=px[np.random.default_rng(0).choice(len(px),6,replace=False)]
for _ in range(30):
    d=((px[:,None,:]-cent[None])**2).sum(2); l=d.argmin(1)
    cent=np.array([px[l==k].mean(0) if (l==k).any() else cent[k] for k in range(6)])
cnt=np.bincount(l,minlength=6)
for c,n in sorted(zip(cent,cnt),key=lambda x:-x[1]): print('#%02X%02X%02X'%tuple(int(round(v)) for v in c), n)
