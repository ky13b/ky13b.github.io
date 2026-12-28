import{R,TARGET_COLOR,NEUTRAL_COLOR,sampleRoll,sidesAt,movingAt,laneCenter}from'./roll-model.js?v=5';
const hex=s=>parseInt(s.slice(1),16);
function threeView(T,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;renderer.setClearColor(0,0);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,10,-10,.1,150),turn=new T.Group();scene.add(turn);scene.add(new T.HemisphereLight(0xeaf7ff,0x303252,2.3));const light=new T.DirectionalLight(0xffffff,2.8);light.position.set(-7,18,10);scene.add(light);const blue=new T.DirectionalLight(0x8faaff,1.8);blue.position.set(12,8,-8);scene.add(blue);let tilt=0.04,heading=.05,w=0,h=0,board=null,round,balls=[],shadows=[],movers=[];
 const zz=z=>z-(round?(round.top+round.bottom)/2:7.5);
 const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.36,metalness:.25,...opts});
 const add=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 const box=(g,x,y,z,ww,hh,dd,m)=>add(g,new T.BoxGeometry(ww,hh,dd),m,x,y,z);
 function disposeBoard(){if(!board)return;turn.remove(board);const geos=new Set(),mats=new Set();board.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of [].concat(o.material))mats.add(m)});for(const g of geos)g.dispose();for(const m of mats){m.map?.dispose();m.dispose()}board=null;balls=[];shadows=[];movers=[]}
 function resize(){let ww=Math.max(1,canvas.clientWidth),hh=Math.max(1,canvas.clientHeight);if(ww===w&&hh===h)return;w=ww;h=hh;renderer.setSize(w,h,false);const a=w/h,hh2=Math.max((round?round.bottom-round.top:25)+2.2,(round?round.width+1.8:17)/a);cam.top=hh2/2;cam.bottom=-hh2/2;cam.left=-hh2*a/2;cam.right=hh2*a/2;cam.updateProjectionMatrix()}
 const ob=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ob?.observe(canvas);
 function setup(r){round=r;disposeBoard();board=new T.Group();board.rotation.x=r.tilt;board.position.y=2.4;turn.add(board);
  const base=mat(0x18264e,{metalness:.55}),surface=mat(0x1c2b50,{roughness:.56,metalness:.28}),dark=mat(0x111a34,{roughness:.50}),rim=mat(0x5fdaf9,{emissive:0x126482,emissiveIntensity:.75}),metal=mat(0x7d94b4,{metalness:.72,roughness:.22});
  const top=r.top,bottom=r.bottom;
  const shape=(profile,margin=0)=>{const sh=new T.Shape(),pts=[...profile.map(p=>[p[1]-margin,-zz(p[0])]),...profile.slice().reverse().map(p=>[p[2]+margin,-zz(p[0])])];sh.moveTo(...pts[0]);for(const p of pts.slice(1))sh.lineTo(...p);sh.closePath();return sh};
  const slab=add(board,new T.ExtrudeGeometry(shape(r.profile,.23),{depth:.4,bevelEnabled:false}),base,0,-.42,0);slab.rotation.x=-Math.PI/2;
  const surf=add(board,new T.ShapeGeometry(shape(r.profile)),surface,0,.005,0);surf.rotation.x=-Math.PI/2;
  const startProfile=[r.profile[0],[0,sidesAt(r.profile,0).left,sidesAt(r.profile,0).right]];
  const tray=add(board,new T.ShapeGeometry(shape(startProfile)),mat(0x2a3869,{metalness:.6}),0,.024,0);tray.rotation.x=-Math.PI/2;
  const rail=(x1,z1,x2,z2,height,thick,m,y)=>{const dx=x2-x1,dz=z2-z1,o=box(board,(x1+x2)/2,y,zz((z1+z2)/2),Math.hypot(dx,dz)+.08,height,thick,m);o.rotation.y=-Math.atan2(dz,dx);return o};
  for(const side of [1,2])for(let i=1;i<r.profile.length;i++){let a=r.profile[i-1],b=r.profile[i];rail(a[side],a[0],b[side],b[0],.45,.14,metal,.20);rail(a[side],a[0],b[side],b[0],.075,.09,rim,.46)}
  rail(r.profile[0][1],top,r.profile[0][2],top,.48,.15,metal,.22);
  rail(r.profile[0][1],top,r.profile[0][2],top,.07,.08,rim,.50);
  const at0=sidesAt(r.profile,.02);rail(at0.left+.15,.02,at0.right-.15,.02,.07,.20,mat(0xe3bd60,{emissive:0x715a22,metalness:.68}),.035);
  const gridPoints=[];for(let z=0;z<=r.exit;z++){let s=sidesAt(r.profile,z);gridPoints.push(new T.Vector3(s.left,.025,zz(z)),new T.Vector3(s.right,.025,zz(z)))}
  for(let x=Math.ceil(-r.half);x<=r.half;x++)for(let z=0;z<r.exit;z+=.5){const a=sidesAt(r.profile,z),b=sidesAt(r.profile,z+.5);if(x>a.left&&x<a.right&&x>b.left&&x<b.right)gridPoints.push(new T.Vector3(x,.025,zz(z)),new T.Vector3(x,.025,zz(z+.5)))}
  board.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(gridPoints),new T.LineBasicMaterial({color:0x7696d1,transparent:true,opacity:.18})));
  for(const p of r.pegs){
   const big=p.r>.42,body=mat(big?0xaa66df:0x7b9bd7,{metalness:.5,roughness:.21}),head=mat(big?0xf7a3ff:0x6ed8ff,{emissive:big?0x4e195b:0x14375d,emissiveIntensity:.65,metalness:.45});
   add(board,new T.CylinderGeometry(p.r,p.r,.38,20),body,p.x,.20,zz(p.y));
   add(board,new T.CylinderGeometry(p.r+.015,p.r,.10,20),head,p.x,.42,zz(p.y));
   add(board,new T.TorusGeometry(p.r*.8,.023,6,20),rim,p.x,.48,zz(p.y)).rotation.x=-Math.PI/2;
  }
  const amber=mat(0xffc969,{emissive:0x9b5011,emissiveIntensity:.7,metalness:.6}),orange=mat(0xfff4c4,{emissive:0x976020,emissiveIntensity:.85});
  for(const p of r.moving){const g=new T.Group();board.add(g);
   if(p.kind==='bumper'){add(g,new T.CylinderGeometry(p.r,p.r,.43,32),amber,0,.22,0);add(g,new T.TorusGeometry(p.r*.82,.045,8,24),orange,0,.48,0).rotation.x=-Math.PI/2;
    rail(p.x-p.amp,p.y,p.x+p.amp,p.y,.018,.095,orange,.018)}
   else{box(g,p.length/2,.21,0,p.length,.34,p.r*2,amber);for(const x of [0,p.length])add(g,new T.CylinderGeometry(p.r,p.r,.34,20),amber,x,.21,0);add(board,new T.CylinderGeometry(.26,.26,.17,20),orange,p.x,.1,zz(p.y))}
   movers.push({p,g})
  }
  for(const x of r.dividers){box(board,x,.22,zz((r.dividerStart+bottom)/2),.10,.43,bottom-r.dividerStart,metal);box(board,x,.45,zz((r.dividerStart+bottom)/2),.06,.05,bottom-r.dividerStart,rim)}
  for(let i=0;i<r.zoneCount;i++){
   const xc=laneCenter(r,i),sel=i===r.target,color=hex(sel?TARGET_COLOR:NEUTRAL_COLOR),w=r.zoneWidths[i],depth=bottom-r.exit,mm=mat(color,{emissive:color,emissiveIntensity:sel?.52:.055,metalness:.24,roughness:.48});
   box(board,xc,.045,zz(r.exit+depth/2),w-.12,.09,depth,mm);
   const rr=mat(color,{emissive:color,emissiveIntensity:sel?1.08:.12,metalness:.4});box(board,xc,.06,zz(r.exit+.05),w-.12,.09,.12,rr);
   box(board,xc,.30,zz(bottom),w-.08,.57,.18,sel?rr:metal);
   if(sel){const white=mat(0xffffff,{emissive:0xe1f6ff,emissiveIntensity:.45});for(const y of [r.exit+.7,r.exit+1.7,r.exit+2.7]){rail(xc-w*.22,y,xc,y+.36,.035,.10,white,.13);rail(xc,y+.36,xc+w*.22,y,.035,.10,white,.13)}for(let v of [-1,1])rail(xc+v*(w/2-.09),r.exit+.1,xc+v*(w/2-.09),bottom-.08,.1,.07,white,.13)}
  }
  const sphere=new T.SphereGeometry(R,20,16),shade=new T.CircleGeometry(R*.95,18);
  for(const p of r.paths){
   const material=mat(p.color,{metalness:.2,roughness:.13,emissive:p.color,emissiveIntensity:.11});
   const b=add(board,sphere,material,p.x,R+.03,zz(p.y));balls[p.id]=b;
   const s=add(board,shade,new T.MeshBasicMaterial({color:0x06091c,transparent:true,opacity:.43,depthWrite:false}),p.x,.11,zz(p.y));s.rotation.x=-Math.PI/2;shadows[p.id]=s;
  }
  heading=.05;w=0;h=0;resize();draw(0);
 }
 function draw(time){if(!round||!board)return;resize();cam.position.set(0,34,17);cam.lookAt(0,2.4,.2);
   for(const {p,g} of movers){const q=movingAt(p,time);g.position.set(q.x,0,zz(q.y));g.rotation.y=-q.angle}
   for(const p of round.paths){const q=sampleRoll(p,time),b=balls[p.id],s=shadows[p.id];b.position.set(q.x,R+.04+(q.arrived?.06:0),zz(q.y));b.rotation.x=time*2;const selected=q.arrived&&p.target;b.material.emissiveIntensity=selected?.45:.1;s.position.set(q.x,.11,zz(q.y+.03))}
   renderer.render(scene,cam)
 }
 return{fallback:false,setup,draw,dispose(){disposeBoard();ob?.disconnect();renderer.dispose()}}
}
function canvasView(canvas){
 const ctx=canvas.getContext('2d');let round,w=0,h=0,dpr=1,scale=1,angle=0;
 function resize(){const ww=Math.max(1,canvas.clientWidth),hh=Math.max(1,canvas.clientHeight);if(ww===w&&hh===h)return;w=ww;h=hh;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);scale=Math.min(w/(round?round.width+1.7:17),h/(round?round.bottom-round.top+2.1:26.6))}
 const proj=(x,y)=>[w/2+x*scale,h/2+(y-(round?(round.top+round.bottom)/2:7.6))*scale];
 function rect(x,y,ww,hh,fill,stroke){const p=proj(x,y);ctx.beginPath();ctx.roundRect(p[0],p[1],ww*scale,hh*scale,4);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke()}}
 function circle(x,y,r,color,glow=false){let p=proj(x,y),size=r*scale;const g=ctx.createRadialGradient(p[0]-.3*size,p[1]-.35*size,.05*size,p[0],p[1],size);g.addColorStop(0,'#fff');g.addColorStop(.22,color);g.addColorStop(1,'#233457');ctx.beginPath();ctx.arc(...p,size,0,Math.PI*2);ctx.fillStyle=g;if(glow){ctx.shadowBlur=9;ctx.shadowColor=color}ctx.fill();ctx.shadowBlur=0}
 function outline(profile,fill,stroke){const pts=[...profile.map(p=>proj(p[1],p[0])),...profile.slice().reverse().map(p=>proj(p[2],p[0]))];ctx.beginPath();ctx.moveTo(...pts[0]);for(const q of pts.slice(1))ctx.lineTo(...q);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2.5;ctx.stroke()}
 function line(x1,y1,x2,y2,color,width){ctx.beginPath();ctx.moveTo(...proj(x1,y1));ctx.lineTo(...proj(x2,y2));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke()}
 function draw(time){if(!round)return;resize();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);outline(round.profile,'#182849','#8aeaff');
  const st=sidesAt(round.profile,0);outline([round.profile[0],[0,st.left,st.right]],'#283d68','#406084');
  for(let z=0;z<=round.exit;z++){const s=sidesAt(round.profile,z);line(s.left,z,s.right,z,'#89b5e225',.65)}
  for(let x=Math.ceil(-round.half);x<=round.half;x++)for(let z=0;z<round.exit;z+=.5){const a=sidesAt(round.profile,z),b=sidesAt(round.profile,z+.5);if(x>a.left&&x<a.right&&x>b.left&&x<b.right)line(x,z,x,z+.5,'#89b5e225',.65)}
  for(const p of round.moving){const q=movingAt(p,time);if(p.kind==='bumper'){line(p.x-p.amp,p.y,p.x+p.amp,p.y,'#f4b861',Math.max(1,scale*.08));circle(q.x,q.y,p.r,'#ffb957',true)}else{line(q.x,q.y,q.x+Math.cos(q.angle)*p.length,q.y+Math.sin(q.angle)*p.length,'#ffba55',Math.max(2,p.r*2*scale));circle(q.x,q.y,.26,'#fff2ca',true)}}
  for(const p of round.pegs)circle(p.x,p.y,p.r,p.r>.42?'#c98dfb':'#70bdec');
  for(let i=0;i<round.zoneCount;i++){const x=round.zoneBounds[i],w=round.zoneWidths[i],selected=i===round.target,c=selected?TARGET_COLOR:NEUTRAL_COLOR;rect(x,round.dividerStart,w,round.bottom-round.dividerStart,c+'24',c);
   rect(x+.035,round.exit+.02,w-.07,round.bottom-round.exit-.04,c+(selected?'8a':'3a'),selected?'#ffffff':c);
   if(selected){const cx=x+w/2;for(const y of [round.exit+.7,round.exit+1.7,round.exit+2.7]){line(cx-w*.22,y,cx,y+.36,'#ffffff',1.7);line(cx,y+.36,cx+w*.22,y,'#ffffff',1.7)}}

  }
  for(const p of round.paths){const q=sampleRoll(p,time);circle(q.x,q.y,R,'#'+p.color.toString(16).padStart(6,'0'),q.arrived&&p.target)}
 }
 return{fallback:true,setup(r){round=r;angle=0;w=0;h=0;draw(0)},draw,dispose(){}}
}
export function makeRollView(canvas){
 // Render instantly with Canvas and upgrade to Three only after a successful setup.
 // A failed import, unsupported GPU, shader failure or lost WebGL context leaves
 // all game state and controls intact; the same deterministic journey continues.
 let activeCanvas=canvas,active=canvasView(canvas),round=null,time=0,disposed=false;
 function status(){const note=document.getElementById('renderer-note');if(note)note.hidden=!active.fallback}
 function fallback(error){if(disposed||active.fallback)return;console.warn('Roll It switched to compatibility visuals',error);
   try{active.dispose()}catch{}
   const repl=activeCanvas.cloneNode(false);activeCanvas.replaceWith(repl);activeCanvas=repl;active=canvasView(repl);if(round){active.setup(round);active.draw(time)}status();
 }
 function promote(T){if(disposed||!active.fallback)return;
   const oldCanvas=activeCanvas,oldView=active,nextCanvas=oldCanvas.cloneNode(false);let next;
   try{
     oldCanvas.replaceWith(nextCanvas);next=threeView(T,nextCanvas);
     if(round){next.setup(round);next.draw(time)}
     activeCanvas=nextCanvas;active=next;oldView.dispose();status();
     nextCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost')});
   }catch(error){try{next?.dispose()}catch{}if(nextCanvas.parentNode)nextCanvas.replaceWith(oldCanvas);activeCanvas=oldCanvas;active=oldView;console.warn('Roll It using compatibility visuals',error);if(round)active.draw(time);status()}
 }
 if(new URLSearchParams(location.search).get('renderer')!=='canvas'){
   import('./vendor/three.module.min.js').then(promote).catch(error=>{console.warn('Roll It 3D renderer unavailable',error);status()});
 }
 return{get fallback(){return active.fallback},setup(r){round=r;time=0;try{active.setup(r)}catch(error){if(active.fallback)throw error;fallback(error)}},draw(t){time=t;try{active.draw(t)}catch(error){if(active.fallback)throw error;fallback(error)}},dispose(){disposed=true;active.dispose()}};
}
