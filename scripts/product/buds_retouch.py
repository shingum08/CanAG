import cv2,numpy as np
from scipy.interpolate import splprep,splev
A=[(400,95),(500,99),(620,115),(720,150),(797,205),(843,280),(860,380),(864,480),(857,560),(833,620),(800,662),(757,697),(733,728),(690,749),(600,758),(500,753),(400,743),(300,730),(256,700),(222,664),(178,627),(137,568),(118,500),(120,430),(137,330),(163,245),(203,170),(262,121),(330,99)]
B=[(540,102),(620,122),(690,167),(758,250),(817,330),(860,410),(873,490),(858,560),(826,618),(768,658),(690,690),(600,727),(500,758),(420,764),(352,742),(294,700),(253,650),(217,600),(180,535),(151,465),(120,390),(114,320),(124,250),(167,190),(232,147),(312,122),(420,109)]
CB=[(700,430),(780,470),(825,530),(846,600),(846,670),(830,735),(785,800),(715,848),(640,882),(540,904),(440,913),(355,896),(302,850),(252,790),(216,710),(186,630),(168,570),(180,545)]
def poly(p,sh,s,close=True):
    q=np.array(p,float)*s
    if close: q=np.vstack([q,q[:1]])
    t,_=splprep(q.T,s=len(q)*(2*s)**2*.3,per=close);x,y=splev(np.linspace(0,1,900),t);return np.stack([x,y],1)
def mask(pts,sh,blur=3):
    m=np.zeros(sh[:2],np.uint8);cv2.fillPoly(m,[(pts*16).astype(np.int32)],255,cv2.LINE_AA,4);return cv2.GaussianBlur(m,(0,0),blur)
def harm(im,m):  # 매끈한 곳 메우기: 둘레 색을 부드럽게 이어 붙임
    k=8;h,w=im.shape[:2];s=cv2.resize(im,(w//k,h//k),interpolation=cv2.INTER_AREA).astype(np.float32);q=cv2.resize(m,(w//k,h//k),interpolation=cv2.INTER_AREA)>8
    q=cv2.dilate(q.astype(np.uint8),np.ones((3,3)))>0;s[q]=s[~q].mean(0);g=np.array([[0,.25,0],[.25,0,.25],[0,.25,0]],np.float32)
    s0=cv2.inpaint(s.clip(0,255).astype(np.uint8),q.astype(np.uint8),6,cv2.INPAINT_NS).astype(np.float32);s[q]=s0[q]
    for _ in range(4000):
        t=cv2.filter2D(s,-1,g);s[q]=t[q]
    f=cv2.resize(s,(w,h),interpolation=cv2.INTER_CUBIC);a=(cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),7)/255.)[...,None];return (im*(1-a)+f*a+np.random.default_rng(1).normal(0,.6,im.shape)*a).clip(0,255).astype(np.uint8)
def grade(im,g=.74,sat=1.32):
    x=(im/255.)**g;l=x.mean(2,keepdims=True);x=l+(x-l)*sat;x=x*np.array([1.07,1.0,.98]);x=np.where(x>.5,.5+(x-.5)*1.12,x);x=x-.03*(1-x);return (x.clip(0,1)*255).astype(np.uint8)
for n,P,s in (('a',A,2.4),('b',B,2.4),('c',CB,2560/955)):
    im=cv2.imread(n+'_x4.png');sh=im.shape
    if n!='c':
        m=np.zeros(sh[:2],np.uint8);bx=[(382,205),(590,205),(600,300),(470,345),(376,345)] if n=='a' else [(350,200),(440,212),(570,228),(600,290),(555,330),(480,325),(380,262)]
        cv2.fillPoly(m,[(np.array(bx)*s).astype(np.int32)],255);im=harm(im,m);al=mask(poly(P,sh,s),sh)
        im=cv2.bilateralFilter(im,9,14,9)
    else:
        iso=cv2.resize(cv2.imread('c_m.png',0),(sh[1],sh[0]),interpolation=cv2.INTER_CUBIC);iso=cv2.GaussianBlur(iso,(0,0),4);iso=np.clip((iso.astype(float)-140)*4,0,255).astype(np.uint8)
        low=mask(poly(P,sh,s),sh);yy=(np.arange(sh[0])/s)[:,None];al=np.where(yy<545,iso,np.minimum(low,255)).astype(np.uint8);al=np.where((yy>=545),low,np.maximum(iso,0)).astype(np.uint8)
        # 먼지: 작고 밝은 점만
        g=im.max(2);th=cv2.morphologyEx(g,cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)));d=(th>26).astype(np.uint8)
        R=np.zeros(sh[:2],np.uint8);f=lambda q,v:cv2.fillPoly(R,[(np.array(q)*s).astype(np.int32)],v)
        f([(130,215),(330,185),(505,172),(530,150),(660,190),(690,270),(670,420),(500,470),(430,500),(330,540),(320,690),(200,640),(180,560),(125,420)],1)
        f([(322,335),(375,318),(425,340),(432,700),(325,700)],0);f([(510,300),(560,285),(620,320),(760,600),(690,560)],0)
        d=cv2.dilate(d*R,np.ones((13,13)));im=cv2.inpaint(im,d,9,cv2.INPAINT_TELEA)
        m=np.zeros(sh[:2],np.uint8);cv2.circle(m,(int(378*s),int(390*s)),int(17*s),255,-1);im=harm(im,m);im=cv2.bilateralFilter(im,7,10,7)
    if n=='c':  # 뚜껑 안쪽: 얼룩이 안 보이게 어둡고 고르게
        L=np.zeros(sh[:2],np.uint8);q=[(128,225),(330,182),(510,176),(640,168),(688,240),(690,300),(668,415),(740,560),(610,350),(570,288),(515,300),(530,350),(640,500),(560,470),(500,475),(435,520),(428,340),(375,316),(328,335),(330,540),(260,530),(190,545),(122,430),(115,330)]
        cv2.fillPoly(L,[(np.array(q)*s).astype(np.int32)],255);L=(cv2.GaussianBlur(L,(0,0),9)/255.)[...,None];sm=cv2.GaussianBlur(cv2.medianBlur(im,31),(0,0),16).astype(float);im=(im*(1-L)+(sm*.55+np.array([7,3,1]))*L).clip(0,255).astype(np.uint8)
    else:  # 빛 반사의 우둘투둘함만 고르게
        g=cv2.GaussianBlur(im,(0,0),13).astype(float);w=np.clip((g.max(2)-95)/45,0,1);ind=np.zeros(sh[:2],np.uint8);bx=[(395,100),(650,120),(650,175),(395,150)] if n=='a' else [(620,140),(680,150),(800,320),(790,360),(730,350),(620,200)]
        cv2.fillPoly(ind,[(np.array(bx)*s).astype(np.int32)],255);w=(w*(1-cv2.GaussianBlur(ind,(0,0),12)/255.))[...,None];im=(im*(1-w)+g*w).astype(np.uint8)
    im=grade(im);D=cv2.distanceTransform((al>128).astype(np.uint8),cv2.DIST_L2,5);e=np.clip(1-D/150,0,1)[...,None]**1.4;l=im.mean(2,keepdims=True);t=l*np.array([1.18,.86,.74])*.82;im=(im*(1-e)+t*e).clip(0,255).astype(np.uint8);o=np.dstack([im,al]);y,x=np.where(al>8);o=o[y.min():y.max()+1,x.min():x.max()+1];cv2.imwrite(f'{n}.cut.png',o);print(n,o.shape)
