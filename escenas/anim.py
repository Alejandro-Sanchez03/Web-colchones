import sys,time,os; sys.path.insert(0,'escenas'); import scene as S; from scene import *
k=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3]); os.makedirs(f'salida/video/{k}',exist_ok=True)
reset(); room(rw=k=='lateral'); ease=lambda t:t*t*(3-2*t)
if k=='hero':
    e=bed(); furniture(); N=72; w,h,s=1152,648,14; c=cam((1.9,-1.9,1.45),(-.15,.9,.62),24)
else:
    N=24; w,h,s=720,540,12
    if k=='doble': es=dbed((0,0))
    else: e=bed(side=k=='lateral',made=False)
    furniture(); c=cam((-2.0,-1.9,1.5),(.1,.8,.6),23) if k=='lateral' else cam((1.75,-1.9,1.55),(-.05,.75,.6),24)
ORD=list(range(a,b,2))+([] if k=='hero' else list(range(a+1,b,2)))
for f in ORD:
    p=f'salida/video/{k}/{f:03d}.png'
    if os.path.exists(p): continue
    t=f/(N-1)
    if k=='hero':
        u=ease(t); P=Vector((1.95-.75*u,-1.95+.05*u,1.35+.3*u)); c.location=P; c.rotation_euler=(Vector((-.15,.85,.62))-P).to_track_quat('-Z','Y').to_euler(); setangle(e,40*ease(max(0,min(1,(t-.25)/.7))))
    elif k=='doble': dangle(es[0],42*ease(min(1,t*2))); dangle(es[1],42*ease(max(0,t*2-1)))
    else: setangle(e,42*ease(t))
    render(p,w,h,s)
