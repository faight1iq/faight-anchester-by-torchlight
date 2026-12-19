# Big seamless storm: quilts flipped/turned copies of the painted storm into a 4096 square that wraps both ways (360 x 360 ft)
import cv2,numpy as np
src=cv2.imread('clouds1.jpg').astype(np.float32);lo=cv2.GaussianBlur(src,(0,0),160);src=np.clip(src-lo+lo.mean((0,1)),0,255)
src=cv2.resize(src,None,fx=1.15,fy=1.15,interpolation=cv2.INTER_CUBIC);sh,sw=src.shape[:2]
N=4096;rng=np.random.default_rng(21);out=np.zeros((N,N,3),np.float32);have=np.zeros((N,N),np.float32)
P=1080;F=230
def var(i):
    v=src if i%2 else cv2.flip(src,1)
    if (i//2)%2:v=cv2.flip(v,0)
    if (i//4)%2:v=cv2.rotate(v,cv2.ROTATE_90_CLOCKWISE)
    return v
def lay(n,F,first):
    step=N/n;cells=[(r,c) for r in range(n) for c in range(n)]
    for k,o in enumerate(rng.permutation(n*n)):
        r,c=cells[o];v=var(int(rng.integers(0,8)));h,w=v.shape[:2];y0=int(rng.integers(0,h-P+1));x0=int(rng.integers(0,w-P+1));p=v[y0:y0+P,x0:x0+P]
        t=np.minimum(np.arange(P),np.arange(P)[::-1]).astype(np.float32);d=np.minimum(t[None],t[:,None])
        q=cv2.GaussianBlur(rng.normal(size=(P,P)).astype(np.float32),(0,0),26);q/=np.abs(q).max()
        m=np.clip((d-F*.5+q*F*.5)/(F*.35),0,1)*np.clip(d/12,0,1);m=m*m*(3-2*m)
        g=np.ix_((np.arange(P)+int(r*step)-130)%N,(np.arange(P)+int(c*step)-130)%N)
        if first:m=np.where(have[g]>0,m,1)
        else:done[g]=np.maximum(done[g],m)
        m=m[...,None].astype(np.float32);out[g]=out[g]*(1-m)+p*m;have[g]=1
done=np.zeros((N,N),np.float32)
lay(5,F,True)      # fills the square, leaves some hard patch edges
lay(7,160,False)   # covers all of it again with feathered edges only
print('feathered cover min',done.min())
print('covered',have.mean())
b=cv2.GaussianBlur(cv2.copyMakeBorder(out,20,20,20,20,cv2.BORDER_WRAP),(0,0),1.6)[20:-20,20:-20];out=np.clip(out+(out-b)*.5,0,255).astype(np.uint8)
cv2.imwrite('abtl-e15-storm-sky.webp',out,[cv2.IMWRITE_WEBP_QUALITY,84])
s=cv2.resize(out,(700,700),interpolation=cv2.INTER_AREA);cv2.imwrite('sky2.jpg',np.tile(s,(2,2,1)))
cv2.imwrite('skyz.jpg',np.roll(np.roll(out,700,0),700,1)[:1400,:1400])
# large-scale banks of light and dark (periodic), so it reads as a storm from far out
f=np.fft.fftfreq(N)*N;R=np.sqrt(f[None]**2+f[:,None]**2);R[0,0]=1;S=np.fft.fft2(np.random.default_rng(4).normal(size=(N,N)))/R**1.9;S[R<1.5]*=.5;S[R>60]=0;S[0,0]=0
n=np.fft.ifft2(S).real;n=np.clip(n/n.std(),-2.2,2.2).astype(np.float32)
o=cv2.imread('abtl-e15-storm-sky.webp').astype(np.float32);g=(1+.27*n)[...,None];o=np.clip(o*g*np.array([1.02,1.0,.98],np.float32)+6*np.maximum(n,0)[...,None],0,255).astype(np.uint8)
cv2.imwrite('abtl-e15-storm-sky.webp',o,[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite('sky2.jpg',np.tile(cv2.resize(o,(700,700),interpolation=cv2.INTER_AREA),(2,2,1)))
