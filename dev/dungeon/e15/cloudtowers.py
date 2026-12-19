# Cuts the painted cloud towers (green background) into tokens at 20 px per ft and traces the ring for their terrain walls
import cv2,numpy as np,json
out={}
for n,W in (('a',110),('b',90),('c',70)):
    im=cv2.imread(f't-{n}.jpg').astype(np.float32);B,G,R=cv2.split(im)
    ex=G-np.maximum(B,R);a=np.clip(1-(ex-8)/95,0,1);m=np.maximum(B,R)
    # recover edge colour: remove the green that shows through, then cap any green left over
    A=np.maximum(a,.05);C=np.dstack([B/A,(G-255*(1-a))/A,R/A]);C[...,1]=np.minimum(C[...,1],(C[...,0]+C[...,2])/2*1.02);C=np.clip(C,0,255)
    # edge pixels take the colour of solid cloud next to them
    solid=(a>.97).astype(np.float32);bl=cv2.GaussianBlur(C*solid[...,None],(0,0),5)/np.maximum(cv2.GaussianBlur(solid,(0,0),5),1e-3)[...,None];C=np.where((a>.97)[...,None],C,bl)
    num,lab,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8));k=1+np.argmax(st[1:,4]);keep=cv2.dilate((lab==k).astype(np.uint8),np.ones((9,9)));a=a*keep
    soft=cv2.GaussianBlur(cv2.erode(a,np.ones((5,5))),(0,0),4);a=np.minimum(a,np.clip(soft*1.25,0,1))          # softer rim
    ys,xs=np.where(a>.04);y0,y1,x0,x1=max(0,ys.min()-6),ys.max()+7,max(0,xs.min()-6),xs.max()+7
    C,a=C[y0:y1,x0:x1],a[y0:y1,x0:x1];H=round(W*C.shape[0]/C.shape[1]/2.5)*2.5;w,h=int(W*20),int(H*20)
    C=cv2.resize(C,(w,h),interpolation=cv2.INTER_CUBIC);a=np.clip(cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC),0,1)
    C=np.clip(C+(C-cv2.GaussianBlur(C,(0,0),2))*.4,0,255)
    cv2.imwrite(f'abtl-e15-cloudtower-{n}.webp',np.dstack([C,a*250]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    cs,_=cv2.findContours((cv2.GaussianBlur(a.astype(np.float32),(0,0),20)>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    hull=cv2.convexHull(max(cs,key=cv2.contourArea));e=8
    while len(p:=cv2.approxPolyDP(hull,e,True))>13:e+=4
    out[n]={'w':W,'h':H,'ring':[[round(float(q[0][0])/20,1),round(float(q[0][1])/20,1)] for q in p]}
json.dump(out,open('towers.json','w'));print({k:(v['w'],v['h'],len(v['ring'])) for k,v in out.items()})
bg=cv2.resize(cv2.imread('../art/abtl-e15-storm-sky.webp'),(7200,7200))[:1900,:2400].astype(np.float32)
for n,(ox,oy) in zip('abc',((20,40),(1300,700),(250,1050))):
    im=cv2.imread(f'abtl-e15-cloudtower-{n}.webp',-1);im=cv2.resize(im,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA).astype(np.float32);h,w=im.shape[:2];A=im[...,3:]/255
    bg[oy:oy+h,ox:ox+w]=bg[oy:oy+h,ox:ox+w]*(1-A)+im[...,:3]*A
    cv2.polylines(bg,[(np.array(out[n]['ring'])*11+[ox,oy]).astype(np.int32)],True,(80,220,255),2)
cv2.imwrite('mock2.jpg',bg)
