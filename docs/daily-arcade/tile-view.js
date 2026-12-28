import * as T from './vendor/three.module.min.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),easing=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const css=(v,light=1)=>'rgb('+[v>>16&255,v>>8&255,v&255].map(x=>clamp(Math.round(x*light),0,255)).join(',')+')';
export function createTileView(canvas,stage){
 let active=canvas,renderer=null,ctx=null,scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.01,200),root=new T.Group(),tiler=null,config=null,w=1,h=1,pix=1,dirty=true,phase='idle',start=0,launch=0,landed=0,onCount=null,onEnd=null,labels=[],states=[],revealItems=[],raf=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, tileMatrix=new T.Object3D(), color=new T.Color();
 scene.add(root);scene.add(new T.HemisphereLight(0xf2fbff,0x414564,2.3));
 for(const [c,i,p] of [[0xfff6df,2.6,[10,18,12]],[0x83dcec,1.2,[-12,8,-5]],[0xb6a4ff,.7,[4,12,-12]]]){const l=new T.DirectionalLight(c,i);l.position.set(...p);scene.add(l)}
 const labelLayer=document.createElement('div');labelLayer.className='tile-label-layer';labelLayer.setAttribute('aria-hidden','true');stage.append(labelLayer);
 function fallback(){renderer?.dispose();renderer=null;const repl=active.cloneNode(false);active.replaceWith(repl);active=repl;ctx=active.getContext('2d');active.dataset.renderer='canvas2d';resize(true)}
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;active.dataset.renderer='webgl';active.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true})}catch{fallback()}
 function material(c){return new T.MeshStandardMaterial({color:c,roughness:.62,metalness:.12})}
 function box(s,p,c){const m=new T.Mesh(new T.BoxGeometry(...s),material(c));m.position.set(...p);root.add(m);return m}
 function free(){for(const m of [...root.children]){m.dispose?.();m.geometry?.dispose();m.material?.dispose();root.remove(m)}labels=[];states=[];labelLayer.replaceChildren();tiler=null}
 function point(x,y,z){return [x-config.width/2,y,z-config.height/2]}
 function fit(){
  if(!config)return;const aspect=w/h;
  // Fit the longest actual plan axis and retain a safe margin for walls and animated tile arrivals.
  const ySpan=Math.max(config.height*1.12+1.2,(config.width*1.12+1.2)/aspect);
  camera.left=-ySpan*aspect/2;camera.right=ySpan*aspect/2;camera.top=ySpan/2;camera.bottom=-ySpan/2;
  camera.position.set(0,56,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function resize(force=false){const b=stage.getBoundingClientRect(),nw=Math.max(1,b.width),nh=Math.max(1,b.height);if(!force&&Math.abs(nw-w)<1&&Math.abs(nh-h)<1)return;w=nw;h=nh;if(renderer)renderer.setSize(w,h,false);else if(ctx){pix=Math.min(devicePixelRatio||1,1.5);active.width=Math.round(w*pix);active.height=Math.round(h*pix)}fit();dirty=true}
 const observer=new ResizeObserver(()=>resize());observer.observe(stage);
 function tileState(c,y,s=1,brightness=0){const state={cell:c,y,scale:s,brightness};states[c.id-1]=state;apply(state);return state}
 function apply(state){if(!tiler)return;const c=state.cell;tileMatrix.position.set(...point(c.x+.5,state.y,c.z+.5));tileMatrix.rotation.set(0,0,0);tileMatrix.scale.setScalar(state.scale);tileMatrix.updateMatrix();tiler.setMatrixAt(c.id-1,tileMatrix.matrix);
  color.setHex(config.rooms[c.room].tileColor);if(state.brightness>0)color.lerp(new T.Color(0xf3ffad),state.brightness);if(state.sample)color.setHex(0x6ef3fc);tiler.setColorAt(c.id-1,color);}
 function flush(){if(tiler){tiler.instanceMatrix.needsUpdate=true;if(tiler.instanceColor)tiler.instanceColor.needsUpdate=true}dirty=true}
 function setModel(c){free();config=c;phase='idle';landed=0;onCount=null;onEnd=null;revealItems=[];
  for(const room of c.rooms){for(const q of room.rects){
   box([q.w,.22,q.h],point(q.x+q.w/2,-.13,q.z+q.h/2),0x293448);
   box([q.w,.055,q.h],point(q.x+q.w/2,-.018,q.z+q.h/2),room.color);
  }
  // Draw names of rooms at the centres of their largest contiguous rectangles.
  if(c.rooms.length>1){const q=room.rects.reduce((a,b)=>b.w*b.h>a.w*a.h?b:a),el=document.createElement('span');el.className='tile-room-name';el.textContent=room.label;labelLayer.append(el);labels.push({el,room,pos:point(q.x+q.w/2,.10,q.z+q.h/2)})}
 }
 for(const wall of c.walls){const len=wall.to-wall.from,mid=(wall.to+wall.from)/2,hgt=wall.outer?.30:.23,cx=wall.axis==='h'?mid:wall.line,cz=wall.axis==='h'?wall.line:mid,thick=wall.outer?.11:.08;
  box(wall.axis==='h'?[len,hgt,thick]:[thick,hgt,len],point(cx,hgt/2,cz),wall.outer?0x354862:0x53607a);
  box(wall.axis==='h'?[len,.035,thick*1.15]:[thick*1.15,.035,len],point(cx,hgt+.005,cz),wall.outer?0xc0def0:0xebedf3);
 }
 const g=new T.BoxGeometry(.947,.075,.947),mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.43,metalness:.06});
 tiler=new T.InstancedMesh(g,mat,c.count);tiler.instanceMatrix.setUsage(T.DynamicDrawUsage);tiler.frustumCulled=false;root.add(tiler);
 const premade=new Set(c.samples.map(x=>x.id));for(const cell of c.cells){const started=premade.has(cell.id);const s=tileState(cell,started?.066:-.4,started?1:0);s.sample=started;apply(s)}
 landed=c.samples.length;flush();resize(true);
 }
 function screen(x,y,z){let v=new T.Vector3(x,y,z).project(camera);return [(v.x+1)*w/2,(1-v.y)*h/2]}
 function updateLabels(){
 const sampleRoom=config.sampleCorner.room, sampleIds=new Set(config.samples.map(c=>c.id));
 for(const l of labels){l.el.classList.toggle('tiny',w<500);l.el.classList.toggle('reveal-name',phase!=='idle');let p=screen(...l.pos),visible=true;
  if(phase==='idle'&&l.room.id===sampleRoom){
   const patches=config.samples.map(c=>{let a=screen(...point(c.x,.1,c.z)),b=screen(...point(c.x+1,.1,c.z+1));return {x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])}});
   const hw=l.el.offsetWidth/2+2,hh=l.el.offsetHeight/2+2;
   const overlaps=q=>patches.some(a=>q[0]+hw>a.x0&&q[0]-hw<a.x1&&q[1]+hh>a.y0&&q[1]-hh<a.y1);
   if(overlaps(p)){const choices=config.cells.filter(c=>c.room===sampleRoom&&!sampleIds.has(c.id)).map(c=>screen(...point(c.x+.5,.1,c.z+.5))).filter(q=>!overlaps(q)&&q[0]-hw>=0&&q[0]+hw<=w&&q[1]-hh>=0&&q[1]+hh<=h).sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1]));if(choices.length)p=choices[0];else visible=false}
  }
  l.el.style.visibility=visible?'visible':'hidden';l.el.style.left=p[0]+'px';l.el.style.top=p[1]+'px';if(phase==='done')l.el.title=l.room.label;
 }
 }
 function polygon(coords,c){ctx.beginPath();coords.forEach(([x,y,z],i)=>{const p=screen(...point(x,y,z));if(!i)ctx.moveTo(...p);else ctx.lineTo(...p)});ctx.closePath();ctx.fillStyle=c;ctx.fill()}
 function cuboid(x,z,wx,wz,y0,y1,c){const x1=x+wx,z1=z+wz;
  polygon([[x,y0,z1],[x1,y0,z1],[x1,y1,z1],[x,y1,z1]],css(c,.57));
  polygon([[x,y0,z],[x,y0,z1],[x,y1,z1],[x,y1,z]],css(c,.69));
  polygon([[x,y1,z],[x1,y1,z],[x1,y1,z1],[x,y1,z1]],css(c,1.04));
 }
 function fallbackDraw(){ctx.setTransform(pix,0,0,pix,0,0);ctx.clearRect(0,0,w,h);
  for(const room of config.rooms)for(const q of room.rects){cuboid(q.x,q.z,q.w,q.h,-.26,-.04,0x28394d);polygon([[q.x,.01,q.z],[q.x+q.w,.01,q.z],[q.x+q.w,.01,q.z+q.h],[q.x,.01,q.z+q.h]],css(room.color,.89))}
  for(const st of states){if(!st||!st.scale)continue;const {cell,y,scale,brightness,sample}=st,x=cell.x+(1-.947*scale)/2,z=cell.z+(1-.947*scale)/2,c=sample?0x6ef3fc:config.rooms[cell.room].tileColor;const b=brightness>0?Math.round(c+(0xf3ffad-c)*brightness):c;cuboid(x,z,.947*scale,.947*scale,y-.036,y+.036,b)}
  let walls=config.walls.slice().sort((a,b)=>(a.axis==='h'?a.line:(a.from+a.to)/2)-(b.axis==='h'?b.line:(b.from+b.to)/2));
  for(const l of walls){const len=l.to-l.from,thick=l.outer?.11:.08,hgt=l.outer?.30:.23,x=l.axis==='h'?l.from:l.line-thick/2,z=l.axis==='h'?l.line-thick/2:l.from,wx=l.axis==='h'?len:thick,wz=l.axis==='h'?thick:len;cuboid(x,z,wx,wz,0,hgt,l.outer?0x435975:0x6b7488);polygon([[x,hgt+.01,z],[x+wx,hgt+.01,z],[x+wx,hgt+.01,z+wz],[x,hgt+.01,z+wz]],css(l.outer?0xc0def0:0xebedf3))}
 }
 function reset(){if(!config)return;phase='idle';onCount=onEnd=null;landed=config.samples.length;for(const c of config.fill){const s=states[c.id-1];s.y=-.4;s.scale=0;s.brightness=0;apply(s)}flush()}
 function reveal(countCb,endCb){if(!config)return;reset();phase='filling';start=performance.now();launch=0;revealItems=config.fill;onCount=countCb;onEnd=endCb;onCount?.(landed,'Already placed');dirty=true}
 function update(now){
  if(!config)return;
  if(phase==='filling'){
   const interval=reduced?22:Math.max(42,Math.min(185,6200/revealItems.length)),flight=reduced?100:320;
   // Sequential launch times and independent settle times keep the counter exactly synchronized.
   const elapsed=now-start;const launched=Math.min(revealItems.length,Math.max(0,Math.floor(elapsed/interval)+1));
   for(let i=launch;i<launched;i++){const c=revealItems[i],s=states[c.id-1];s.scale=.36;s.y=.66;s.brightness=.8;s.launch=i*interval;apply(s)}launch=launched;
   const targetLanded=Math.min(launched,Math.max(0,Math.floor((elapsed-flight)/interval)+1));
   const old=landed-config.samples.length;
   for(let i=old;i<launch;i++){const c=revealItems[i],s=states[c.id-1],t=easing((elapsed-s.launch)/flight);s.y=.066+(1-t)*.60;s.scale=.36+.64*t;s.brightness=.8*(1-t);if(t===1){s.y=.066;s.scale=1;s.brightness=0}apply(s)}
   for(let i=old;i<targetLanded;i++){landed++;const c=revealItems[i];onCount?.(landed,config.rooms[c.room].label)}
   flush();if(landed===config.count){phase='done';let cb=onEnd;onEnd=onCount=null;cb?.()}
  }
 }
 function frame(now){raf=requestAnimationFrame(frame);if(!config||!w||!h)return;update(now);if(!dirty)return;dirty=false;if(renderer)renderer.render(scene,camera);else if(ctx)fallbackDraw();updateLabels()}
 raf=requestAnimationFrame(frame);
 return{setModel,reveal,reset,get fallback(){return !renderer},dispose(){cancelAnimationFrame(raf);observer.disconnect();free();renderer?.dispose();labelLayer.remove()}}
}
