import sys,time; sys.path.insert(0,'escenas'); import scene as S; from scene import *
def lay(k):
    studio(); layers(k); cam((1.75,-1.75,1.0),(.08,0,.1),45)
def J(n):
    if n.startswith('capas-'): lay(n[6:]); return
    if n=='dormitorio': room(); bed(contents=False); furniture(); cam((1.9,-1.9,1.45),(-.15,.9,.62),26)
    if n=='noche': room(night=True,rw=True); bed(contents=False); furniture(); cam((-1.6,-1.95,1.3),(.15,.9,.65),27)
    if n=='almacenaje': room(); bed(angle=46,made=False); furniture(); cam((.9,-1.95,1.75),(0,.35,.25),30)
    if n=='lateral': room(rw=True); bed(angle=40,side=True,made=False); furniture(); cam((-2.0,-1.9,1.5),(.1,.8,.6),25)
    if n=='doble': room(); dbed((38,0)); furniture(); cam((1.75,-1.9,1.55),(-.05,.75,.55),25)
    if n=='frontal': room(); bed(angle=38,made=False); furniture(); cam((1.75,-1.75,1.5),(-.05,.75,.6),26)
    if n=='pequena': S.W=1.35; room(rw=True,RW=3.0,RL=4.2,wall='#ece5da',accent='#c9a48c'); bed(contents=False); furniture(plant=False,rug=False); cam((1.2,-1.95,1.6),(-.1,.9,.5),22)
    if n=='patas': room(accent='#c4b49d'); bed(contents=False,legs=True,wooden=False,hbox=.36); furniture(); cam((1.95,-1.6,.75),(-.1,.9,.5),28)
    if n=='somier': room(accent='#b7bfc1'); slats(); 
    if n=='somier':
        furniture(); b=mat('hb','#cdbfa8'); box('hb',(W+.05,.08,1.1),(0,2.03,.55),b,.03); cam((1.75,-1.75,1.4),(-.05,.85,.45),27)
    if n=='medidas':
        room(rw=True,RW=5.2); f=mat('duvetx','#f7f3ec',.95,.3,180,sheen=.4)
        for x,w,c in((-1.05,1.35,'#8f9a86'),(1.0,1.5,'#c98f6b')):
            box('cb',(w,1.9,.3),(x,.6,.15),wood('canape','#a57c50','#c9a175',False,0),.005); box('m',(w-.02,1.88,.24),(x,.6,.43),f,.05,None,6); box('th',(w+.015,.5,.03),(x,.05,.555),mat('t'+c,c,.98,.8,160,'weave',.5),.014)
            for s in(-1,1): pillow((x+s*w/4,1.3,.62),(.08,0,0),f,w/2-.06,.4)
        cam((0,-2.0,2.45),(0,.55,.2),21)
    if n=='escalera':
        w=mat('wall','#ece5da',.95,.15,60); box('f',(3.6,4,.05),(0,0,-.025),wood('floor','#8d6a48','#c39a6e',True,0),0); st=wood('step','#a57c50','#c9a175',False,0); wh=mat('ris','#f5f1ea',.8)
        for i in range(9): box('t',(1.0,.31,.035),(-.55,.2+i*.27,.18*(i+1)),st,.006); box('r',(1.0,.02,.18),(-.55,.07+i*.27,.18*i+.08),wh,0); box('fil',(1.0,.27,.18*i+.01),(-.55,.21+i*.27,.09*i),wh,0)
        box('wl',(.1,6,3.4),(-1.12,1,1.7),w,0); box('bk',(3.6,.1,3.6),(0,2.7,1.8),mat('accent','#a9b1a0',.95,.15,60),0); box('wr',(.1,6,3.4),(1.75,1,1.7),w,0); box('pw',(.08,2.6,.9),(0,1.35,.45),w,0)
        cb=mat('card','#c39a6b',.9,.3,80,col2='#b58a5b'); tp=mat('tape','#e7d3ae',.4)
        for i,(sx,sz,rx) in enumerate(((1.35,.95,.13),(1.0,.8,.17))): 
            o=box('bx',(sx,.09,sz),(.95,1.2-i*.2,sz/2),cb,.006); o.rotation_euler[0]=-rx; o2=box('tp',(.06,.094,sz+.002),(.95,1.2-i*.2,sz/2),tp,.004); o2.rotation_euler[0]=-rx
        box('b3',(.62,.42,.3),(.95,.35,.15),cb,.006); box('b3t',(.06,.424,.302),(.95,.35,.15),tp,.003)
        world=bpy.data.worlds.new('w'); C.scene.world=world; world.use_nodes=True; world.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1); world.node_tree.nodes['Background'].inputs[1].default_value=.55
        area((1.4,-1.6,2.6),(math.radians(35),math.radians(20),0),(1.6,1.6),110,(1,.94,.86)); cam((1.3,-2.6,1.55),(-.05,.9,.8),27)
    if n=='almohadas': room(); bed(contents=False); furniture(); cam((1.05,.15,1.05),(-.1,1.65,.72),36,dof=2.8)
    if n=='comparacion': 
        studio('#dfe3d8')
        for x,h,c in((-1.0,.2,'#a9bda8'),(0,.26,'#d9c3a0'),(1.0,.3,'#c98f6b')):
            box('m',(.86,.8,h),(x,.2,h/2),mat('cv','#f4f0e8',.95,.4,300,'weave',.3),.05,None,6); box('b',(.868,.808,h*.4),(x,.2,h*.42),mat('b'+c,c,.95,.6,300,'weave',.3),.045,None,6)
        cam((.35,-3.1,1.25),(0,.1,.1),42)
for n in sys.argv[1:]:
    t=time.time(); reset(); S.W=1.5
    try:
        J(n); render(f'salida/{n}.png',1280,853,int(__import__('os').environ.get('SM','32'))); print(n,round(time.time()-t),flush=True)
    except Exception as ex:
        import traceback; traceback.print_exc()
