import * as T from './vendor/three.module.min.js';
import {PREVIEWS} from './home-preview-data.js?v=3';
import {catchItemParts} from './catch-items.js?v=2';
import {catchSetup} from './catch-setups.js?v=1';
import {catchCameraBounds} from './catch-camera.js?v=1';
import {unfoldConfig,unfoldPose} from './unfold-model.js?v=3';
import {packRound,vehicleParts,packLayout,cargoParts} from './pack-model.js?v=2';
import {tileRound} from './tile-model.js?v=2';
import {boardConfig,boardOutcome,boardingState,personPosition} from './board-model.js?v=3';
import {vehicleDesign,venueDesign} from './board-view.js?v=3';
import {buildRound as buildRollRound,sampleRoll,movingAt,laneCenter} from './roll-model.js?v=5';
const WIDTH=360,HEIGHT=400,TAU=Math.PI*2,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mat=(color,roughness=.34,metalness=.22,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const css=c=>'#'+c.toString(16).padStart(6,'0'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
function add(parent,geometry,material,x=0,y=0,z=0){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
function box(g,w,h,d,m,x,y,z){return add(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
function ring(g,r,t,m,x,y,z){const o=add(g,new T.TorusGeometry(r,t,10,64),m,x,y,z);o.rotation.x=Math.PI/2;return o}
function beam(g,a,b,r,m){const d=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a).addScaledVector(d,.5),o=add(g,new T.CylinderGeometry(r,r,d.length(),10),m,p.x,p.y,p.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function studio(){const scene=new T.Scene(),group=new T.Group();scene.add(group);scene.add(new T.HemisphereLight(0xd5f1ff,0x292046,2.2));for(const [color,intensity,pos]of[[0xffffff,3.4,[5,7,8]],[0xb62fff,1.8,[-6,3,-5]],[0x58dfff,1.4,[2,1,-7]]]){const l=new T.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l)}return{scene,group}}
function camera(h,pos,look){const aspect=WIDTH/HEIGHT,c=new T.OrthographicCamera(-h*aspect/2,h*aspect/2,h/2,-h/2,.1,150);c.position.set(...pos);c.lookAt(...look);return c}
function pedestal(g,r=1.65,y=0){add(g,new T.CylinderGeometry(r,r*1.05,.18,64),mat(0x23345c,.30,.55),0,y-.12,0);ring(g,r*.97,.022,mat(0x61dfff,.2,.35,{emissive:0x55daff,emissiveIntensity:.65}),0,y-.025,0)}
function line(g,points,color,opacity=.6){let l=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),new T.LineBasicMaterial({color,transparent:true,opacity}));g.add(l);return l}
function timeClip(data,t,speed=1,lead=.7,tail=1.7){const duration=(data.frames.length-1)*data.dt,cycle=lead+duration/speed+tail,ms=((t/1000)%cycle+cycle)%cycle;return clamp((ms-lead)*speed,0,duration)}
function frameAt(data,sec){const f=clamp(sec/data.dt,0,data.frames.length-1),a=Math.floor(f),b=Math.min(a+1,data.frames.length-1),q=f-a;return[data.frames[a],data.frames[b],q]}
function coord(f,i){const[a,b,q]=f;return mix(a[i]??b[i]??0,b[i]??a[i]??0,q)}
function glyph(g,text,color,x,y,z,scale=1){
 const c=document.createElement('canvas');c.width=256;c.height=104;const ctx=c.getContext('2d');ctx.fillStyle='#151e37';ctx.strokeStyle=color;ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(7,7,242,90,15);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.font='900 54px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,53);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false}));sp.position.set(x,y,z);sp.scale.set(scale*1.9,scale*.77,1);sp.renderOrder=30;g.add(sp);return sp
}
function countScene(){
 const d=PREVIEWS.count,{scene,group:g}=studio(),r=d.profile.rings,h=r.at(-1)[0],sides=d.profile.sides||64;pedestal(g,1.85);
 const glassMat=new T.MeshPhysicalMaterial({color:0xa9e3ff,transparent:true,opacity:.17,metalness:.14,roughness:.12,side:T.DoubleSide,depthWrite:false});const shape=r.map(([y,x])=>new T.Vector2(x,y));const shell=add(g,new T.LatheGeometry(shape,sides),glassMat);shell.renderOrder=3;
 const rim=mat(0xb4efff,.18,.3,{emissive:0x63cfff,emissiveIntensity:.24,transparent:true,opacity:.80,depthWrite:false});
 for(const [y,x]of [r[0],r.at(-1)]){const q=ring(g,x,.047,rim,0,y,0);q.renderOrder=5}
 add(g,new T.CylinderGeometry(r[0][1],r[0][1],.095,sides),mat(0x4e8db9,.22,.45,{transparent:true,opacity:.63}),0,.04,0);
 for(const a of [-.88,.82,2.3]){const pts=[];for(const [y,x]of r)pts.push([x*Math.sin(a),y,x*Math.cos(a)]);const l=line(g,pts,0xe5f8ff,.7);l.renderOrder=6}
 const balls=d.colors.map(c=>add(g,new T.SphereGeometry(d.radius,20,14),mat(c,.24,.16,{emissive:c,emissiveIntensity:.10})));
 const c=camera(6.45,[5.7,4.1,10],[0,2.0,0]);
 return{scene,camera:c,update(t){const sec=timeClip(d,t,1.18,.52,1.5),f=frameAt(d,sec);balls.forEach((m,i)=>{let a=f[0],b=f[1],y=coord(f,i*3+1);m.visible=a[i*3+1]<10&&b[i*3+1]<10;if(m.visible)m.position.set(coord(f,i*3),y,coord(f,i*3+2))});g.rotation.y=.1+Math.sin(t*.00055)*.36}}
}
function stackScene(){
 const d=PREVIEWS.stack,{scene,group:g}=studio();box(g,4.4,.20,2.25,mat(0x28365c,.25,.55),0,-.13,0);box(g,3.65,.10,1.85,mat(0x39cde6,.31,.43,{emissive:0x49a6d0,emissiveIntensity:.40}),0,-.015,0);
 const pieces=d.pieces.map(p=>{const o=new T.Group();g.add(o);const s=d.shapeDefs[p.shapeId],m=mat(p.color,.26,.28,{emissive:p.color,emissiveIntensity:.09});if(s.rects)for(const [x,y,w,h]of s.rects)box(o,w,h,1.04,m,x+w/2,y+h/2,0);else{const sh=new T.Shape();s.poly.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();add(o,new T.ExtrudeGeometry(sh,{depth:1.04,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:1}),m,0,0,-.52)}return o});
 const c=camera(8.1,[6,4.6,11],[0,3.1,0]);
 // Actual tower settling poses, plus a readable height ruler.
 const ticks=[];for(let y=0;y<=6;y+=.5){ticks.push([2.04,y,0],[2.18,y,0])}for(let i=0;i<ticks.length;i+=2)line(g,ticks.slice(i,i+2),0x92a6cf,.5);
 return{scene,camera:c,update(t){const sec=timeClip(d,t,1.5,.48,1.5),f=frameAt(d,sec);pieces.forEach((o,i)=>{o.visible=f[0].length>i*3+2;if(o.visible){o.position.set(coord(f,i*3),coord(f,i*3+1),0);o.rotation.z=coord(f,i*3+2)}});g.rotation.y=.06+Math.sin(t*.00047)*.12}}
}
function catchScene(){
 const d=PREVIEWS.catch,sim=d.simulation,{scene,group:g}=studio(),S=d.source,b=d.bucket,steel=mat(d.scene.structure,.26,.62),gold=mat(d.scene.accent,.25,.46,{emissive:d.scene.accent,emissiveIntensity:.18}),dark=mat(0x172444,.44,.35),base=mat(d.scene.ground,.64,.14),cyan=mat(d.scene.glass,.22,.33,{emissive:d.scene.glass,emissiveIntensity:.33}),glass=new T.MeshPhysicalMaterial({color:d.scene.glass,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false,roughness:.17});
 const sx=d.stageX,sz=d.stageZ,H=S.y+1.15;box(g,sx*2+.3,.35,sz*2+.3,dark,0,-.27,0);box(g,sx*2,.14,sz*2,base,0,-.06,0);
 for(let z=-sz;z<sz;z+=.85)line(g,[[-sx,.02,z],[sx,.02,z]],0x7d9bca,.20);
 for(let x=-sx;x<sx;x+=.85)line(g,[[x,.03,-sz],[x,.03,sz]],0x7d9bca,.20);
 for(const s of [-1,1]){box(g,.16,.35,sz*2,steel,s*sx,.18,0);box(g,sx*2,.35,.16,steel,0,.18,s*sz);box(g,.03,.05,sz*2,cyan,s*sx,.38,0);box(g,sx*2,.05,.03,cyan,0,.38,s*sz);if(d.wallHeight){box(g,.065,d.wallHeight,sz*2,glass,s*sx,d.wallHeight/2,0).renderOrder=3;box(g,sx*2,d.wallHeight,.065,glass,0,d.wallHeight/2,s*sz).renderOrder=3}}
 const decorations=catchSetup(d);
 for(const p of decorations){const m=mat(p.color,.45,.20);if(p.kind==='beam'){beam(g,p.a,p.b,p.r,m);continue}let geo;if(p.kind==='cylinder')geo=new T.CylinderGeometry(p.size[0],p.size[0],p.size[1],10);else if(p.kind==='torus')geo=new T.TorusGeometry(p.size[0],p.size[1],5,10);else if(p.kind==='sphere'){geo=new T.SphereGeometry(1,8,6);geo.scale(...p.size)}else geo=new T.BoxGeometry(...p.size);const o=add(g,geo,m,...p.pos);o.rotation.set(...p.rot)}
 const gates=[box(g,S.width/2,.12,S.depth,steel,S.x-S.width/4,S.y,S.z),box(g,S.width/2,.12,S.depth,steel,S.x+S.width/4,S.y,S.z)];
 for(const i of [-1,1]){box(g,.07,.55,S.depth,cyan,S.x+i*S.width/2,S.y+.30,S.z);box(g,S.width,.08,.08,gold,S.x,S.y+.61,S.z+i*S.depth/2)}
 const sh=new T.Shape();b.vertices.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();add(g,new T.ExtrudeGeometry(sh,{depth:.26,bevelEnabled:false}),mat(0x3a587e,.35,.4)).rotation.x=-Math.PI/2;
 for(let i=0;i<b.vertices.length;i++){const a=b.vertices[i],q=b.vertices[(i+1)%b.vertices.length],len=Math.hypot(q[0]-a[0],q[1]-a[1]),x=(a[0]+q[0])/2,z=(a[1]+q[1])/2,angle=-Math.atan2(q[1]-a[1],q[0]-a[0]);let wall=box(g,len+.10,b.height,.10,glass,x,.26+b.height/2,z);wall.rotation.y=angle;wall.renderOrder=3;box(g,len+.12,.075,.08,cyan,x,.28+b.height,z).rotation.y=angle;box(g,.065,b.height,.065,steel,a[0],.26+b.height/2,a[1]);for(let j=0;j<3;j++)box(g,len+.05,.044,.11,steel,x,.38+j*b.height*.28,z).rotation.y=angle}
 for(const o of d.bumpers){add(g,new T.SphereGeometry(o.r,20,14),gold,o.x,o.y,o.z);beam(g,[o.x,o.y+o.r,o.z],[o.x,H+.3,o.z],.02,steel)}
 const geo=p=>{if(p.kind==='sphere'){const a=new T.SphereGeometry(1,10,7);a.scale(...p.size);return a}if(p.kind==='cylinder')return new T.CylinderGeometry(p.size[0],p.size[0],p.size[1],10);if(p.kind==='taper')return new T.CylinderGeometry(...p.size,10);if(p.kind==='torus')return new T.TorusGeometry(p.size[0],p.size[1],6,12);return new T.BoxGeometry(...p.size)};
 const balls=d.balls.map(o=>{const q=new T.Group();g.add(q);for(const p of catchItemParts(d.scene.kind,d.r,o.color)){const m=add(q,geo(p),mat(p.color,.32,.18,{emissive:p.color,emissiveIntensity:.06}),...p.pos);m.rotation.set(...p.rot)}q.position.set(o.x,o.y,o.z);return q});
 const cameraH=Math.max(sx*3.15,sz*3.15,H*1.93,15.2),cam=camera(cameraH,[11,12,16],[0,H*.43,0]);return{scene,camera:cam,update(t){const sec=timeClip(sim,t,1.35,.75,1.5),f=frameAt(sim,sec);balls.forEach((m,i)=>{m.position.set(coord(f,i*3),coord(f,i*3+1),coord(f,i*3+2));if(sim.rotations){const a=sim.rotations[Math.min(sim.rotations.length-1,Math.round(sec/sim.dt))];m.quaternion.set(...a.slice(i*4,i*4+4)).normalize()}});let open=ease(sec/.46);gates[0].position.x=S.x-S.width/4-open*S.width*.62;gates[1].position.x=S.x+S.width/4+open*S.width*.62;const focus=catchCameraBounds(d,sec>0?sec:-1),h=mix(cameraH,cameraH*.63,focus.zoom),cy=(focus.bottom+focus.top)*.43;cam.top=h/2;cam.bottom=-h/2;cam.left=-h*(WIDTH/HEIGHT)/2;cam.right=h*(WIDTH/HEIGHT)/2;cam.position.set(11+focus.cx,12+cy-H*.43,16+focus.cz);cam.lookAt(focus.cx,cy,focus.cz);cam.updateProjectionMatrix();g.rotation.y=.045*Math.sin(t*.0005)}}
}
function rollScene(){
 const d=buildRollRound(1234,0),{scene,group:g}=studio(),board=new T.Group();g.add(board);board.rotation.x=d.tilt;
 const metal=mat(0x718fbb,.25,.58),rim=mat(0x5ddcff,.2,.36,{emissive:0x319eff,emissiveIntensity:.45}),surface=mat(0x26365a,.57,.20),amber=mat(0xffc75b,.24,.42,{emissive:0x97612a,emissiveIntensity:.47});
 const mid=(d.top+d.bottom)/2,z=y=>y-mid,len=d.bottom-d.top;
 box(board,d.width+.3,.36,len+.3,surface,0,-.22,0);
 for(const x of [-d.half,d.half]){box(board,.16,.45,len,metal,x,.18,0);box(board,.09,.07,len,rim,x,.43,0)}
 box(board,d.width,.45,.16,metal,0,.18,z(d.top));box(board,d.width,.45,.16,metal,0,.18,z(d.bottom));
 for(let j=0;j<d.zoneCount;j++){const target=j===d.target,color=target?0xc9f95b:0x47648f,m=mat(color,.36,.24,{emissive:color,emissiveIntensity:target?.65:.06}),x=laneCenter(d,j),width=d.zoneWidths[j];box(board,width-.12,.09,d.bottom-d.exit,m,x,.045,z((d.bottom+d.exit)/2));if(j>0)box(board,.12,.45,d.bottom-d.dividerStart,metal,d.dividers[j-1],.22,z((d.bottom+d.dividerStart)/2));if(target)box(board,width-.25,.045,.15,mat(0xd6ff75,.2,.4,{emissive:0xcaff55,emissiveIntensity:.8}),x,.105,z(d.bottom-.35))}
 for(const p of d.pegs){const q=p.r>.42?mat(0xc385ef,.26,.37,{emissive:0x8547bb,emissiveIntensity:.35}):metal;add(board,new T.CylinderGeometry(p.r,p.r,.42,16),q,p.x,.21,z(p.y));ring(board,p.r*.78,.022,rim,p.x,.44,z(p.y))}
 const movers=d.moving.map(p=>{const o=new T.Group();board.add(o);if(p.kind==='bumper')add(o,new T.CylinderGeometry(p.r,p.r,.43,20),amber,0,.24,0);else{box(o,p.length,.35,p.r*2,amber,p.length/2,.20,0);for(const x of [0,p.length])add(o,new T.CylinderGeometry(p.r,p.r,.35,12),amber,x,.2,0)}return{p,o}});
 const balls=d.paths.map(p=>add(board,new T.SphereGeometry(.19,12,8),mat(p.color,.19,.15,{emissive:p.color,emissiveIntensity:.13})));
 const c=camera(Math.max(len*1.14,d.width*1.28),[2,38,15],[0,0,0]);return{scene,camera:c,update(t){const cycle=.7+d.duration/2.8+1.5,sec=clamp(((t/1000)%cycle-.7)*2.8,0,d.duration);balls.forEach((m,i)=>{const p=sampleRoll(d.paths[i],sec);m.position.set(p.x,.23,z(p.y))});for(const {p,o}of movers){const q=movingAt(p,sec);o.position.set(q.x,0,z(q.y));o.rotation.y=-q.angle}}}
}
function partGeo(p){const [a,b,c]=p.size;if(p.kind==='box')return new T.BoxGeometry(a,b,c);if(p.kind==='sphere'){const g=new T.SphereGeometry(1,16,10);g.scale(a,b,c);return g}if(p.kind==='torus')return new T.TorusGeometry(a,b,7,24);if(p.kind==='cone')return new T.ConeGeometry(a,b,18);return new T.CylinderGeometry(a,a,b,20)}
function explodeScene(){
 const d=PREVIEWS.explode,{scene,group:g}=studio(),objects=d.parts.map((p,i)=>{const o=add(g,partGeo(p),mat(p.color,.27,.43,{emissive:p.color,emissiveIntensity:.08}),...p.pos);o.rotation.set(...p.rot);return{o,p,i,orig:o.position.clone(),quat:o.quaternion.clone()}});
 g.updateMatrixWorld();const bbox=new T.Box3().setFromObject(g),cent=bbox.getCenter(new T.Vector3());objects.forEach(o=>{o.orig.sub(cent);o.o.position.copy(o.orig)});
 const cols=Math.max(6,Math.min(14,Math.ceil(Math.sqrt(objects.length*.86)))),rows=Math.ceil(objects.length/cols),spacing=.71;const guide=new T.Group();scene.add(guide);const outline=new T.LineBasicMaterial({color:0x75a5ce,transparent:true,opacity:.24});
 for(let i=0;i<objects.length;i++){const o=objects[i],x=(i%cols-(cols-1)/2)*spacing,y=((rows-1)/2-Math.floor(i/cols))*spacing;const ext=new T.Box3().setFromObject(o.o).getSize(new T.Vector3());o.target=new T.Vector3(x,y,0);o.scale=Math.min(1,.49/Math.max(ext.x,ext.y,ext.z));const pts=[[-.30,-.30],[.30,-.30],[.30,.30],[-.30,.30],[-.30,-.30]].map(([a,b])=>new T.Vector3(x+a,y+b,-.34));guide.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),outline))}
 const size=bbox.getSize(new T.Vector3()),assembledH=Math.max(7.15,size.y*1.25,Math.hypot(size.x,size.z)*1.25/(WIDTH/HEIGHT)),gridH=Math.max(7.15,rows*spacing+1.1,(cols*spacing+1.1)/(WIDTH/HEIGHT));const c=camera(assembledH,[0,0,25],[0,0,0]);return{scene,camera:c,update(t){let sec=(t/1000)%8.3,f=sec<1.4?0:sec<3.7?ease((sec-1.4)/2.3):sec<6.7?1:1-ease((sec-6.7)/1.6);g.rotation.set(.16*(1-f),(.72+Math.sin(sec*.9)*.36)*(1-f),0);const h=mix(assembledH,gridH,f);c.top=h/2;c.bottom=-h/2;c.left=-h*(WIDTH/HEIGHT)/2;c.right=h*(WIDTH/HEIGHT)/2;c.updateProjectionMatrix();guide.visible=f>.15;outline.opacity=.26*f;objects.forEach(({o,orig,quat,target,scale},i)=>{let q=ease((f-i%6*.017)/(.915));o.position.copy(orig).lerp(target,q);o.position.z+=Math.sin(q*Math.PI)*.50;o.quaternion.copy(quat);o.scale.setScalar(mix(1,scale,q));o.material.emissiveIntensity=sec>=3.7&&sec<=6.7&&i<Math.floor((sec-3.7)/3*objects.length)?.38:.08})}}
}

function unfoldScene(){
 const cfg=unfoldConfig(1234,1),{scene,group:g}=studio(),material=mat(cfg.type.color,.23,.22,{emissive:cfg.type.color,emissiveIntensity:.13}),rim=mat(cfg.type.trim,.26,.32);
 const segments=cfg.segments.map(()=>add(g,new T.CylinderGeometry(.09,.09,1,12),material)),joints=cfg.segments.slice(0,-1).map(()=>add(g,new T.SphereGeometry(.09,12,8),material));
 const caps=[add(g,new T.CylinderGeometry(.12,.12,.22,14),rim),add(g,new T.CylinderGeometry(.12,.12,.22,14),rim)];
 const ruler=new T.Group();g.add(ruler);box(ruler,4.7,.065,.25,mat(0x344a68,.35,.38),0,0,.40);for(let i=0;i<=20;i++){let x=-2.28+i*.228;box(ruler,.014,.012,i%5===0?.22:.11,i%5===0?rim:material,x,.041,.40+(i%5===0?0:.05))}const label=glyph(ruler,cfg.length+' CM','#b7ffe7',0,.05,.83,.75);
 const ref=new T.Group();g.add(ref);box(ref,1,.10,.12,rim,0,0,0);for(let i=0;i<=10;i++)box(ref,.015,.012,i%5===0?.17:.10,material,i*.1-.5,.065,0);glyph(ref,'10 CM','#b7ffe7',0,.08,.32,.56);
 const c=camera(6.1,[.25,10,7],[0,0,0]),unitUp=new T.Vector3(0,1,0),pa=new T.Vector3(),pb=new T.Vector3(),delta=new T.Vector3();
 const orient=(o,a,b)=>{pa.set(...a);pb.set(...b);delta.subVectors(pb,pa);o.position.copy(pa).addScaledVector(delta,.5);o.scale.y=delta.length();o.quaternion.setFromUnitVectors(unitUp,delta.normalize())};
 return{scene,camera:c,update(t){let sec=(t/1000)%8.4,p=sec<1.5?0:sec<4.4?ease((sec-1.5)/2.9):sec<6.6?1:1-ease((sec-6.6)/1.8);const pose=unfoldPose(cfg,p),span=Math.max(pose.bounds.width,pose.bounds.depth,pose.bounds.height,11),s=4.45/span,pts=pose.points.map(([x,y,z])=>[s*x,.20+s*y,s*z]);segments.forEach((o,i)=>orient(o,pts[i],pts[i+1]));joints.forEach((o,i)=>o.position.set(...pts[i+1]));caps[0].position.set(...pts[0]);caps[1].position.set(...pts.at(-1));ref.visible=p<.35;ref.scale.setScalar(Math.min(1.8,10*s));ref.position.set(0,0,2.7);ruler.visible=p>.92;label.visible=p>=.999;g.rotation.y=.08*Math.sin(sec)*Math.max(0,1-p*2)}}
}
function packScene(){
 const cfg=packRound(27,0),{scene,group:g}=studio(),vehicle=new T.Group(),layout=packLayout(cfg,WIDTH/HEIGHT),fit=Math.min(1.12,4.7/(cfg.length+1.15));g.add(vehicle);
 const cargoGeo=p=>{if(p.kind==='cylinder')return new T.CylinderGeometry(p.size[0],p.size[0],p.size[1],14);if(p.kind==='taper')return new T.CylinderGeometry(...p.size,14);if(p.kind==='torus')return new T.TorusGeometry(p.size[0],p.size[1],8,18);if(p.kind==='sphere'){const geo=new T.SphereGeometry(1,12,8);geo.scale(...p.size);return geo}return new T.BoxGeometry(...p.size)};
 for(const p of vehicleParts(cfg)){const m=mat(p.color,.30,.30,{transparent:p.opacity<1,opacity:p.opacity,depthWrite:p.opacity>=1});const o=add(vehicle,cargoGeo(p),m,...p.pos);o.rotation.set(...p.rot)}
 const items=cfg.unloadOrder.map((p,i)=>{const obj=new T.Group();g.add(obj);let m=null;for(const part of cargoParts(p)){const pm=mat(part.color,.34,.18,{emissive:part.color,emissiveIntensity:.10,transparent:part.opacity<1,opacity:part.opacity,depthWrite:part.opacity>=1});const o=add(obj,cargoGeo(part),pm,...part.pos);o.rotation.set(...part.rot);if(!m)m=pm}return{obj,p,i,m}});
 const board=new T.Group();g.add(board);for(let i=0;i<items.length;i++){let a=layout.targets[i];const o=box(board,.63,.63,.035,mat(0x3a516a,.6,.10,{transparent:true,opacity:.22}),a.x,a.y,-.22);o.renderOrder=0}const counter=glyph(g,'COUNT','#fbc882',0,-3.15,0,.89);
 const c=camera(7.25,[0,.45,12],[0,0,0]),v=new T.Vector3(),orig=new T.Vector3(),q=new T.Quaternion();
 return{scene,camera:c,update(t){let sec=(t/1000)%9.2,go=sec<1.3?0:sec<2.5?ease((sec-1.3)/1.2):sec<7.6?1:1-ease((sec-7.6)/1.6);vehicle.position.set(0,mix(-.30,layout.park.y,go),0);vehicle.scale.setScalar(mix(fit,layout.park.scale,go));vehicle.rotation.set(-.17,mix(.78+Math.sin(sec)*.14,.55,go),0);vehicle.updateMatrixWorld(true);board.visible=go>.50;counter.visible=sec>2.3&&sec<7.6;
 const move=sec<2.4?0:sec<6.7?clamp((sec-2.4)/4.3):sec<7.6?1:1-ease((sec-7.6)/1.6);items.forEach(({obj,p,i,m})=>{let f=ease(clamp(move*(items.length+2)-i)),target=layout.targets[i];orig.set(...p.pos).applyMatrix4(vehicle.matrixWorld);v.set(target.x,target.y,target.z);obj.position.copy(orig).lerp(v,f);obj.position.z+=Math.sin(f*Math.PI)*.42;obj.quaternion.copy(vehicle.quaternion).slerp(q,f);obj.scale.setScalar(mix(vehicle.scale.x,target.scale,f));m.emissiveIntensity=f>.95?.38:.10})}}
}

function tileScene(){
 const cfg=tileRound(1729,4),{scene,group:g}=studio(),size=4.95/Math.max(cfg.width,cfg.height),originX=-cfg.width*size/2,originZ=-cfg.height*size/2,wall=mat(0x465c79,.38,.34),wallTop=mat(0xd0e2ff,.36,.20),tiles=[],samples=new Set(cfg.samples.map(c=>c.id));
 for(const room of cfg.rooms){const m=mat(room.color,.67,.10);for(const r of room.rects)box(g,r.w*size,.085,r.h*size,m,originX+(r.x+r.w/2)*size,-.05,originZ+(r.z+r.h/2)*size)}
 for(const w of cfg.walls){const l=(w.to-w.from)*size,from=(w.from+w.to)/2*size,h=w.outer?.24:.15;let x=w.axis==='h'?originX+from:originX+w.line*size,z=w.axis==='h'?originZ+w.line*size:originZ+from,ww=w.axis==='h'?l:.042,dd=w.axis==='h'?.042:l;box(g,ww,h,dd,wall,x,h/2,z);box(g,ww,.030,dd,wallTop,x,h+.01,z)}
 for(const q of cfg.cells){const m=mat(cfg.rooms[q.room].tileColor,.28,.17,{emissive:cfg.rooms[q.room].tileColor,emissiveIntensity:.12}),o=box(g,size*.91,.038,size*.91,m,originX+(q.x+.5)*size,.025,originZ+(q.z+.5)*size);tiles.push({o,q})}
 const done=glyph(g,cfg.count+' TILES','#c6ffd4',0,.31,2.9,1.04);const cam=camera(7.5,[0,15,.001],[0,0,0]),fillRank=new Map(cfg.fill.map((q,i)=>[q.id,i]));
 return{scene,camera:cam,update(t){const tm=(t/1000)%8,p=tm<1.4?0:tm<5.5?clamp((tm-1.4)/4.1):tm<6.8?1:1-ease((tm-6.8)/1.2);for(const {o,q}of tiles){let f=samples.has(q.id)?1:clamp(p*cfg.fill.length-fillRank.get(q.id));o.visible=f>.02;o.scale.set(Math.max(.02,f),1,Math.max(.02,f));o.material.emissiveIntensity=f>.92?.18:f>.01?.7:.1}done.visible=p>=.999;g.rotation.y=0}}
}

function boardScene(){
 const d=boardConfig(14,0),o=boardOutcome(d,d.optimal),{scene,group:g}=studio(),vehicle=new T.Group(),v=vehicleDesign(d.venue,d.capacity),palette=new Map();g.rotation.y=Math.PI/2;g.add(vehicle);
 const material=color=>{if(!palette.has(color))palette.set(color,mat(color,.53,.14));return palette.get(color)};
 function shape(parent,p){let m=material(p.c);if(p.kind==='box')return box(parent,p.w,p.h,p.d,m,p.x,p.y,p.z);
  if(p.kind==='cyl'){let q=add(parent,new T.CylinderGeometry(p.r,p.r,p.h,10),m,p.x,p.y,p.z);if(p.axis==='x')q.rotation.z=Math.PI/2;else if(p.axis==='z')q.rotation.x=Math.PI/2;return q}
  if(p.kind==='line')return line(parent,[p.a,p.b],p.c,.76);
  if(p.kind==='sphere'){const q=add(parent,new T.SphereGeometry(1,8,6),m,p.x,p.y,p.z);q.scale.set(p.rx,p.ry,p.rz);return q}
  if(p.kind==='cone')return add(parent,new T.ConeGeometry(p.r,p.h,8),m,p.x,p.y,p.z);
  if(p.kind==='sign')return box(parent,p.w,p.h,.07,m,p.x,p.y,p.z);
  if(p.kind!=='poly'||!p.points)return;
  const sh=new T.Shape();p.points.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();let q=add(parent,new T.ExtrudeGeometry(sh,{depth:p.h,bevelEnabled:false}),m,0,p.y,0);q.rotation.x=-Math.PI/2;return q
 }
 for(const p of venueDesign(d.venue))shape(g,p);for(const p of v.shapes)shape(vehicle,p);
 const empty=mat(0x263b58,.45,.2),filled=mat(0xaff76b,.26,.12,{emissive:0x9cf84a,emissiveIntensity:.4});
 const seats=v.seats.map(p=>add(vehicle,new T.CylinderGeometry(p.r,p.r,.10,6),empty,p.x,p.y+.06,p.z));
 const people=d.people.map(p=>{const q=new T.Group();g.add(q);let sz=Math.min(.9,d.spacing*1.1)*p.height;box(q,.34*sz,.44*sz,.26*sz,material(p.shirt),0,.44*sz,0);add(q,new T.SphereGeometry(.135*sz,6,4),material(p.skin),0,.76*sz,0);box(q,.29*sz,.30*sz,.19*sz,material(p.pants),0,.16*sz,0);return {p,q,sz}});
 const label=glyph(g,'BOARD','#ffda83',.1,1.1,0,2.20),done=glyph(g,'ALL IN','#c6ff79',0,2.7,0,2.65);const c=camera(22.5,[1,28,14],[0,0,0]);
 return{scene,camera:c,update(t){let sec=(t/1000)%9.3,ms=clamp((sec-1.1)/6.2)*o.duration,b=boardingState(d,sec<1.1?null:o,ms);vehicle.position.set(7.5,0,b.phase==='arriving'?-(b.vehicleX-7.5)*1.5:b.phase==='departing'?(b.vehicleX-7.5)*1.5:0);for(let i=0;i<seats.length;i++)seats[i].material=i<b.loaded?filled:empty;for(const {p,q}of people){let pos=personPosition(d,p,sec<1.1?null:o,ms,t);q.visible=pos.visible;q.position.set(pos.x,(pos.elevation||0)+pos.bob,pos.z);q.scale.y=pos.seated?.77:1;q.rotation.y=pos.angle}label.visible=sec>1.1&&sec<7.3;done.visible=sec>=7.3;g.rotation.y=Math.PI/2+.06*Math.sin(sec*.65)}}
}
const builders={count:countScene,stack:stackScene,catch:catchScene,roll:rollScene,explode:explodeScene,unfold:unfoldScene,pack:packScene,tile:tileScene,board:boardScene};
function shade(color,k){return 'rgb('+[color.r,color.g,color.b].map(v=>Math.round(Math.min(1,Math.max(0,Math.pow(v,.48)*k+.025))*255)).join(',')+')'}
function softwarePaint(canvas,view){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,cam=view.camera;ctx.clearRect(0,0,w,h);view.scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),world=new T.Matrix4(),v=new T.Vector3(),faces=[],sprites=[],shadeCache=new WeakMap();
 function cachedShade(material,color,k){let colors=shadeCache.get(material);if(!colors){colors=new Map();shadeCache.set(material,colors)}const n=Math.round(k*18);if(!colors.has(n))colors.set(n,shade(color,n/18));return colors.get(n)}
 const zscale=(cam.far-cam.near)*h/(cam.top-cam.bottom)/2;
 view.scene.traverseVisible(o=>{
  if(o.isSprite){v.setFromMatrixPosition(o.matrixWorld).project(cam);sprites.push({x:(v.x+1)*w/2,y:(1-v.y)*h/2,ww:o.scale.x*w/(cam.right-cam.left),hh:o.scale.y*h/(cam.top-cam.bottom),image:o.material.map?.image});return}
  if(!o.geometry||(!o.isMesh&&!o.isLine))return;const geo=o.geometry,p=geo.getAttribute('position');if(!p)return;
  world.multiplyMatrices(pv,o.matrixWorld);const a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(world);a[i*3]=(v.x+1)*w/2;a[i*3+1]=(1-v.y)*h/2;a[i*3+2]=v.z*zscale}
  const m=Array.isArray(o.material)?o.material[0]:o.material,color=m.color||new T.Color(0xffffff),alpha=m.transparent?m.opacity:1;
  if(o.isLine){const step=o.isLineSegments?2:1;for(let i=0;i+1<p.count;i+=step){const j=i*3,k=(i+1)*3;faces.push({p:[a[j],a[j+1],a[k],a[k+1]],z:(a[j+2]+a[k+2])/2,color:cachedShade(m,color,1),alpha:alpha*.85,line:true})}return}
  const ix=geo.index,n=ix?ix.count:p.count,side=m.side;
  for(let i=0;i+2<n;i+=3){let j=(ix?ix.getX(i):i)*3,k=(ix?ix.getX(i+1):i+1)*3,l=(ix?ix.getX(i+2):i+2)*3;let x1=a[k]-a[j],y1=a[k+1]-a[j+1],z1=a[k+2]-a[j+2],x2=a[l]-a[j],y2=a[l+1]-a[j+1],z2=a[l+2]-a[j+2];let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;if(Math.abs(nz)<.12||(nz>0&&side!==T.DoubleSide))continue;let len=Math.hypot(nx,ny,nz)||1;if(nz>0){nx=-nx;ny=-ny;nz=-nz}const light=clamp(.52+.48*(-nx*.36-ny*.42-nz*.82)/len,.36,1.16);faces.push({p:[a[j],a[j+1],a[k],a[k+1],a[l],a[l+1]],z:(a[j+2]+a[k+2]+a[l+2])/3,color:cachedShade(m,color,light),alpha})}
 });
 faces.sort((a,b)=>b.z-a.z);
 for(const f of faces){ctx.globalAlpha=f.alpha;ctx.beginPath();ctx.moveTo(f.p[0],f.p[1]);ctx.lineTo(f.p[2],f.p[3]);if(f.line){ctx.strokeStyle=f.color;ctx.lineWidth=.8;ctx.stroke()}else{ctx.lineTo(f.p[4],f.p[5]);ctx.closePath();ctx.fillStyle=f.color;ctx.fill();if(f.alpha>=.99){ctx.strokeStyle=f.color;ctx.lineWidth=.45;ctx.stroke()}}}ctx.globalAlpha=1;
 for(const s of sprites)if(s.image)ctx.drawImage(s.image,s.x-s.ww/2,s.y-s.hh/2,s.ww,s.hh);
}
export function runPreviews(canvases){
 if(!canvases.length)return;const scenes=new Map();let renderer=null;
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(WIDTH,HEIGHT,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0x000000,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12}catch{}
 const visible=new Set(canvases),painted=new Set();const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}},{rootMargin:'80px'}):null;
 for(const canvas of canvases){canvas.width=renderer?WIDTH:300;canvas.height=renderer?HEIGHT:333;canvas.dataset.renderer=renderer?'webgl':'canvas2d';observer?.observe(canvas)}
 let active=true,last=0,i=0,af=0;
 function draw(canvas,now){let view=scenes.get(canvas);if(!view){const builder=builders[canvas.dataset.preview];if(!builder)return;view=builder();scenes.set(canvas,view)}
  view.update(reduce?3400:now+canvases.indexOf(canvas)*460);
  if(renderer){renderer.render(view.scene,view.camera);const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(renderer.domElement,0,0,canvas.width,canvas.height)}
  else softwarePaint(canvas,view);painted.add(canvas);
 }
 function frame(now){if(!active)return;af=requestAnimationFrame(frame);if(document.hidden)return;let targets=canvases.filter(c=>visible.has(c)&&(!reduce||!painted.has(c)));if(!targets.length)return;
  if(renderer){if(now-last<90)return;last=now;for(const c of targets)draw(c,now)}
  else{if(now-last<48)return;last=now;draw(targets[i++%targets.length],now)}
 }
 af=requestAnimationFrame(frame);
 addEventListener('pagehide',e=>{if(e.persisted)return;active=false;cancelAnimationFrame(af);observer?.disconnect();renderer?.dispose();for(const {scene}of scenes.values()){const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of [].concat(o.material))mats.add(m)});for(const g of geos)g.dispose();for(const m of mats){m.map?.dispose();m.dispose()}}},{once:true});
}
