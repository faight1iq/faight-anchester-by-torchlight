import cv2,numpy as np
W,H=3600,2400;ft=40
S=cv2.resize(cv2.imread('ship1.jpg'),(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
out=S.copy()
for n,x0,cut in (('stern',30,None),('bow',57,None)):
    r=cv2.resize(cv2.imread(n+'.webp'),(1536,1024));c=cv2.imread(f'crop-{n}.png')
    g1=cv2.cvtColor(c,6).astype(np.float32)/255;g2=cv2.GaussianBlur(cv2.cvtColor(r,6).astype(np.float32),(0,0),2)/255
    M=np.eye(2,3,dtype=np.float32);cc,M=cv2.findTransformECC(g1,g2,M,cv2.MOTION_AFFINE,(3,200,1e-6),None,5);print(n,round(cc,4),M.round(4).tolist())
    r=cv2.warpAffine(r,M,(1536,1024),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    X,Y=round((x0-16.5)*ft),round(19*ft);w,h=33*ft,22*ft
    r=cv2.resize(r,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);base=S[Y:Y+h,X:X+w]
    # match low-frequency colour to the first render
    r=np.clip(r+(cv2.GaussianBlur(base,(0,0),45)-cv2.GaussianBlur(r,(0,0),45)),0,255)
    m=np.ones((h,w),np.float32);f=50
    ramp=np.clip(np.arange(w)/f,0,1);rv=np.clip(np.arange(h)/24,0,1)
    if n=='bow':ramp=np.clip((np.arange(w)-30)/90,0,1)
    m*=np.minimum(ramp,np.clip(np.arange(w)[::-1]/f,0,1))[None];m*=np.minimum(rv,rv[::-1])[:,None]
    out[Y:Y+h,X:X+w]=out[Y:Y+h,X:X+w]*(1-m[...,None])+r*m[...,None]
b,g,rr=out[...,0],out[...,1],out[...,2]
m=np.clip((np.minimum(b,rr)-g-18)/215,0,1);a=1-m;a[a<.1]=0;a=np.where(a>.93,1,a)
k=np.maximum(a,.12)[...,None];mag=np.array([255,0,255],np.float32)
col=np.clip((out-(1-k)*mag)/k,0,255)
# remaining pink fringe on edges
sp=np.clip(np.minimum(col[...,0],col[...,2])-col[...,1],0,None);e=cv2.erode((a>.98).astype(np.uint8),np.ones((9,9)))==0
for i in(0,2):col[...,i]=np.where(e,col[...,i]-sp,col[...,i])
lum=.92;im=np.dstack([col*lum,a*255]).clip(0,255).astype(np.uint8)
cv2.imwrite('abtl-e15-atlas-deck.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite('ship.png',im)
bg=cv2.resize(cv2.imread('abtl-e15-storm-clouds.webp'),(4800,2700));x,y=660,100;k=im[...,3:]/255.
R=bg.copy();R[y:y+H,x:x+W]=R[y:y+H,x:x+W]*(1-k)+im[...,:3]*k;cv2.imwrite('mock.jpg',cv2.resize(R,(1600,900),interpolation=cv2.INTER_AREA));cv2.imwrite('mock-z.jpg',R[900:1700,1250:2850])
cv2.imwrite('mock-z2.jpg',R[900:1700,2500:4100])
