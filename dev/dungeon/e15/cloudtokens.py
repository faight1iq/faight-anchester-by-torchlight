# Cloud bank tokens for 15.01 (20 px per ft) and the outline each one's terrain walls follow
import cv2,numpy as np,json
src=cv2.imread('../art/clouds1.jpg').astype(np.float32)
lo=cv2.GaussianBlur(src,(0,0),140);src=np.clip(src-lo+lo.mean((0,1)),0,255)
def noise(h,w,s,rng):
    n=sum(cv2.resize(rng.normal(size=(max(3,int(h/q)+2),max(3,int(w/q)+2))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*a for q,a in((s,1),(s/2,.5),(s/4,.28),(s/9,.15),(s/20,.08)));return n/np.abs(n).max()
out={}
for name,W,H,seed in (('a',110,70,3),('b',90,60,8),('c',70,50,15)):
    w,h=W*20,H*20;rng=np.random.default_rng(seed)
    s=cv2.resize(src,None,fx=max(1.25,(w+60)/src.shape[1],(h+60)/src.shape[0]),fy=max(1.25,(w+60)/src.shape[1],(h+60)/src.shape[0]),interpolation=cv2.INTER_CUBIC)
    y0=int(rng.integers(0,s.shape[0]-h));x0=int(rng.integers(0,s.shape[1]-w));p=s[y0:y0+h,x0:x0+w]
    g=p.mean(2);g=(g-np.percentile(g,2))/(np.percentile(g,99)-np.percentile(g,2));g=np.clip(g,0,1)**.8
    y,x=np.mgrid[0:h,0:w].astype(np.float32);u=(x-w/2)/(w/2);v=(y-h/2)/(h/2);r=np.sqrt(u*u+v*v)
    f=r+noise(h,w,360,rng)*.24
    a=np.clip((.86-f)/.24,0,1);a=a*a*(3-2*a);a*=np.clip((1-np.maximum(abs(u),abs(v)))/.06,0,1)
    body=np.clip(1-f,0,1)
    lit=(.30+.62*g)*(.78+.34*body)-.10*v            # storm light from above
    hue=cv2.GaussianBlur(p,(0,0),12);hue=hue/hue.mean(2,keepdims=True)
    col=np.clip(lit[...,None]*255*(hue*.35+.65*np.array([1.06,.98,.97],np.float32)),0,255)
    A=a*(.80+.14*g)
    cv2.imwrite(f'abtl-e15-cloud-{name}.webp',np.dstack([col,A*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
    pts=[]
    sm=cv2.GaussianBlur(a.astype(np.float32),(0,0),25)
    for k in range(14):
        t=2*np.pi*k/14;R=0
        for q in np.linspace(0,1,400):
            X=int(w/2+np.cos(t)*q*(w/2-1));Y=int(h/2+np.sin(t)*q*(h/2-1))
            if sm[Y,X]>.55:R=q
        pts.append([round(W/2+np.cos(t)*R*W/2,1),round(H/2+np.sin(t)*R*H/2,1)])
    out[name]={'w':W,'h':H,'ring':pts}
json.dump(out,open('clouds.json','w'))
bg=cv2.resize(cv2.imread('../art/abtl-e15-storm-sky.webp'),(7200,7200))[:1700,:2900].astype(np.float32)
px=40
for n,(ox,oy) in zip('abc',((40,60),(1060,0),(500,800))):
    im=cv2.imread(f'abtl-e15-cloud-{n}.webp',-1);im=cv2.resize(im,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA).astype(np.float32);h,w=im.shape[:2];A=im[...,3:]/255
    bg[oy:oy+h,ox:ox+w]=bg[oy:oy+h,ox:ox+w]*(1-A)+im[...,:3]*A
    cv2.polylines(bg,[(np.array(out[n]['ring'])*12+[ox,oy]).astype(np.int32)],True,(80,220,255),3)
cv2.imwrite('mock.jpg',bg[:,:2200])
