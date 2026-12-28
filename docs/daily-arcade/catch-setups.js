// Themed structures remain outside the active collision path; the release gate,
// catcher walls, bumpers and platform retain their shared deterministic physics.
export function catchSetup(c){
 const d=c.scene;if(!d.setup)return [];const {stageX:X,stageZ:Z,source:S}=c,x=S.x,z=S.z,y=S.y,w=S.width,h=S.depth,H=y+1.05,l=-X+.75,r=X-.75,k=-Z+.72,A=d.accent,M=d.structure,G=d.glass,D=0x273045,L=0xf5e7d3;
 let a=[],B=(sx,sy,sz,px,py,pz,color=M,rot=[0,0,0])=>a.push({kind:'box',size:[sx,sy,sz],pos:[px,py,pz],color,rot}),C=(rad,len,px,py,pz,color=M,rot=[0,0,0])=>a.push({kind:'cylinder',size:[rad,len],pos:[px,py,pz],color,rot}),R=(rad,th,px,py,pz,color=A,rot=[Math.PI/2,0,0])=>a.push({kind:'torus',size:[rad,th],pos:[px,py,pz],color,rot}),P=(p,q,rad=.09,color=M)=>a.push({kind:'beam',a:p,b:q,r:rad,color}),Sph=(sx,sy,sz,px,py,pz,color=A)=>a.push({kind:'sphere',size:[sx,sy,sz],pos:[px,py,pz],color,rot:[0,0,0]});
 const posts=(ww=.24)=>{for(let px of [l,r]){B(ww,H,ww,px,H/2,k);B(.6,.16,.6,px,.08,k,D);P([px,H,k],[px,H,z],.10);P([px,H,z],[x+(px<0?-1:1)*w/2,H,z],.10)}};
 const suspension=(rad=.025)=>{for(let i of [-1,1])for(let j of [-1,1])P([x+i*w*.45,H,z],[x+i*w/2,y+.56,z+j*h/2],rad,A)};
 const upright=(cx,cz,ww=.2)=>{B(ww,H,ww,cx,H/2,cz,M);B(.48,.15,.48,cx,.075,cz,D)};
 switch(d.setup){
 case 'oven':
  posts(.34);B(2*X-1,.32,.70,0,H+.18,k,A);B(w+.7,.32,.43,x,H+.18,z,M);for(let q of [-1,1]){B(.36,.84,h+.35,x+q*(w/2+.17),y+.5,z,M);C(.12,.08,x+q*w*.35,H+.2,z+.31,L,[Math.PI/2,0,0])}B(3.1,.75,1.05,0,.38,k,M);for(let q=-1;q<=1;q++)R(.34,.045,q*.90,.775,k,D);break;
 case 'espresso':
  posts(.39);B(2*X-1.0,.47,.80,0,H+.15,k,M);B(w+.4,.43,1.15,x,H+.12,z-.20,A);for(let q of [-1,1]){C(.13,.51,x+q*w*.32,H-.40,z,G);B(.22,.22,.18,x+q*.65,H+.18,z+.42,D)}B(2.8,.72,.95,0,.36,k,M);for(let q=-1;q<=1;q++){C(.21,.28,q*.65,.88,k+.10,L);R(.14,.035,q*.65+.22,.88,k+.10,A,[0,0,0])}break;
 case 'shelves':
  upright(l,k,.32);upright(r,k,.32);for(let level=.5;level<H-.3;level+=1.2){B(2*X-1.2,.16,.63,0,level,k,M);for(let q=-2;q<=2;q++){let col=d.colors[(q+7)%d.colors.length];B(.22,.54,.30,q*.48,level+.35,k,col,[0,0,q===1?.1:0]);B(.105,.05,.025,q*.48,level+.42,k+.17,L)}}P([l,H,k],[r,H,k],.11);P([0,H,k],[x,H,z],.11);suspension();break;
 case 'lift':
  for(let px of [l,r]){upright(px,k,.36);B(.56,.28,.78,px,H-.5,k,A);for(let yy=1;yy<H-1;yy+=1.2){P([px-.26,yy,k],[px+.26,yy+.8,k],.06,A)}}for(let px of [l,r])P([px,H-.4,k],[px,H-.4,z],.16);B(w+.4,.25,.36,x,H-.4,z,M);for(let zz of [-h/2,h/2])B(w+.8,.15,.24,x,y-.19,z+zz,G);for(let q=-1;q<=1;q++)B(.25,.04,.40,q*.6,.025,k,A,[0,.6,0]);break;
 case 'greenhouse':
  posts(.16);for(let px of [l,r])P([px,H,k],[0,H+.65,k],.085,G);P([0,H+.65,k],[x,H+.65,z],.075,G);for(let q of [-1,1])P([x,H+.65,z],[x+q*w/2,H,z],.075,G);suspension();for(let q of [-1,1]){C(.26,.44,q*(X-.95),.22,k+.4,M);Sph(.44,.55,.44,q*(X-.95),.73,k+.4,0x74b365);Sph(.37,.40,.35,q*(X-.95)+.25,1.02,k+.4,0x9bc47a)}break;
 case 'hut':
  posts(.26);for(let q of [-1,1])P([x+q*(w/2+.22),H,z],[x,H+.58,z],.10,A);for(let q=0;q<8;q++){let xx=x-w/2+q*w/7;B(.12,.09,h*.88,xx,H+.14,z,q%2?L:A,[0,0,0])}for(let q of [-1,1]){B(.47,.64,.47,q*(X-.87),.32,k,M);B(.44,.06,.44,q*(X-.87),.68,k,A)}break;
 case 'tent':
  for(let px of [l,r])P([px,0,k],[0,H+.72,k],.115,M);P([0,H+.72,k],[x,H+.72,z],.12,A);for(let q of [-1,1])P([x,H+.72,z],[x+q*w/2,y+.65,z],.06,A);suspension();for(let q of [-1,1])P([q*(X-1.0),.08,k],[q*(X-1.6),1.50,k],.10,A);B(2.0,.12,.85,0,.06,k,M);break;
 case 'stage':
  posts(.28);for(let px of [l,r])for(let level=.6;level<H;level+=.8)P([px-.18,level,k],[px+.18,level+.65,k],.06,A);B(w+.8,.24,.32,x,H+.10,z,M);for(let q=-2;q<=2;q++){C(.21,.35,x+q*w*.20,H-.15,z-.2,A,[Math.PI/5,0,0]);R(.18,.03,x+q*w*.20,H-.30,z-.2,L)}B(2.0,.28,1.0,0,.14,k,D);for(let q of [-1,1])B(.64,.82,.56,q*1.38,.41,k,D);suspension();break;
 case 'scaffold':
  for(let px of [l,r]){upright(px,k,.22);upright(px,k+.65,.22);for(let level=.5;level<H;level+=1){P([px,level,k],[px,level+.75,k+.65],.055,A);P([px,level,k],[px,level,k+.65],.055,M)}}P([l,H,k],[r,H,k],.17,M);P([0,H,k],[x,H,z],.17,A);suspension();for(let i=-2;i<=2;i++)B(.18,.045,.40,i*.35,.025,k,A,[0,.6,0]);break;
 case 'desk':
  posts(.37);B(2*X-1.45,.19,.74,0,H-.2,k,M);B(w+.30,.19,.38,x,H-.2,z,A);B(2.7,1.45,.12,0,1.25,k,D);for(let i=0;i<4;i++)B(1.5,.035,.026,-.15,.82+i*.22,k+.073,L);B(3.4,.16,.90,0,.60,k,M);for(let q of [-1,1])B(.12,.60,.14,q*1.48,.30,k,M);suspension();break;
 case 'clothesline':
  C(.16,H+.4,l,(H+.4)/2,k,M);C(.16,H+.4,r,(H+.4)/2,k,M);P([l,H+.32,k],[r,H+.32,k],.05,A);P([l,H+.32,k],[x-w/2,H+.32,z],.04,A);P([r,H+.32,k],[x+w/2,H+.32,z],.04,A);suspension();for(let q of [-1,1]){B(.85,.92,.82,q*.60,.46,k,L);R(.26,.065,q*.60,.48,k+.425,M,[0,0,0]);B(.20,.08,.04,q*.60,.80,k+.43,D)}break;
 case 'aquarium':
  posts(.18);B(w+.45,.16,.23,x,H+.1,z,A);for(let q of [-1,1]){P([x+q*w/2,H,z],[x+q*w/2,y+.4,z-h/2],.045,G);P([x+q*w/2,H,z],[x+q*w/2,y+.4,z+h/2],.045,G);for(let j=0;j<4;j++)R(.12+j*.025,.025,q*(X-1),.5+j*.43,k,G,[0,0,0])}B(2.4,.38,.92,0,.19,k,M);for(let q=-2;q<=2;q++)P([q*.35,.38,k],[q*.45,.8+Math.abs(q)*.12,k],.035,0x65bb8d);break;
 case 'sorter':
  posts(.30);for(let yy=1.0;yy<H;yy+=1.15){B(2*X-1.4,.13,.62,0,yy,k,M);for(let q=-2;q<=2;q++){B(.07,.48,.56,q*.60,yy+.28,k,A);B(.31,.20,.02,q*.60+.30,yy+.32,k+.30,L)}}P([l,H,k],[r,H,k],.11);P([0,H,k],[x,H,z],.11);suspension();break;
 case 'rack':
  posts(.20);P([l,H+.2,k],[r,H+.2,k],.12,G);P([0,H+.2,k],[x,H+.2,z],.12,G);for(let q=-2;q<=2;q++){R(.16,.04,x+q*w*.17,H-.2,z,A,[0,0,0]);P([x+q*w*.17,H+.2,z],[x+q*w*.17,H-.05,z],.04,G)}B(3.2,.70,.85,0,.35,k,M);for(let q of [-1,1])R(.27,.055,q*.75,.72,k,D);suspension();break
 }
 return a;
}
