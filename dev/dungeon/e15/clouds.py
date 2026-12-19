import cv2,numpy as np
a=cv2.imread('clouds1.jpg').astype(np.float32);h,w=a.shape[:2]
# even out left-right brightness drift, then cross-blend the last strip into the first so x wraps
col=cv2.GaussianBlur(a.mean(2).mean(0)[None],(0,0),w/10,borderType=cv2.BORDER_REFLECT)[0];a*= (col.mean()/col)[None,:,None]
b=260;out=a[:,:w-b].copy();t=np.linspace(0,1,b)
# irregular blend edge so no straight line shows
rng=np.random.default_rng(5);n=cv2.GaussianBlur(rng.normal(size=(h,b)).astype(np.float32),(0,0),22);n/=np.abs(n).max()
m=np.clip((t[None]-.5+n*.38)/.34+.5,0,1);m=m*m*(3-2*m)
m=m*np.clip(t/.06,0,1)[None]+0;m=np.maximum(m,np.clip((t-.94)/.06,0,1)[None])
out[:,:b]=a[:,:b]*m[...,None]+a[:,w-b:]*(1-m[...,None])
# same vertically, so the tile can also drift up or down
def wrapv(i,b):
    h=i.shape[0];o=i[:h-b].copy();t=np.linspace(0,1,b);W=i.shape[1]
    r=np.random.default_rng(9).normal(size=(b,W)).astype(np.float32);r=np.concatenate([r,r,r],1);r=cv2.GaussianBlur(r,(0,0),18)[:,W:2*W];r/=np.abs(r).max()
    m=np.clip((t[:,None]-.5+r*.38)/.34+.5,0,1);m=m*m*(3-2*m);m=m*np.clip(t/.06,0,1)[:,None];m=np.maximum(m,np.clip((t-.94)/.06,0,1)[:,None])
    o[:b]=i[:b]*m[...,None]+i[h-b:]*(1-m[...,None]);return o
out=wrapv(out,130)
print(out.shape)
# upscale with wrapped padding so the seam stays exact: 2560 x 1440
p=cv2.copyMakeBorder(out,40,40,40,40,cv2.BORDER_WRAP);H,W=out.shape[:2];TW,TH=2560,1440
M=np.float32([[TW/W,0,-40*TW/W],[0,TH/H,-40*TH/H]]);big=cv2.warpAffine(p,M,(TW,TH),flags=cv2.INTER_CUBIC)
bl=cv2.GaussianBlur(cv2.copyMakeBorder(big,30,30,30,30,cv2.BORDER_WRAP),(0,0),2.2)[30:-30,30:-30];big=np.clip(big+(big-bl)*.6,0,255)
cv2.imwrite('abtl-e15-storm-clouds.webp',big.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite('seam.png',cv2.resize(np.roll(np.roll(big,TW//2,1),TH//2,0),(1280,720),interpolation=cv2.INTER_AREA))
# wisps: periodic fractal noise by FFT, stretched along x, with alpha
w2,h2=2048,1152;r=np.random.default_rng(11);fx=np.fft.fftfreq(w2)*w2;fy=np.fft.fftfreq(h2)*h2
def noise(sx,sy,p):
    f=np.sqrt((fx[None]*sx)**2+(fy[:,None]*sy)**2);f[0,0]=1;S=np.fft.fft2(r.normal(size=(h2,w2)))/f**p;S[0,0]=0;n=np.fft.ifft2(S).real;return n/n.std()
n=noise(1.9,1,1.75);d=noise(1.5,1,1.25);v=n+.22*d
al=np.clip((v-.55)/1.9,0,1)**1.25*.62
sh=np.roll(v,(-9,-7),(0,1))-v;lum=np.clip(148+sh*95+d*6,90,205)
im=np.dstack([lum*1.04,lum*.98,lum*.95,al*255]).clip(0,255).astype(np.uint8)
cv2.imwrite('abtl-e15-storm-wisps.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84])
c=cv2.resize(big,(w2,h2));k=al[...,None];cv2.imwrite('both.png',cv2.resize(c*(1-k)+im[...,:3]*k,(1280,720)))
