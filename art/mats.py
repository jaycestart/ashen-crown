# 사진 질감(Poly Haven, CC0)으로 땅·돌·나무 14장을 굽는다: assets/mat_c.webp(색) mat_h.webp(높이). 원본은 hanjul·solbreak 의 downloads
import numpy as np
from PIL import Image
A,B='../hanjul/downloads/polyhaven/tex/','../solbreak/downloads/polyhaven/tex/';S=1024
rng=np.random.default_rng(7);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));mix=lambda a,b,t:a+(b-a)*t
fx,fy=np.fft.fftfreq(S)[None]*2*np.pi,np.fft.fftfreq(S)[:,None]*2*np.pi
def noise(sc,ax=1,ay=1,p=1.6):
    n=np.fft.fft2(rng.normal(0,1,(S,S)));k=np.hypot(fx*ax,fy*ay)*S/6.283;n*=1/(1+(k/sc)**2)**p;h=np.real(np.fft.ifft2(n));h=(h-h.mean())/h.std();return np.clip(.5+h*.2,0,1)
def blur(h,s):return np.real(np.fft.ifft2(np.fft.fft2(h)*np.exp(-(fx**2+fy**2)*s*s/2)))
def load(n,d):
    o=lambda s:np.asarray(Image.open(f'{d}{n}_{s}.jpg').convert('RGB').resize((S,S),Image.LANCZOS)).astype('f8')/255
    c,a,m=o('Diffuse'),o('arm'),o('nor_gl');nz=np.maximum(m[...,2]*2-1,.25);p,q=-(m[...,0]*2-1)/nz,(m[...,1]*2-1)/nz # 결 → 높이(푸리에 적분)
    d2=fx**2+fy**2;d2[0,0]=1;H=(-1j*fx*np.fft.fft2(p)-1j*fy*np.fft.fft2(q))/d2;H[0,0]=0;h=np.real(np.fft.ifft2(H));h-=blur(h,60);lo,hi=np.percentile(h,[1,99]);h=np.clip((h-lo)/(hi-lo),0,1);return c*(.4+.6*a[...,:1]),h
lum=lambda c:(c@np.array([.3,.59,.11]))[...,None]
def tone(c,mean,sat=1,con=1):
    l=lum(c);c=l+(c-l)*sat;m=c.mean((0,1));c=(c/np.maximum(m,1e-3)-1)*con+1;return np.clip(c,0.05,3)*np.array(mean)
P={}
def get(n):
    if n not in P:P[n]=load(n,A if n in('leafy_grass','brown_mud_leaves_01','snow_02','rock_face_03','cliff_side','bark_brown_02','weathered_brown_planks','clay_roof_tiles_02','moon_01','denim_fabric') else B)
    return P[n]
def cells(n,jit=.8):
    g=rng.random((n,n,3));y,x=np.mgrid[0:S,0:S]/S*n;F1=np.full((S,S),9.);F2=F1.copy();I=np.zeros((S,S,3))
    for dy in range(-1,2):
        for dx in range(-1,2):
            i,j=(np.floor(y).astype(int)+dy)%n,(np.floor(x).astype(int)+dx)%n;q=g[i,j];d=np.hypot(np.floor(x)+dx+.5+(q[...,0]-.5)*jit-x,np.floor(y)+dy+.5+(q[...,1]-.5)*jit-y)
            m=d<F1;F2=np.where(m,F1,np.minimum(F2,d));I=np.where(m[...,None],q,I);F1=np.where(m,d,F1)
    return F2-F1,I
def ashlar(nx,ny,gap,w):
    y,x=np.mgrid[0:S,0:S]/S;v=y*ny+w*.16;r=np.floor(v).astype(int)%ny;k=np.random.default_rng(3).random((ny,nx+1,3));u=x*nx+(r%2)*.5+w*.12+k[r,0,0]*.3;c=np.floor(u).astype(int)%nx;a=(u%1)/nx*S;b=(v%1)/ny*S;W,Hh=S/nx,S/ny
    d=np.minimum(np.minimum(a,W-a),np.minimum(b,Hh-b));return ss(gap*.35,gap*1.5,d),k[r,c],d
def shift(img,I):y,x=np.mgrid[0:S,0:S];return img[(y+(I[...,0]*997).astype(int))%S,(x+(I[...,1]*991).astype(int))%S]
R=[];n1,n2,n3=noise(5),noise(14),noise(60)
def out(c,h):R.append((np.clip(c,0,1),np.clip(h,0,1)))
g,gh=get('leafy_grass');mu,mh=get('brown_mud_leaves_01');t=ss(.52,.7,n1)[...,None]*.55
out(mix(tone(g,(.255,.262,.125),.8,1.25),tone(mu,(.27,.225,.15),.8,1.1),t),mix(gh,mh,t[...,0]))
d,dh=get('dirt');t=ss(.45,.65,n2)[...,None]*.6;out(mix(tone(d,(.285,.26,.222),.5,1.5),tone(mu,(.23,.21,.175),.4,1.2),t),mix(dh,mh,.5))
r,rh=get('rock_face_03');cl,ch=get('cliff_side');t=ss(.42,.62,n1)[...,None]*.5;rk=mix(tone(r,(.37,.355,.33),.55,1.15),tone(cl,(.37,.35,.31),.4,1),t);out(rk,mix(rh,ch,t[...,0]))
s,sh=get('snow_02');out(np.clip(tone(s,(.83,.87,.93),.3,.35),0,1),sh*.6+n2*.4)
def stone(nx,ny,gap,cols,moss):
    gp,I,dd=ashlar(nx,ny,gap,n2*.6+n3*.4);p=shift(tone(r,(1,1,1),.35,.9),I);ph=shift(rh,I);c=p*mix(np.array(cols[0]),np.array(cols[1]),I[...,2:3])*(.72+.56*n1[...,None]);ed=ss(gap*4,gap,dd)[...,None];c=c*(1-.22*ed);c=mix(np.array([.105,.095,.08])*(.7+.6*n3[...,None]),c,gp[...,None]);h=gp*(.5+.16*I[...,0]+.34*(ph-.5))+.06
    if moss:
        m=(ss(.5,.68,n1*.55+n2*.35+(1-gp)*.16+n3*.05))[...,None]*.8;c=mix(c,tone(g,(.155,.17,.08),.7,1.2),m);h=h+m[...,0]*.12*gh
    return c,h
out(*stone(4,8,5,((.33,.315,.29),(.47,.44,.39)),0))
E_,I=cells(6,.75);gp=ss(.015,.085,E_+(n3-.5)*.05);p=shift(tone(get('concrete_pavement')[0],(1,1,1),.3,1),I)*.5+shift(tone(r,(1,1,1),.3,.8),I)*.5;c=p*mix(np.array([.31,.295,.27]),np.array([.45,.42,.37]),I[...,2:3])*(.65+.7*n1[...,None])*(.75+.25*ss(.05,.25,E_))[...,None];out(mix(np.array([.1,.088,.07]),c,gp[...,None]),gp*(.55+.14*I[...,0]+.3*(shift(rh,I)-.5))+.05)
w,wh=get('weathered_brown_planks');out(tone(w,(.29,.205,.135),.75,1.3),wh)
b,bh=get('beige_wall_001');dp,dph=get('damaged_plaster');t=ss(.5,.72,n1*.7+n2*.3)[...,None]*.6;out(mix(tone(b,(.68,.61,.49),.7,1.3)*(.9+.18*n2[...,None]),tone(dp,(.52,.45,.35),.6,.9),t),mix(.5+.3*(n3-.5),dph,t[...,0]))
c,ch=get('clay_roof_tiles_02');out(tone(c,(.265,.165,.125),.5,1.2)*(.75+.5*n1[...,None]),ch)
bk,bkh=get('bark_brown_02');out(tone(bk,(.215,.18,.14),.6,1.2),bkh)
E_,I=cells(6);gp=ss(0,.1,E_+(n3-.5)*.1);out(tone(r,(.155,.14,.13),.3,1.2)*(gp[...,None]*.85+.15),gp*(.6+.3*(rh-.5)))
out(*stone(4,8,6,((.29,.295,.28),(.43,.425,.39)),1))
h=np.clip(.5+.5*(n2-.5)+.3*(n3-.5),0,1);out(np.array([.5,.34,.12])+np.array([.36,.28,.16])*h[...,None],h)
y,x=np.mgrid[0:S,0:S]/S;e=np.minimum(x,1-x);br=(e<.12)&(e>.05);k=np.sin(y*np.pi*24)*np.sin(x*np.pi*24);dn=tone(get('denim_fabric')[0],(1,1,1),0,1.0);c=np.where(br[...,None],[.5,.37,.16],np.where((k>.55)[...,None],[.31,.07,.06],[.24,.035,.04]));out(c*(.55+.45*n1[...,None]+.25*(dn-1)),.4+.3*get('denim_fabric')[1])
C=np.zeros((4*S,4*S,3),'u1');H=np.zeros((4*S,4*S),'u1')
for i,(c,h) in enumerate(R):y,x=i//4*S,i%4*S;C[y:y+S,x:x+S]=c*255;H[y:y+S,x:x+S]=h*255;print(i,np.round(c.mean((0,1)),3),round(h.mean(),2))
C=Image.fromarray(C);C.save('assets/mat_c.webp',quality=88,method=2);Image.fromarray(H).save('assets/mat_h.webp',quality=84,method=2);C.resize((1500,1500)).save('shots/mats.jpg')
