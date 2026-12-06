# Stiahne obrazky/videa z tools/xv-src.txt a pripravi ich pre appku.
# riadok: nazov typ url   (typ: bg | fl | ball | vid)
import os, subprocess, urllib.request, io
import numpy as np
from PIL import Image
OUT=["docs/xv","FireUp-projekt/app/src/main/assets/www/xv"]
for o in OUT: os.makedirs(o,exist_ok=True)
def save(img_bytes_or_path,name):
    for o in OUT:
        p=os.path.join(o,name)
        if isinstance(img_bytes_or_path,bytes): open(p,"wb").write(img_bytes_or_path)
        else: subprocess.run(["cp",img_bytes_or_path,p],check=True)
def alpha_from_black(im):
    a=np.asarray(im.convert("RGB")).astype(np.float32)
    m=a.max(axis=2)
    al=np.clip((m-10)/(255-10),0,1)
    rgb=np.where(al[...,None]>0.01,np.clip(a/np.maximum(m[...,None],1)*255,0,255),0)
    out=np.dstack([rgb,al*255]).astype(np.uint8)
    return Image.fromarray(out,"RGBA")
for line in open("tools/xv-src.txt"):
    line=line.strip()
    if not line or line.startswith("#"): continue
    name,kind,url=line.split()
    ext=".mp4" if kind=="vid" else ".webp"
    if os.path.exists(os.path.join(OUT[0],name+ext)) and not kind.startswith("vid"): continue
    data=urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"}),timeout=120).read()
    if kind=="vidfl":
        open("/tmp/in.mp4","wb").write(data)
        subprocess.run("rm -rf /tmp/fr && mkdir /tmp/fr",shell=True,check=True)
        subprocess.run(["ffmpeg","-y","-i","/tmp/in.mp4","-t","5","-vf","fps=12,scale=180:180","/tmp/fr/%03d.png"],check=True)
        fr=[alpha_from_black(Image.open("/tmp/fr/"+f)) for f in sorted(os.listdir("/tmp/fr"))]
        b=io.BytesIO();fr[0].save(b,"WEBP",save_all=True,append_images=fr[1:],duration=83,loop=0,quality=55,method=6)
        save(b.getvalue(),name+".webp");continue
    if kind=="vid":
        open("/tmp/in.mp4","wb").write(data)
        subprocess.run(["ffmpeg","-y","-i","/tmp/in.mp4","-vf","scale=540:-2,fps=24","-c:v","libx264","-preset","slow","-crf","30","-pix_fmt","yuv420p","-an","-movflags","+faststart","/tmp/out.mp4"],check=True)
        save("/tmp/out.mp4",name+".mp4"); continue
    im=Image.open(io.BytesIO(data))
    if kind=="badge":
        from PIL import ImageDraw
        im=im.convert("RGB")
        a=np.asarray(im).astype(np.float32);m=a.max(axis=2)>24
        ys,xs=np.where(m)
        if len(xs):
            cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;r=max(xs.max()-xs.min(),ys.max()-ys.min())/2
            im=im.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r)))
        im=im.resize((320,320),Image.LANCZOS)
        mk=Image.new("L",(1280,1280),0);ImageDraw.Draw(mk).ellipse((4,4,1276,1276),fill=255);mk=mk.resize((320,320),Image.LANCZOS)
        im.putalpha(mk);b=io.BytesIO();im.save(b,"WEBP",quality=86,method=6);save(b.getvalue(),name+".webp");continue
    if kind=="bg":
        im=im.convert("RGB");im.thumbnail((720,1280),Image.LANCZOS)
        b=io.BytesIO();im.save(b,"WEBP",quality=78,method=6);save(b.getvalue(),name+".webp")
    else:
        im=im.convert("RGB").resize((320,320),Image.LANCZOS)
        im=alpha_from_black(im)
        b=io.BytesIO();im.save(b,"WEBP",quality=86,method=6);save(b.getvalue(),name+".webp")
print("done")
