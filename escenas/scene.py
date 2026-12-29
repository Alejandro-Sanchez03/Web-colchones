import bpy, math, random, sys
from mathutils import Vector
random.seed(4)
C=bpy.context
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=C.scene; s.render.threads_mode='FIXED'; s.render.threads=int(__import__('os').environ.get('TH','2')); s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=6; s.cycles.diffuse_bounces=4; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=0.35
    s.render.use_persistent_data=True
def hexc(h): 
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in v)+(1,)
def mat(name,col,rough=.8,bump=0,scale=200,kind='noise',sheen=0,col2=None,cscale=4):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=hexc(col); b.inputs['Roughness'].default_value=rough
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    tc=n.new('ShaderNodeTexCoord')
    if col2:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=cscale; t.inputs['Detail'].default_value=6; l.new(tc.outputs['Object'],t.inputs['Vector'])
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=hexc(col); mx.inputs[7].default_value=hexc(col2); l.new(t.outputs['Fac'],mx.inputs[0]); l.new(mx.outputs[2],b.inputs['Base Color'])
    if bump:
        if kind=='weave':
            t=n.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value=scale; t.inputs['Distortion'].default_value=1.5; t2=n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=scale*2; l.new(tc.outputs['Object'],t2.inputs['Vector']); out=t2.outputs['Fac']; 
        else:
            t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=4; out=t.outputs['Fac']
        l.new(tc.outputs['Object'],t.inputs['Vector']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004; l.new(out,bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def wood(name,c1,c2,planks=False,axis=1):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=.45
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); sc=[14,14,14]; sc[axis]=1.1; mp.inputs['Scale'].default_value=sc; l.new(tc.outputs['Object'],mp.inputs['Vector'])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.6; t.inputs['Detail'].default_value=9; t.inputs['Distortion'].default_value=1.2; l.new(mp.outputs['Vector'],t.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=hexc(c1); r.color_ramp.elements[1].color=hexc(c2); l.new(t.outputs['Fac'],r.inputs['Fac'])
    o=r.outputs['Color']
    if planks:
        br=n.new('ShaderNodeTexBrick'); br.offset=.37; br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=1.6; br.inputs['Row Height'].default_value=.16; br.inputs['Mortar Size'].default_value=.0016
        br.inputs['Color1'].default_value=(1,1,1,1); br.inputs['Color2'].default_value=(.74,.72,.7,1); br.inputs['Mortar'].default_value=(.18,.14,.1,1); l.new(tc.outputs['Object'],br.inputs['Vector'])
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; l.new(o,mx.inputs[6]); l.new(br.outputs['Color'],mx.inputs[7]); o=mx.outputs[2]
    l.new(o,b.inputs['Base Color'])
    return m
def box(name,size,loc,m,bev=.01,parent=None,seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=C.object; o.name=name; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent: par(o,parent)
    return o
def par(o,p):
    C.view_layer.update(); mw=o.matrix_world.copy(); o.parent=p; o.matrix_parent_inverse=p.matrix_world.inverted(); o.matrix_world=mw
def freeze(o):
    dg=C.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
def pillow(loc,rot,m,w=.72,d=.44,parent=None,press=2.4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0)); o=C.object; o.scale=(w,d,.03); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=26); bpy.ops.object.mode_set(mode='OBJECT')
    c=o.modifiers.new('c','CLOTH'); cs=c.settings; cs.use_pressure=True; cs.uniform_pressure_force=press; cs.mass=.15; cs.tension_stiffness=20; cs.compression_stiffness=8; cs.bending_stiffness=.25; cs.effector_weights.gravity=0; cs.shrink_min=-.04
    c.point_cache.frame_start=1; c.point_cache.frame_end=30
    for f in range(1,28): C.scene.frame_set(f)
    freeze(o); C.scene.frame_set(1)
    s=o.modifiers.new('s','SUBSURF'); s.levels=1; s.render_levels=1; bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m)
    o.location=loc; o.rotation_euler=rot
    if parent: par(o,parent)
    return o
def drape(w,l,loc,colliders,m,cuts=90,th=.03,frames=45,sub=1,fold=0):
    for c in colliders:
        if not any(x.type=='COLLISION' for x in c.modifiers): c.modifiers.new('col','COLLISION'); c.collision.thickness_outer=.012; c.collision.cloth_friction=25
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=int(cuts*w/2),y_subdivisions=int(cuts*l/2),size=1,location=loc); o=C.object; o.scale=(w,l,1); bpy.ops.object.transform_apply(location=False,scale=True)
    for v in o.data.vertices: v.co.z+=.012*math.sin(v.co.x*7+v.co.y*3)+random.uniform(-.004,.004)
    c=o.modifiers.new('c','CLOTH'); cs=c.settings; cs.quality=6; cs.mass=.35; cs.tension_stiffness=12; cs.compression_stiffness=12; cs.shear_stiffness=5; cs.bending_stiffness=.9; cs.air_damping=1.5
    c.collision_settings.distance_min=.012; c.collision_settings.use_self_collision=False; c.point_cache.frame_start=1; c.point_cache.frame_end=frames+2
    for f in range(1,frames): C.scene.frame_set(f)
    freeze(o); C.scene.frame_set(1)
    so=o.modifiers.new('so','SOLIDIFY'); so.thickness=th; so.offset=1; s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; bpy.ops.object.shade_smooth()
    o.data.materials.clear(); o.data.materials.append(m); return o
def folded(loc,size,m,n=3,parent=None):
    h=size[2]/n
    for i in range(n):
        o=box('fold',(size[0]*random.uniform(.96,1),size[1]*random.uniform(.96,1),h*.98),(loc[0]+random.uniform(-.008,.008),loc[1],loc[2]+h*(i+.5)),m,bev=h*.42,seg=5)
def suitcase(loc,size,m,rot=0):
    o=box('case',size,loc,m,bev=.035,seg=5); o.rotation_euler[2]=rot
    for i in range(-3,4): 
        r=box('rib',(size[0]*.9,.008,.006),(loc[0],loc[1]+i*size[1]/8.5,loc[2]+size[2]/2),m,bev=.003); 
def area(loc,rot,size,e,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.shape='RECTANGLE'; d.size=size[0]; d.size_y=size[1]; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=rot; C.collection.objects.link(o); o.visible_camera=False; return o
def cam(loc,look,lens=32,dof=None):
    d=bpy.data.cameras.new('c'); d.lens=lens; o=bpy.data.objects.new('c',d); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); C.collection.objects.link(o); C.scene.camera=o
    if dof: d.dof.use_dof=True; d.dof.focus_distance=(Vector(look)-Vector(loc)).length; d.dof.aperture_fstop=dof
    return o
def render(path,w=1440,h=960,s=96):
    r=C.scene.render; r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; C.scene.cycles.samples=s; r.image_settings.file_format='PNG'; r.filepath=path; bpy.ops.render.render(write_still=True)

W,LN=1.5,1.9
def room(night=False,rw=False,RW=4.6,RL=4.2,H=2.6,wall='#e9e0d3',accent='#a9b1a0'):
    wm=mat('wall',wall,.95,.15,60); am=mat('accent',accent,.95,.15,60)
    f=box('floor',(RW,RL,.05),(0,0,-.025),wood('floor','#8d6a48','#c39a6e',True,0),0)
    box('back',(RW,.1,H),(0,RL/2+.05,H/2),am,0)
    # window wall on the left with opening
    x=-RW/2-.05; wy0,wy1,wz0,wz1=-1.1,.7,.55,2.25
    box('w1',(.1,RL/2+wy0,H),(x,(-RL/2+wy0)/2,H/2),wm,0); box('w2',(.1,RL/2-wy1,H),(x,(RL/2+wy1)/2,H/2),wm,0)
    box('w3',(.1,wy1-wy0,wz0),(x,(wy0+wy1)/2,wz0/2),wm,0); box('w4',(.1,wy1-wy0,H-wz1),(x,(wy0+wy1)/2,(H+wz1)/2),wm,0)
    fr=mat('frame','#f6f3ec',.4)
    for y in (wy0,(wy0+wy1)/2,wy1): box('fr',(.05,.05,wz1-wz0),(x,y,(wz0+wz1)/2),fr,.005)
    for z in (wz0,wz1): box('fr',(.05,wy1-wy0,.05),(x,(wy0+wy1)/2,z),fr,.005)
    r=box('right',(.1,RL,H),(RW/2+.05,0,H/2),wm,0); c=box('ceil',(RW,RL,.05),(0,0,H+.025),mat('ceil','#f7f3ec',.95),0)
    fw=box('front',(RW,.1,H),(0,-RL/2-.05,H/2),wm,0); fw.visible_camera=False; r.visible_camera=rw
    box('sk',(RW,.015,.09),(0,RL/2-.008,.045),fr,.004)
    # curtains
    cm=mat('curt','#f1e9dc',.9,.3,400,sheen=.3); 
    for y0,y1 in ((wy0-.35,wy0+.1),(wy1-.1,wy1+.35)):
        n=60; vs=[];fs=[]
        for i in range(n+1):
            t=i/n; y=y0+(y1-y0)*t; dx=.035*math.sin(t*math.pi*9)
            vs+= [(-RW/2+.09+dx,y,.03),(-RW/2+.09+dx*.8,y,2.42)]
        fs=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]
        me=bpy.data.meshes.new('cu'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('cu',me); C.collection.objects.link(o); me.materials.append(cm)
        for p in me.polygons: p.use_smooth=True
    bpy.ops.mesh.primitive_cylinder_add(radius=.012,depth=2.8,location=(-RW/2+.09,-.2,2.44),rotation=(math.pi/2,0,0)); C.object.data.materials.append(mat('metal','#6d5b45',.35))
    w=bpy.data.worlds.new('w'); C.scene.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
    if night:
        bg.inputs[0].default_value=(.02,.035,.08,1); bg.inputs[1].default_value=1
        area((-RW/2-.2,-.2,1.4),(0,-math.pi/2,0),(1.7,1.8),18,(.45,.6,1)); area((.4,-1.2,2.5),(0,0,0),(1.5,1.5),7,(1,.75,.5))
    else:
        bg.inputs[0].default_value=(.75,.86,1,1); bg.inputs[1].default_value=1.6
        s=bpy.data.lights.new('sun','SUN'); s.energy=5.5; s.angle=.02; s.color=(1,.87,.7); o=bpy.data.objects.new('sun',s); o.rotation_euler=(math.radians(-18),math.radians(-58),0); C.collection.objects.link(o)
        area((-RW/2-.15,-.2,1.4),(0,-math.pi/2,0),(1.7,1.8),90,(.92,.96,1)); area((.6,-1.6,2.5),(math.radians(15),0,0),(2.5,1.5),28,(1,.95,.88))
def bed(y_head=1.98,angle=0,side=False,made=True,hbox=.36,contents=True,fabric='#d9cfbf',wooden=True,headboard=True,mh=.25,legs=False):
    """bed centred on x=0, head at +y"""
    yc=y_head-.12-LN/2; bm=wood('canape','#a57c50','#c9a175',False,0) if wooden else mat('canfab',fabric,.95,.5,350,'weave',.3)
    z0=.12 if legs else 0; t=.03; hh=hbox-.05-z0
    bs=wood('canape2','#a57c50','#c9a175',False,1) if wooden else bm
    for x in (-W/2+t/2,W/2-t/2): box('side',(t,LN,hh),(x,yc,z0+hh/2),bs,.004)
    for y in (yc-LN/2+t/2,yc+LN/2-t/2): box('end',(W,t,hh),(0,y,z0+hh/2),bm,.004)
    box('bot',(W-.04,LN-.04,.02),(0,yc,z0+.02),mat('bot','#cdbfa9',.8),0)
    if legs:
        for sx in(-1,1):
            for sy in(-1,1): box('leg',(.06,.06,.12),(sx*(W/2-.08),yc+sy*(LN/2-.08),.06),mat('leg','#5b4128',.5),.005)
    if side: hinge=(W/2,yc,hbox-.05)
    else: hinge=(0,yc+LN/2,hbox-.05)
    e=bpy.data.objects.new('hinge',None); e.location=hinge; C.collection.objects.link(e); C.view_layer.update()
    lid=box('lid',(W+.005,LN+.005,.05),(0,yc,hbox-.025),mat('lid','#c9bfae',.95,.6,300,'weave',.2),.015,e)
    mz=hbox+mh/2; ma=box('mattress',(W-.02,LN-.02,mh),(0,yc,mz),mat('matt','#f5f1ea',.95,.35,250,'weave',.3),.05,None,6)
    band=box('band',(W-.012,LN-.012,mh*.42),(0,yc,hbox+mh*.38),mat('band','#b9b3a6',.95,.6,300,'weave',.3),.045,None,6)
    par(ma,e); par(band,e)
    top=hbox+mh
    if made:
        sh=mat('duvet','#f7f3ec',.95,.25,180,sheen=.4); pm=mat('pil','#fbf8f3',.95,.25,180,sheen=.4); pc=mat('pilc','#8f9a86',.95,.5,300,'weave',.4); pt=mat('pilt','#c98f6b',.95,.5,300,'weave',.4)
        du=drape(W+.62,1.62,(0,yc-LN/2+.72,top+.09),[ma,box('floorcol',(4,4,.02),(0,yc,-.02),sh,0)],sh,cuts=80)
        th=drape(W+.5,.62,(0,yc-LN/2+.44,top+.2),[du],mat('throw','#b9805c',.98,.9,160,'weave',.5),cuts=80,th=.014)
        for x in(-.37,.37): pillow((x,y_head-.33,top+.16),(math.radians(38),0,0),pm,parent=e); 
        for x in(-.35,.35): pillow((x,y_head-.50,top+.17),(math.radians(48),0,random.uniform(-.06,.06)),pc,.6,.42,parent=e)
        pillow((.02,y_head-.66,top+.15),(math.radians(52),0,.04),pt,.46,.32,parent=e)
        for o in (du,th): par(o,e)
    e['side']=side; e['yc']=yc; e['z0']=z0
    pm2=mat('piston','#3a3a3a',.35); ps=[]
    for sgn in(-1,1):
        for r,k in((.012,1),(.019,.5)):
            bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=1,location=(0,0,0)); o=C.object; o.data.materials.append(pm2); ps.append((o,sgn,k))
    PIST[e.name]=(ps,W,LN); setangle(e,angle)
    if contents:
        b=z0+.03; y=yc-LN/2; top_=hh-.04
        folded((-.45,y+.32,b),(.5,.42,min(.22,top_)),mat('k1','#d8c3a5',.98,.8,200,'weave',.4),4)
        folded((.1,y+.32,b),(.44,.42,min(.18,top_)),mat('k2','#8f9a86',.98,.8,200,'weave',.4),3)
        suitcase((.5,y+.42,b+.11),(.36,.56,.2),mat('case','#33454f',.4))
        folded((-.42,y+.85,b),(.55,.45,min(.2,top_)),mat('k3','#efe7da',.98,.8,200,'weave',.4),2)
        suitcase((.22,y+1.02,b+.11),(.7,.45,.2),mat('case2','#b9805c',.45))
        folded((-.42,y+1.38,b),(.5,.42,min(.2,top_)),mat('k4','#c98f6b',.98,.8,200,'weave',.4),4)
    if headboard: 
        hb=mat('hb','#cdbfa8',.95,.6,350,'weave',.4)
        for i in range(5): box('hb',(W/5+.012,.1,.72),(-W/2+W/10+i*(W/5+.012)-.024,y_head+.055,.92),hb,.035,None,5)
        box('hbb',(W+.05,.05,.65),(0,y_head+.07,.33),hb,.01)
    return e
PIST={}
def setangle(e,angle):
    ps,W,LN=PIST[e.name]; side=e['side']; yc=e['yc']; z0=e['z0']; a=math.radians(angle); e.rotation_euler=(0,a,0) if side else (-a,0,0); C.view_layer.update()
    for o,s,k in ps:
        o.hide_render=angle<3
        if side: p0=Vector((W/2-.25,yc+s*(LN/2-.06),z0+.12)); q=e.matrix_world@Vector((-.62,s*(LN/2-.06),0))
        else: p0=Vector((s*(W/2-.06),yc+LN/2-.35,z0+.12)); q=e.matrix_world@Vector((s*(W/2-.06),-.72,0))
        d=q-p0; L=d.length*k; o.scale=(1,1,L); o.location=p0+d.normalized()*L/2 if k<1 else (p0+q)/2; o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def dbed(angles=(38,0),y_head=1.98,hbox=.36,mh=.25):
    """double lid"""
    e=bed(y_head,0,False,False,hbox,True); yc=e['yc']
    for o in list(e.children): bpy.data.objects.remove(o)
    ps,_,_=PIST[e.name]
    for o,_,_ in ps: bpy.data.objects.remove(o)
    es=[]
    for i,s in enumerate((-1,1)):
        h=bpy.data.objects.new('h',None); h.location=(s*W/4,yc+LN/2,hbox-.05); C.collection.objects.link(h); C.view_layer.update()
        w=W/2-.006; box('lid',(w,LN,.05),(s*W/4,yc,hbox-.025),mat('lid','#c9bfae'),.012,h); box('m',(w-.01,LN-.02,mh),(s*W/4,yc,hbox+mh/2),mat('matt','#f5f1ea'),.045,h,6); box('bd',(w-.004,LN-.012,mh*.42),(s*W/4,yc,hbox+mh*.38),mat('band','#b9b3a6'),.04,h,6)
        pp=[]
        for k,r in((1,.012),(.5,.019)):
            bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=1); o=C.object; o.data.materials.append(mat('piston','#3a3a3a')); pp.append((o,s,k))
        es.append((h,pp,s,yc))
    box('mid',(.02,LN-.06,hbox-.07),(0,yc,(hbox-.07)/2),wood('canape2','#a57c50','#c9a175',False,1),.003)
    for t,a in zip(es,angles): dangle(t,a,hbox)
    return es
def dangle(t,angle,hbox=.36):
    h,pp,s,yc=t; h.rotation_euler=(-math.radians(angle),0,0); C.view_layer.update()
    for o,_,k in pp:
        o.hide_render=angle<3
        p0=Vector((s*(W/2-.06),yc+LN/2-.35,.12)); q=h.matrix_world@Vector((s*(W/4-.06),-.72,0)); d=q-p0; L=d.length*k; o.scale=(1,1,L); o.location=p0+d.normalized()*L/2; o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def slats(y_head=1.98,x=0,top=.36):
    yc=y_head-.12-LN/2; m=mat('steel','#3b3b3d',.4); sw=wood('slat','#c6a274','#e0c39a',False,0)
    for s in(-1,1): box('r',(.04,LN,.05),(x+s*(W/2-.02),yc,top-.045),m,.004)
    for s in(-1,1): box('r',(W,.04,.05),(x,yc+s*(LN/2-.02),top-.045),m,.004)
    box('r',(.04,LN,.04),(x,yc,top-.05),m,.004)
    n=13
    for i in range(n): box('s',(W-.06,.075,.014),(x,yc-LN/2+.09+i*(LN-.18)/(n-1),top-.012),sw,.004)
    for a in(-1,1):
        for b in(-1,1): box('l',(.045,.045,top-.07),(x+a*(W/2-.05),yc+b*(LN/2-.08),(top-.07)/2),m,.004)
def layers(kind):
    """cutaway: list of layers bottom to top"""
    foam=lambda n,c:mat(n,c,.95,.8,900); 
    L={'visco':[('base','#e9dfc9',.13),('hr','#d5c3a1',.05),('vis','#a9bda8',.06)],'ensacado':[('base','#e9dfc9',.02),('SP','',.14),('hr','#e2cfae',.04)],'hibrido':[('base','#e9dfc9',.02),('SP','',.12),('hr','#e2cfae',.035),('vis','#a9bda8',.055)],'continuo':[('base','#e9dfc9',.02),('CO','',.13),('hr','#e2cfae',.05)],'espuma':[('base','#e9dfc9',.13),('hr','#ddcaa6',.07)]}[kind]
    X=1.5;Y=1.0;z=0;cut=0
    box('cov',(X,Y,.025),(0,0,.0125),mat('cv','#f4f0e8',.95,.4,300,'weave',.3),.012); z=.026
    N=len(L)
    for i,(n,c,h) in enumerate(L):
        x1=X/2-.02-(i*.2); w=x1+X/2-.02
        if n=='SP':
            r=.032; m=mat('pock','#f6f3ee',.95,.3,500)
            for a in range(int(w/(2*r))):
                for b in range(int((Y-.04)/(2*r))):
                    bpy.ops.mesh.primitive_cylinder_add(radius=r*.97,depth=h-.004,vertices=20,location=(x1-r-a*2*r,-Y/2+.02+r+b*2*r+.01,z+h/2)) if (a<8 or b<2) else None
                    if a<8 or b<2:
                        o=C.object; bv=o.modifiers.new('b','BEVEL'); bv.width=.009; bv.segments=2; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
        elif n=='CO':
            m=mat('wire','#9a9da0',.3); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
            for b in range(12):
                cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0022; sp=cu.splines.new('POLY'); pts=[]
                y=-Y/2+.06+b*.078
                for a in range(17):
                    x0=x1-.04-a*.078
                    for k in range(48): t=k/48; an=t*5*2*math.pi; pts.append((x0+.03*math.cos(an),y+.03*math.sin(an),z+.006+(h-.012)*(t if a%2==0 else 1-t)))
                sp.points.add(len(pts)-1)
                for p,q in zip(sp.points,pts): p.co=(*q,1)
                o=bpy.data.objects.new('c',cu); C.collection.objects.link(o); cu.materials.append(m)
        else: box(n,(w,Y-.02,h),(-X/2+.02+w/2,0,z+h/2),foam(n+kind,c),.01)
        z+=h+.001
    x1=X/2-.02-N*.2; w=x1+X/2
    box('top',(w,Y,.03),(-X/2+w/2,0,z+.015),mat('cv','#f4f0e8'),.013)
    for i in range(1,5): box('q',(.004,Y*.98,.002),(-X/2+i*w/5,0,z+.03),mat('q','#d8d0c2'),0)
def studio(col='#e6ddcf'):
    m=mat('st',col,.95); n=24; vs=[];fs=[]
    prof=[(-4,0),(1.2,0)]+[(1.2+.8*math.sin(t*math.pi/2/8),.8-.8*math.cos(t*math.pi/2/8)) for t in range(1,9)]+[(2,4)]
    for y,z in prof: vs+=[(-6,y,z),(6,y,z)]
    fs=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]; me=bpy.data.meshes.new('s'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('s',me); C.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    w=bpy.data.worlds.new('w'); C.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.96,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    area((-1.8,-1.2,2.2),(math.radians(25),math.radians(-38),0),(1.6,1.6),75,(1,.95,.87)); area((2,-1.5,1.6),(math.radians(40),math.radians(45),0),(1.2,1.2),22,(.85,.92,1))
def furniture(yh=1.98,plant=True,rug=True):
    wd=wood('ns','#8a6440','#b58b60',False,0)
    for s in(-1,1):
        x=s*(W/2+.33); box('ns',(.44,.38,.2),(x,yh-.14,.42),wd,.012); box('ns2',(.4,.01,.15),(x,yh-.335,.42),wd,.004)
        for a in(-1,1):
            for b in(-1,1): box('nl',(.025,.025,.33),(x+a*.18,yh-.14+b*.14,.165),mat('leg2','#3f3127',.5),.004)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(x,yh-.1,.6),segments=40,ring_count=24); o=C.object; o.scale=(1,1,.95); bpy.ops.object.shade_smooth(); o.data.materials.append(mat('cer','#e7dccb',.55,.4,30))
        bpy.ops.mesh.primitive_cone_add(radius1=.16,radius2=.11,depth=.2,location=(x,yh-.1,.8),end_fill_type='NOTHING',vertices=64); o=C.object; bpy.ops.object.shade_smooth(); lm=mat('shade','#f4e6cd',.9); lm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.72,.42,1); lm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.4; o.data.materials.append(lm)
        d=bpy.data.lights.new('l','POINT'); d.energy=5; d.color=(1,.68,.38); d.shadow_soft_size=.05; o=bpy.data.objects.new('l',d); o.location=(x,yh-.1,.8); C.collection.objects.link(o)
    box('book',(.2,.14,.03),(-W/2-.4,yh-.24,.535),mat('bk','#8f9a86',.7),.003); box('book2',(.18,.13,.025),(-W/2-.4,yh-.24,.563),mat('bk2','#b9805c',.7),.003)
    if rug: box('rug',(2.7,1.9,.018),(0,-.15,.009),mat('rug','#e6dccb',1,1,90,'weave',.5,'#d3c5ae',25),.008)
    # art
    for x,c1 in((-.36,'#c98f6b'),(.36,'#8f9a86')):
        box('fr',(.5,.025,.66),(x,2.085,1.78),mat('frw','#7a5a3c',.4),.004); box('pp',(.45,.005,.61),(x,2.07,1.78),mat('paper','#f5efe4',.9),0)
        bpy.ops.mesh.primitive_cylinder_add(radius=.12,depth=.004,location=(x,2.066,1.84 if x<0 else 1.74),rotation=(math.pi/2,0,0),vertices=64); C.object.data.materials.append(mat('art'+c1,c1,.9))
    if plant:
        px,py=-1.95,1.7; bpy.ops.mesh.primitive_cone_add(radius1=.13,radius2=.18,depth=.32,location=(px,py,.16),vertices=48); o=C.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mat('pot','#d9c7ae',.7,.3,40))
        g=mat('leaf','#5d7352',.55,col2='#3f5a3c',cscale=8); 
        for i in range(26):
            a=random.uniform(0,6.28); h=random.uniform(.5,1.25); r=random.uniform(.1,.42); n=8; vs=[];fs=[]
            for k in range(n+1):
                t=k/n; R=r*t**1.6; z=.3+h*(t-.28*t*t*(1+r)); w=.045*math.sin(math.pi*min(1,t*1.02))**.8+.002
                ca,sa=math.cos(a),math.sin(a); vs+=[(px+ca*R-sa*w,py+sa*R+ca*w,z),(px+ca*R+sa*w,py+sa*R-ca*w,z)]
            fs=[(2*k,2*k+2,2*k+3,2*k+1) for k in range(n)]; me=bpy.data.meshes.new('lf'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('lf',me); C.collection.objects.link(o); me.materials.append(g)
            for p in me.polygons: p.use_smooth=True
