"""Seamless looping top-down fire for Foundry tiles: flames lick outward and flicker from a hot core.
usage: python3 fx_fire.py -> abtl-e14-fx-fire.webm (256 x 256, VP9 with alpha, 3 s loop at 20 fps)"""
import numpy as np, cv2, subprocess, os
SZ, FPS, T = 256, 20, 3.0
NF = int(FPS*T); P = 64
rng = np.random.default_rng(7)
def grid(beta):
    f = np.fft.fftfreq(P); fx, fy = np.meshgrid(f, f)
    amp = 1/np.maximum(np.hypot(fx, fy), 1/P)**beta
    n = np.real(np.fft.ifft2(amp*np.exp(2j*np.pi*rng.random((P, P)))))
    return ((n-n.mean())/n.std()).astype(np.float32)
G1, G2 = grid(2.0), grid(1.4)
yy, xx = np.mgrid[0:SZ, 0:SZ].astype(np.float32)
cx = cy = SZ/2 - 0.5
r = np.hypot(xx-cx, yy-cy)/(SZ/2)
th = np.arctan2(yy-cy, xx-cx)
os.makedirs('_f', exist_ok=True)
for f in range(NF):
    t = f/NF
    # polar sampling: angle wraps around the periodic grid, radius scrolls outward by exactly one/two grid periods per loop
    u = (th/(2*np.pi)+0.5)*P
    v1 = (r*P*0.9 - t*P) % P; v2 = (r*P*1.7 - 2*t*P) % P
    n1 = cv2.remap(G1, u.astype(np.float32), v1.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    n2 = cv2.remap(G2, (u*2) % P, v2.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    n = 0.65*n1 + 0.35*n2
    heat = np.clip(0.95 - r*2.1 + 0.6*n, 0, 1)
    heat = heat**1.6
    # colour ramp: deep red -> orange -> yellow -> near white
    R = np.clip(heat*3.2, 0, 1); Gc = np.clip(heat*2.0-0.45, 0, 1)*0.9; B = np.clip(heat*3-2.6, 0, 1)
    a = np.clip((heat-0.03)*3.5, 0, 1)
    rgba = np.dstack([B*255, Gc*230, R*255, a*255]).astype(np.uint8)   # BGRA
    cv2.imwrite(f'_f/{f:03d}.png', rgba)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i','_f/%03d.png','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','30','-deadline','good','-auto-alt-ref','0','abtl-e14-fx-fire.webm'], check=True)
cv2.imwrite('preview.png', cv2.imread('_f/000.png', cv2.IMREAD_UNCHANGED))
print('ok', os.path.getsize('abtl-e14-fx-fire.webm'))
