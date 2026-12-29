"""把真人动作捕捉（CMU Graphics Lab Motion Capture Database）打包成 tex/moves.json，给 motion.js 用：走路、站着等、坐下起身、弯腰拿东西。

用法：blender -b --factory-startup --python bake/pack-moves.py -- <下载目录>
下载目录里放 5 个 fbx：137_27、137_28、137_29、143_13、143_18。
来源：https://huggingface.co/datasets/gbionics/cmu-fbx（CMU 数据的 FBX 版），原始数据 http://mocap.cs.cmu.edu 。可以用在商业产品里，不能单独转卖数据。

录像里的人和她身材不一样，所以不存骨头的角度，只存“比自然站着时变了多少”，再按腿长换算到她身上。
这里会把 moves.json 整个重写，跑完要再跑一次 pack-kneel.py 和 pack-walk.py，不然跪下、站起来和夜里的两种走法会丢。
加新动作：在最后的 clips 里加一段。一直循环的照 walk / idle 写，有头有尾的用 prog(名字, [(文件, 第几帧开始, 第几帧结束)])。
"""
import bpy, glob, json, os, sys
import numpy as np

# ---- 从 fbx 里读出每一帧的关节位置和朝向 ----
DATA={}
for f in sorted(glob.glob(sys.argv[sys.argv.index('--')+1]+'/*.fbx')):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; sc=bpy.context.scene; n0,n1=map(int,bpy.data.actions[0].frame_range); M=arm.matrix_world
    names=[b.name for b in arm.data.bones if not any(k in b.name for k in('Thumb','Index','Mid','Ring','Pinky','Eye'))]; m3=lambda m:[list(r) for r in m.to_3x3()]
    rest={n:[None,None,m3(M@arm.data.bones[n].matrix_local)] for n in names}; fr=[]
    for i in range(n0,n1+1): sc.frame_set(i); fr.append({n:[[round(v,3) for v in M@arm.pose.bones[n].head],None,[[round(v,5) for v in r] for r in m3(M@arm.pose.bones[n].matrix)]] for n in names})
    DATA[os.path.basename(f)[:-4]]=dict(rest=rest,fr=fr)

# ---- 四元数、平滑 ----
np.set_printoptions(precision=2,suppress=True,linewidth=200)
def m2q(M):
    # 稳妥的矩阵转四元数（xyzw）
    M=np.asarray(M); o=[]
    for m in M:
        K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]])/3
        w,v=np.linalg.eigh(K); q=v[:,3]; o.append(q if q[3]>=0 else -q)
    return np.array(o)
def cont(Q):
    Q=Q.copy()
    for i in range(1,len(Q)):
        if Q[i]@Q[i-1]<0: Q[i]*=-1
    return Q
def mul(a,b):
    ax,ay,az,aw=np.moveaxis(np.asarray(a),-1,0); bx,by,bz,bw=np.moveaxis(np.asarray(b),-1,0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
conj=lambda q:np.asarray(q)*np.array([-1,-1,-1,1])
def rot(q,v): 
    v=np.asarray(v,float); q=np.asarray(q); V=np.concatenate([np.broadcast_to(v,q.shape[:-1]+(3,)),np.zeros(q.shape[:-1]+(1,))],-1); return mul(mul(q,V),conj(q))[...,:3]
def ay(a): a=np.asarray(a); z=np.zeros_like(a); return np.stack([z,np.sin(a/2),z,np.cos(a/2)],-1)
norm=lambda q:q/np.linalg.norm(q,axis=-1,keepdims=True)
def yzx(q): # Ry*Rz*Rx -> yaw,roll,pitch（弧度）
    x,y,z,w=np.moveaxis(q,-1,0); m00=1-2*(y*y+z*z); m10=2*(x*y+z*w); m20=2*(x*z-y*w); m11=1-2*(x*x+z*z); m12=2*(y*z-x*w)
    return np.stack([np.arctan2(-m20,m00),np.arcsin(np.clip(m10,-1,1)),np.arctan2(-m12,m11)],-1)
def smooth(a,s): # 高斯，s 帧；两头按端点镜像
    if s<=0: return a
    r=int(s*4)+1; k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum(); p=np.concatenate([2*a[0]-a[r:0:-1],a,2*a[-1]-a[-2:-r-2:-1]]); return np.stack([np.convolve(p[:,i],k,'valid') for i in range(a.shape[1])],1)
Mx=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
def prep(n,s=1.1):
    d=DATA[n]; fr=d['fr'][1:]; o={}
    for k in fr[0]:
        P=np.array([f[k][0] for f in fr])@Mx.T; r0=np.array(d['rest'][k][2]); Q=cont(m2q([Mx@np.array(f[k][2])@r0.T@Mx.T for f in fr]))
        o[k]=dict(p=smooth(P,s),q=norm(smooth(Q,s)))
    return d,o

# ---- 换成以她自己为准的坐标：身体的位置和朝向减掉，只剩姿势 ----
S=72.9/(36.827+45.406) # 她的腿长 / 录像里人的腿长
UP=np.array([0,1,0.])
KEYS=['hip','chest','head','lFoot','rFoot']
def frame(o,sig=11):
    H=o['hip']['p']; r=smooth(H[:,[0,2]],sig); yw=np.unwrap(yzx(o['hip']['q'])[:,0]); yw=smooth(yw[:,None],sig)[:,0]; return r,yw
def chan(o,r,yw,neu=None):
    n=len(yw); iq=ay(-yw); out={}; R3=np.stack([r[:,0],np.zeros(n),r[:,1]],1); L=lambda P:rot(iq,P-R3)
    out['hip']=L(o['hip']['p']); out['fl']=L(o['lFoot']['p']); out['fr']=L(o['rFoot']['p'])
    for k,b in(('qh','hip'),('qc','chest'),('qn','head'),('ql','lFoot'),('qr','rFoot')): out[k]=cont(mul(iq,o[b]['q']))
    d=lambda a,b:(lambda v:v/np.linalg.norm(v,axis=1)[:,None])(rot(iq,o[b]['p']-o[a]['p']))
    out['ul'],out['gl'],out['ur'],out['gr']=d('lShldr','lForeArm'),d('lForeArm','lHand'),d('rShldr','rForeArm'),d('rForeArm','rHand')
    if neu:
        for k in('hip','fl','fr'): out[k]=(out[k]-neu[k])
        for k in('qh','qc','qn','ql','qr'): 
            q=mul(out[k],conj(neu[k])); out[k]=np.where(q[:,3:]<0,-q,q)
    return out
def mean(c,a,b):
    o={}
    for k,v in c.items(): m=v[a:b].mean(0); o[k]=m/np.linalg.norm(m) if k[0] in'qug' else m
    return o
MP=np.array([-1,1,1]); MQ=np.array([1,-1,-1,1])
def mirror(c):
    o={}; sw={'fl':'fr','fr':'fl','ql':'qr','qr':'ql','ul':'ur','ur':'ul','gl':'gr','gr':'gl'}
    for k,v in c.items(): o[sw.get(k,k)]=v*(MQ if k[0]=='q' else MP)
    return o
def resamp(v,t): i=np.clip(np.floor(t).astype(int),0,len(v)-2); f=(t-i)[:,None]; return v[i]*(1-f)+v[i+1]*f

RD=lambda a,n:[round(float(v),n)+0. for v in np.asarray(a).ravel()]
def circ(v,s):
    n=len(v); k=np.exp(-.5*(np.arange(-n//2,n//2)/s)**2); k/=k.sum(); return np.stack([np.real(np.fft.ifft(np.fft.fft(v[:,i])*np.fft.fft(np.roll(k,-n//2)))) for i in range(v.shape[1])],1)
U=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
MAP={'hip':'hip.position','qh':'hip.quaternion','qc':'che.quaternion','qn':'nod.quaternion','fr':'f0.position','qr':'f0.quaternion','fl':'f1.position','ql':'f1.quaternion','ur':'u0.position','gr':'g0.position','ul':'u1.position','gl':'g1.position'}
def tracks(W):
    o={}
    for k,n in MAP.items():
        v=W[k]; v=U(cont(v)) if k[0]=='q' else v; o[n]=RD(v,4 if k[0]in'qug' else 2)
    return o
def _e2q(y,z,x): h=lambda a,i:np.array([np.sin(a/2)*(i==j) for j in range(3)]+[np.cos(a/2)]); return mul(mul(h(y,1),h(z,2)),h(x,0))
# ---- 自然站着：拿来当零点 ----
d,o=prep('137_29'); sl=slice(5,27); n=len(o['hip']['p']); r0=o['hip']['p'][sl][:,[0,2]].mean(0); y0=yzx(o['hip']['q'][sl])[:,0].mean()
def cmean(c):
    m={}
    for k,v in c.items(): q=v[sl].mean(0); m[k]=q/np.linalg.norm(q) if k[0]in'qug' else q
    return m
st=cmean(chan(o,np.tile(r0,(n,1)),np.full(n,y0)))
arm=lambda c:{k:(U(U(c[k])+.95*U(c[k.replace('g','u')])) if k[0]=='g' else c[k]) for k in c} # 这批录像里人站着手肘也弯 40 度，是骨架套得不准；收回一半
# ---- 走路：5 步一平均，再和镜像平均（原来是边走边拐弯的） ----
N=32; r,yw=frame(o); c=chan(o,r,yw,st); z=c['fl'][:,2]; pk=[i for i in range(55,235) if z[i]==z[max(0,i-8):i+9].max()]; acc=[]; vs=[]
for a,b in zip(pk,pk[1:]):
    s={k:resamp(v,np.linspace(a,b,N+1)[:-1]) for k,v in c.items()}; vs.append(np.linalg.norm(np.diff(r[a:b+1],axis=0),axis=1).sum())
    for f in('fl','fr'): s[f][:,1]-=np.sort(s[f][:,1])[:8].mean()
    acc.append(s); acc.append({k:np.roll(v,N//2,0) for k,v in mirror(s).items()})
W={k:circ(np.mean([x[k] for x in acc],0),.7) for k in acc[0]}
for k in W: W[k]=U(W[k]) if k[0]in'qug' else W[k]*S
zm=(W['fl'][:,2].mean()+W['fr'][:,2].mean())/2; T=np.mean(np.diff(pk))/30; stride=np.mean(vs)*S
W['hip'][:,1]-=W['hip'][:,1].max()
nm=W['qn'].mean(0); nm/=np.linalg.norm(nm); W['qn']=mul(W['qn'],conj(nm)) # 头只留走路时的点动，朝哪看由游戏定
W=arm(W)
# 前脚掌踩住地面的那一段
ball=W['fl']+rot(W['ql'],np.array([0,-8,11.])); t=np.arange(N)/N; vb=np.gradient(np.concatenate([ball[-2:],ball,ball[:2]]),axis=0)[2:-2]*N; vb[:,2]+=stride; sp=np.linalg.norm(vb,axis=1)/stride; on=[i for i in range(N) if sp[i]<.25]
a,b=.1,.56; bz=np.gradient(np.concatenate([ball[-2:],ball,ball[:2]]),axis=0)[2:-2,2]*N; stride=-bz[6:15].mean()
clips=[dict(name='walk',dur=round(T,4),loop=1,stride=round(stride,1),down=[[round((a+.5)%1,3),round((b+.5)%1,3)],[round(a,3),round(b,3)]],tracks=tracks({k:np.concatenate([v,v[:1]]) for k,v in W.items()}))]
# ---- 站着等：脚没挪的那几秒，来回播，接得上 ----
d,o=prep('137_28',3); A,B=558,676; n=len(o['hip']['p']); m=slice(A,B); yb=yzx(o['hip']['q'][m])[:,0].mean(); rb=o['hip']['p'][m][:,[0,2]].mean(0); c=chan(o,np.tile(rb,(n,1)),np.full(n,yb)); I={}
for k in('hip','qh','qc','qn'):
    v=c[k][m][::4]; q=v.mean(0)
    if k[0]=='q': q/=np.linalg.norm(q); v=mul(v,conj(q)); v[v[:,3]<0]*=-1
    else: v=(v-q)*S
    if k[0]=='q': f={'qh':(.12,.8,.4),'qc':(.13,.8,.45),'qn':(.06,.4,.3)}[k]; ev=yzx(v)*f; v=np.stack([_e2q(*x) for x in ev])
    I[k]=np.concatenate([v,v[-2::-1]])
L=len(I['hip']); s0=arm({k:st[k][None] for k in('ul','gl','ur','gr')}); one=lambda k:np.repeat(s0[k],L,0)
sym=lambda a,b:U(one(a)+one(b)*np.array([-1,1,1])); 
for x in'ug': I[x+'l']=sym(x+'l',x+'r'); I[x+'r']=I[x+'l']*np.array([-1,1,1])
idq=np.tile([0,0,0,1.],(L,1)); I.update(fl=np.zeros((L,3)),fr=np.zeros((L,3)),ql=idq,qr=idq)
clips.append(dict(name='idle',dur=round((L-1)*4/30,4),loop=1,tracks=tracks(I)))
# ---- 坐下、起身、弯腰拿东西：只要“谁先动、谁后动”。横轴是这一下的进度 0..1 ----
def prog(name,parts,M=17):
    acc=[]
    for f,a,b in parts:
        d,o=prep(f); A=(o['lFoot']['p']+o['rFoot']['p'])/2; y=yzx(o['hip']['q'])[:,0]; iq=ay(-y); H=rot(iq,o['hip']['p']-A); p0=yzx(o['hip']['q'])[:,2]; p1=yzx(o['chest']['q'])[:,2]; hy=o['hip']['p'][:,1]; t=np.linspace(a,b,M)
        acc.append(np.stack([np.interp(t,np.arange(len(hy)),v) for v in(hy*S,H[:,2]*S,p0,p1)],1))
    v=np.mean(acc,0); v=v-v[0]; return dict(name=name,prog=1,v=[RD(x,3) for x in v.T])
clips+= [prog('sit',[('143_18',13,45),('143_18',99,130)]),prog('rise',[('143_18',71,92),('143_18',146,167)]),prog('pick',[('137_27',150,180),('143_13',21,34)]),prog('lift',[('137_27',181,207),('143_13',35,49)])]
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'tex','moves.json'); json.dump(clips,open(OUT,'w'),separators=(',',':')); print('OK',OUT,os.path.getsize(OUT))
