/* Secret skiny: canvas animacie (Srdce Vianoc + Polnocny zazrak) */
(function(){
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);
function hsl(h,s,l,a){return `hsla(${h},${s}%,${l}%,${a})`}
/* predkreslene svetelne "sprity" */
function sprite(size,stops){const c=document.createElement("canvas");c.width=c.height=size;const g=c.getContext("2d"),r=size/2,gr=g.createRadialGradient(r,r,0,r,r,r);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,size,size);return c}
const SOFT=sprite(64,[[0,"rgba(255,255,255,1)"],[.25,"rgba(255,255,255,.55)"],[1,"rgba(255,255,255,0)"]]);
const tintCache=new Map();
function tinted(hue,light){const k=(Math.round(hue/6)*6)+"_"+light;let c=tintCache.get(k);if(c)return c;c=sprite(64,[[0,hsl(hue,100,96,1)],[.22,hsl(hue,100,light,.8)],[.55,hsl(hue,100,light-10,.25)],[1,hsl(hue,100,light-20,0)]]);tintCache.set(k,c);return c}
function flakePath(g,r){g.beginPath();for(let a=0;a<6;a++){const t=a*TAU/6;g.moveTo(0,0);g.lineTo(Math.cos(t)*r,Math.sin(t)*r);for(const s of[.55]){const bx=Math.cos(t)*r*s,by=Math.sin(t)*r*s;for(const b of[.6,-.6]){g.moveTo(bx,by);g.lineTo(bx+Math.cos(t+b)*r*.32,by+Math.sin(t+b)*r*.32)}}}g.stroke()}
function star4(g,r1,r2,rot){g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4+rot,r=k%2?r2:r1;const x=Math.cos(a)*r,y=Math.sin(a)*r;k?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}

/* fraktalovy sum (textura), tileovatelny zvisle */
function makeNoise(w,h,cell,oct,seed){let sd=seed||1;const R=()=>((sd=(sd*16807)%2147483647)/2147483647);
 const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d"),img=g.createImageData(w,h),acc=new Float32Array(w*h);let amp=1,tot=0;
 for(let o=0;o<oct;o++){const cs=Math.max(2,cell>>o),gw=Math.ceil(w/cs)+1,gh=Math.ceil(h/cs);const grid=new Float32Array(gw*gh).map(()=>R());
  for(let y=0;y<h;y++){const gy=y/cs,y0=Math.floor(gy),fy=gy-y0,sy=fy*fy*(3-2*fy),r0=(y0%gh)*gw,r1=((y0+1)%gh)*gw;
   for(let x=0;x<w;x++){const gx=x/cs,x0=Math.floor(gx),fx=gx-x0,sx=fx*fx*(3-2*fx);
    const a=grid[r0+x0]+(grid[r0+x0+1]-grid[r0+x0])*sx,b=grid[r1+x0]+(grid[r1+x0+1]-grid[r1+x0])*sx;acc[y*w+x]+=(a+(b-a)*sy)*amp}}
  tot+=amp;amp*=.5}
 for(let i=0;i<w*h;i++){const v=Math.pow(acc[i]/tot,2.2);img.data[i*4]=img.data[i*4+1]=img.data[i*4+2]=255;img.data[i*4+3]=Math.min(255,v*420)}
 g.putImageData(img,0,0);return c}
const NZ=makeNoise(96,256,32,4,7),NEB=makeNoise(130,280,64,5,3);
{const g=NEB.getContext("2d");g.globalCompositeOperation="destination-in";g.save();g.translate(65,140);g.scale(1,140/65);const m=g.createRadialGradient(0,0,4,0,0,65);m.addColorStop(0,"rgba(0,0,0,1)");m.addColorStop(.55,"rgba(0,0,0,.75)");m.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=m;g.fillRect(-65,-65,130,130);g.restore()}

/* ============ SRDCE VIANOC: magicky ohen ============ */
const FW=200,FH=230;
const flame={cv:document.createElement("canvas"),sparks:[],embers:[],t:0,bolt:null,wave:0};
flame.cv.width=FW*2;flame.cv.height=FH*2;
/* zivy obrys plamena: profil sirky + vlnenie, ktore rastie k spicke */
function flamePath(g,cx,by,H,W,t,ph,wob){const N=42,L=[],R=[];
 for(let i=0;i<=N;i++){const q=i/N,y=by-q*H;
  const prof=q<.28?.8+.2*Math.sin(q/.28*Math.PI/2):Math.pow(1-(q-.28)/.72,1.25);
  const w=W*prof*(1+.06*Math.sin(t*9+q*7+ph));
  const sway=Math.sin(t*3.1+q*3.2+ph)*wob*q*q*H*.07+Math.sin(t*5.3+q*6+ph*2)*wob*q*H*.025;
  L.push([cx+sway-w,y]);R.push([cx+sway+w,y])}
 const tipx=cx+Math.sin(t*3.1+3.2+ph)*wob*H*.07,tipy=by-H-H*.08-H*.06*Math.sin(t*4+ph);
 g.beginPath();g.moveTo(R[0][0],R[0][1]);
 for(let i=1;i<=N;i++){const p=R[i],q=R[i-1];g.quadraticCurveTo(q[0],q[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}
 g.quadraticCurveTo(R[N][0],R[N][1],tipx,tipy);g.quadraticCurveTo(L[N][0],L[N][1],L[N][0],L[N][1]);
 for(let i=N-1;i>=0;i--){const p=L[i],q=L[i+1];g.quadraticCurveTo(q[0],q[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}
 g.lineTo(L[0][0],L[0][1]);g.bezierCurveTo(L[0][0]+W*.1,by+W*.5,R[0][0]-W*.1,by+W*.5,R[0][0],R[0][1]);g.closePath()}
const XC=[[350,90,52],[45,100,58],[140,75,42],[0,0,100]];/* cervena, zlata, zelena, biela */
function xcol(i,a){const c=XC[((i%4)+4)%4];return hsl(c[0],c[1],c[2],a)}
function bauble(g,x,y,r,hue,light){const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,"#fff");gr.addColorStop(.25,hsl(hue,90,light+15,1));gr.addColorStop(1,hsl(hue,90,light-18,1));g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle="#e2b13c";g.fillRect(x-r*.3,y-r-r*.35,r*.6,r*.4)}
function holly(g,s){g.fillStyle="#15803d";g.strokeStyle="#0b4d24";g.lineWidth=.6;for(const d of[-1,1]){g.save();g.scale(d,1);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(4*s,-3*s,8*s,-1*s,11*s,-3*s);g.lineTo(10*s,0);g.lineTo(12*s,2*s);g.bezierCurveTo(8*s,4*s,4*s,3*s,0,0);g.fill();g.stroke();g.restore()}
 for(const [bx,by] of[[-1.6,-1.2],[1.4,-1.6],[0,.4]]){g.fillStyle="#e11d48";g.beginPath();g.arc(bx*s,by*s,1.9*s,0,TAU);g.fill();g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.arc(bx*s-.5*s,by*s-.6*s,.6*s,0,TAU);g.fill()}}
function star5(g,r1,r2){g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?r2:r1;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath()}
function flameStep(dt){const F=flame,g=F.cv.getContext("2d");F.t+=dt;const t=F.t;
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,FW,FH);
 const cx=FW/2,by=FH*.8,H=124,W=38,ph4=t*.5,pulse=1+Math.sin(t*2.6)*.06;
 // tepla ziara za ohnom (strieda cervenu, zlatu, zelenu)
 g.globalCompositeOperation="lighter";
 g.globalAlpha=.32;g.drawImage(tinted(45,55),cx-105*pulse,by-165*pulse,210*pulse,210*pulse);
 g.globalAlpha=.22;g.drawImage(tinted(350,50),cx-120,by-130,110,140);g.drawImage(tinted(140,45),cx+10,by-130,110,140);
 // zlate luce
 g.save();g.translate(cx,by-58);g.rotate(t*.25);
 for(let k=0;k<16;k++){g.rotate(TAU/16);const L=(k%2?60:96)*(1+.14*Math.sin(t*2.4+k));const gr=g.createLinearGradient(0,0,0,-L);gr.addColorStop(0,"rgba(255,226,140,.55)");gr.addColorStop(1,"rgba(255,226,140,0)");g.fillStyle=gr;g.globalAlpha=.3+.25*Math.sin(t*3+k);g.beginPath();g.moveTo(-2.4,0);g.lineTo(0,-L);g.lineTo(2.4,0);g.fill()}
 g.restore();
 g.globalCompositeOperation="source-over";g.globalAlpha=1;
 // vianocny veniec pod ohnom (v perspektive) s rotujucimi vlockami
 g.save();g.translate(cx,by+6);g.scale(1,.32);
 g.strokeStyle="rgba(255,211,90,.9)";g.shadowColor="#ffd35a";g.shadowBlur=12;g.lineWidth=2.2;g.beginPath();g.arc(0,0,72,0,TAU);g.stroke();g.lineWidth=1;g.beginPath();g.arc(0,0,58,0,TAU);g.stroke();g.shadowBlur=0;
 g.rotate(t*.5);for(let k=0;k<14;k++){g.save();g.rotate(k*TAU/14);g.translate(65,0);g.rotate(Math.PI/2);holly(g,1.15);g.restore()}
 g.rotate(-t*1.2);g.strokeStyle="#fff";g.lineCap="round";for(let k=0;k<8;k++){g.save();g.rotate(k*TAU/8);g.translate(84,0);g.rotate(t*2);g.lineWidth=1.3;g.globalAlpha=.85;flakePath(g,4.5);g.restore()}
 g.restore();
 // zlata razova vlna
 F.wave=(F.wave+dt)%2.6;{const k=F.wave/2.6,r=14+k*95;g.save();g.translate(cx,by-42);g.globalCompositeOperation="lighter";g.globalAlpha=(1-k)*.65;g.lineWidth=3*(1-k)+.5;g.strokeStyle="#ffd35a";g.shadowColor="#ffd35a";g.shadowBlur=14;g.beginPath();g.ellipse(0,0,r,r*.92,0,0,TAU);g.stroke();g.restore()}
 g.globalCompositeOperation="source-over";g.globalAlpha=1;
 // bocne jazyky: cerveny a zeleny
 for(const [dx,sc,ph,ci] of [[-23,.62,2.1,0],[23,.58,4.2,2]]){g.save();flamePath(g,cx+dx,by-2,H*sc,W*.56,t*1.15,ph,1.4);const tg=g.createLinearGradient(0,by,0,by-H*sc);tg.addColorStop(0,xcol(ci,.95));tg.addColorStop(.7,xcol(ci,.75));tg.addColorStop(1,"rgba(255,240,200,.25)");g.fillStyle=tg;g.shadowColor=xcol(ci,1);g.shadowBlur=18;g.fill();g.restore()}
 // hlavny plamen: okraj sa preliva cervena -> zlata -> zelena
 g.save();flamePath(g,cx,by,H,W,t,0,1);
 let gr=g.createLinearGradient(cx-W,by,cx+W,by-H);const sh=(t*.35)%1;
 for(let k=0;k<=8;k++){gr.addColorStop(k/8,xcol(Math.floor(k+sh*8)%3,1))}
 g.shadowColor="#ffcf6b";g.shadowBlur=28;g.fillStyle=gr;g.fill();g.restore();
 // vnutro: tepla zlata magia s texturou
 g.save();flamePath(g,cx,by+2,H*.86,W*.8,t,1.7,.85);g.clip();
 gr=g.createLinearGradient(0,by,0,by-H);gr.addColorStop(0,"#9f1239");gr.addColorStop(.3,"#f97316");gr.addColorStop(.6,"#ffd35a");gr.addColorStop(1,"#fff7d6");
 g.fillStyle=gr;g.fillRect(0,0,FW,FH);
 g.globalCompositeOperation="lighter";
 for(let L=0;L<3;L++){const sp=[26,44,70][L],off=(t*sp)%256;g.globalAlpha=[.38,.3,.22][L];
  for(let y=by-H-10;y<by+10;y+=2){const sy=((y-(by-H)+off+L*80)%256+256)%256,dx=Math.sin(y*.07+t*(2+L))*(3+L*2);g.drawImage(NZ,0,sy,96,2,cx-W-8+dx,y,W*2+16,2.2)}}
 for(let k=0;k<4;k++){const y=by-((t*60+k*40)%(H+40));const lg=g.createLinearGradient(0,y-16,0,y+16);lg.addColorStop(0,"rgba(255,255,255,0)");lg.addColorStop(.5,"rgba(255,248,220,.35)");lg.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=lg;g.globalAlpha=1;g.fillRect(0,y-16,FW,32)}
 g.restore();
 // jadro
 g.save();flamePath(g,cx,by,H*.4,W*.38,t,3.1,.6);g.fillStyle="rgba(255,250,235,.85)";g.shadowColor="#fff3c4";g.shadowBlur=16;g.fill();g.restore();
 // zlata vianocna hviezda na spicke
 const tipx=cx+Math.sin(t*3.1+3.2)*H*.07,tipy=by-H-H*.08-H*.06*Math.sin(t*4)-6;
 g.globalCompositeOperation="lighter";g.globalAlpha=.9;const ss=42+Math.sin(t*4)*6;g.drawImage(tinted(48,72),tipx-ss/2,tipy-ss/2,ss,ss);
 g.globalCompositeOperation="source-over";g.save();g.translate(tipx,tipy);g.rotate(Math.sin(t*2)*.15);g.globalAlpha=1;
 g.shadowColor="#ffd35a";g.shadowBlur=14;const sg=g.createLinearGradient(0,-12,0,12);sg.addColorStop(0,"#fff7d6");sg.addColorStop(1,"#e2a92c");g.fillStyle=sg;star5(g,12+Math.sin(t*5)*1.2,5);g.fill();g.restore();
 // zlata girlanda (tinsel) okolo ohna
 g.globalCompositeOperation="lighter";
 for(let i=0;i<54;i++){const q=i/54,a=t*2.2+q*10,y=by+4-q*H*1.1,r=W*1.3*(1-q*.55),x=cx+Math.cos(a)*r,z=Math.sin(a);
  g.globalAlpha=(z>0?.9:.28)*(1-q*.7)*(.55+.45*Math.sin(t*7+i*1.3));const sz=(z>0?6.5:4)*(1-q*.4);g.drawImage(tinted(i%5?45:0,i%5?72:65),x-sz/2,y-sz/2,sz,sz)}
 // iskry: zlate a biele hviezdicky
 if(Math.random()<.9)F.sparks.push({x:cx+rnd(-W*.5,W*.5),y:by-rnd(20,H*.8),vx:rnd(-1.3,1.3),vy:rnd(-2.6,-1),life:0,max:rnd(40,70),c:Math.random()<.7?45:Math.random()<.5?350:140});
 F.sparks=F.sparks.filter(s=>s.life<s.max);
 for(const s of F.sparks){s.life+=dt*60;s.vy+=.025;s.x+=s.vx*dt*60;s.y+=s.vy*dt*60;const k=s.life/s.max;g.globalAlpha=1-k;const sz=8*(1-k)+2;g.drawImage(tinted(s.c,70),s.x-sz/2,s.y-sz/2,sz,sz);
  if(k<.5){g.save();g.translate(s.x,s.y);g.fillStyle="#fff";star4(g,4*(1-k),.6,0);g.fill();g.restore()}}
 // obiehajuce ozdoby a vlocky (s hlbkou)
 g.globalCompositeOperation="source-over";
 const orb=[["b",350,48],["f"],["b",45,55],["f"],["b",140,40],["f"]];
 orb.map((o,k)=>{const a=t*.85+k*TAU/orb.length;return {o,a,z:Math.sin(a)}}).sort((p,q)=>p.z-q.z).forEach(({o,a,z})=>{const x=cx+Math.cos(a)*78,y=by-60+Math.sin(a)*24,front=z>0;
  g.save();g.globalAlpha=front?1:.45;g.translate(x,y);const sc=front?1:.7;g.scale(sc,sc);
  if(o[0]==="b"){g.rotate(Math.sin(t*2+a)*.3);g.shadowColor=hsl(o[1],100,60,1);g.shadowBlur=10;bauble(g,0,0,6,o[1],o[2])}else{g.rotate(t*1.5+a);g.strokeStyle="#fff";g.lineCap="round";g.lineWidth=1.7;g.shadowColor="#bfe9ff";g.shadowBlur=8;flakePath(g,7.5)}
  g.restore()});
 g.globalAlpha=1}

/* ============ ZLATA POLNOC v2 (Secret pozadie) ============ */
const BW=390,BH=844,BS=2;
const bg={cv:document.createElement("canvas"),t:0,snow:[],stat:null,fg:null,tree:null,fw:[],shoot:null,bokeh:[],smoke:[],dust:[]};
bg.cv.width=BW*BS;bg.cv.height=BH*BS;
const R2=(()=>{let sd=9;return()=>((sd=(sd*16807)%2147483647)/2147483647)})();
function mkc(){const c=document.createElement("canvas");c.width=BW*BS;c.height=BH*BS;const g=c.getContext("2d");g.setTransform(BS,0,0,BS,0,0);return[c,g]}
function pine(g,x,by,h,dark,snow){const w=h*.42;g.fillStyle=dark;g.fillRect(x-h*.03,by-h*.12,h*.06,h*.12);
 for(let k=0;k<4;k++){const ty=by-h*.1-k*h*.21,tw=w*(1-k*.22),th=h*.34;g.fillStyle=dark;g.beginPath();g.moveTo(x-tw/2,ty);for(let j=1;j<6;j++)g.lineTo(x-tw/2+tw*j/6,ty+(j%2?2.2:0)*h/60);g.lineTo(x+tw/2,ty);g.lineTo(x,ty-th);g.closePath();g.fill();
  if(snow){g.fillStyle=snow;g.beginPath();g.moveTo(x,ty-th);g.lineTo(x+tw*.18,ty-th*.62);g.quadraticCurveTo(x,ty-th*.5,x-tw*.22,ty-th*.6);g.closePath();g.fill();g.beginPath();g.moveTo(x-tw/2,ty);g.quadraticCurveTo(x-tw*.25,ty-h*.05,x,ty-h*.02);g.quadraticCurveTo(x+tw*.2,ty-h*.06,x+tw/2,ty);g.quadraticCurveTo(x,ty+h*.015,x-tw/2,ty);g.fill()}}}
function bgStatic(){const[c,g]=mkc();
 const sky=g.createLinearGradient(0,0,0,BH);sky.addColorStop(0,"#020109");sky.addColorStop(.3,"#0b0a2e");sky.addColorStop(.5,"#1d1b58");sky.addColorStop(.62,"#3a2c6e");sky.addColorStop(.7,"#5a3a72");sky.addColorStop(.78,"#1c1d48");sky.addColorStop(1,"#0a0b1c");g.fillStyle=sky;g.fillRect(0,0,BW,BH);
 g.globalCompositeOperation="lighter";for(const [x,y,w,h,hue,a] of [[-90,40,360,440,285,.38],[140,90,330,400,195,.32],[40,330,300,220,330,.18]]){const t2=document.createElement("canvas");t2.width=130;t2.height=280;const q=t2.getContext("2d");q.drawImage(NEB,0,0);q.globalCompositeOperation="source-in";q.fillStyle=hsl(hue,80,55,1);q.fillRect(0,0,130,280);g.globalAlpha=a;g.drawImage(t2,x,y,w,h)}
 // mliecna draha
 g.globalCompositeOperation="lighter";for(let i=0;i<700;i++){const u=Math.random(),x=-20+u*430,y=40+u*300+(Math.random()+Math.random()-1)*55;g.globalAlpha=rnd(.1,.6);g.fillStyle=Math.random()<.2?"#ffe7c4":"#dfe8ff";g.fillRect(x,y,rnd(.4,1),rnd(.4,1))}
 for(let i=0;i<220;i++){g.globalAlpha=rnd(.2,.9);g.fillStyle="#fff";g.beginPath();g.arc(rnd(0,BW),rnd(0,480),Math.random()<.06?1.3:rnd(.3,.8),0,TAU);g.fill()}
 g.globalCompositeOperation="source-over";g.globalAlpha=1;
 // hory s tienovanim (mesiac sprava)
 const peaks=[[-20,600,60,455,140,600],[70,600,165,420,270,600],[200,600,300,440,410,600],[-40,620,20,500,110,620],[280,620,360,490,440,620]];
 peaks.forEach(([x0,y0,px,py,x1,y1],i)=>{const far=i<3;const gl=g.createLinearGradient(0,py,0,y0);gl.addColorStop(0,far?"#2b3270":"#242a5c");gl.addColorStop(1,"#141838");g.fillStyle=gl;g.beginPath();g.moveTo(x0,y0);g.lineTo(px,py);g.lineTo(px+(x1-px)*.15,y0);g.fill();
  const gr=g.createLinearGradient(0,py,0,y0);gr.addColorStop(0,far?"#5a64a8":"#4a5394");gr.addColorStop(1,"#1a1f48");g.fillStyle=gr;g.beginPath();g.moveTo(px,py);g.lineTo(x1,y1);g.lineTo(px+(x1-px)*.15,y0);g.fill();
  const sh=(y0-py)*.28;g.fillStyle="rgba(236,242,255,.92)";g.beginPath();g.moveTo(px,py);const lx=px-(px-x0)*sh/(y0-py),rx=px+(x1-px)*sh/(y1-py);g.lineTo(rx,py+sh);g.lineTo(px+(rx-px)*.6,py+sh*.75);g.lineTo(px+(rx-px)*.3,py+sh*1.05);g.lineTo(px,py+sh*.7);g.lineTo(px-(px-lx)*.4,py+sh*.95);g.lineTo(lx,py+sh);g.closePath();g.fill();
  g.fillStyle="rgba(150,165,220,.5)";g.beginPath();g.moveTo(px,py);g.lineTo(px-(px-lx)*.4,py+sh*.95);g.lineTo(lx,py+sh);g.closePath();g.fill()});
 // horizontny opar
 let hz=g.createLinearGradient(0,560,0,640);hz.addColorStop(0,"rgba(170,140,220,0)");hz.addColorStop(.6,"rgba(170,150,230,.25)");hz.addColorStop(1,"rgba(170,140,220,0)");g.fillStyle=hz;g.fillRect(0,560,BW,80);
 // vzdialeny les
 for(let x=-6;x<BW+6;x+=7+R2()*6)pine(g,x,612+R2()*4,16+R2()*16,"#151a3e","rgba(200,212,245,.55)");
 // hrad na kopci vlavo
 const cx=112;g.fillStyle="#0e1130";g.beginPath();g.moveTo(cx-90,615);g.quadraticCurveTo(cx-10,568,cx+90,615);g.fill();
 const tw=[[cx-44,548,14,70,1.6],[cx-20,520,18,100,1.9],[cx+4,500,16,120,2.2],[cx+26,530,14,90,1.7],[cx+46,552,11,60,1.5]];
 g.fillStyle="#0e1130";g.fillRect(cx-56,566,112,46);for(let i=0;i<14;i++)g.fillRect(cx-56+i*8,561,5,6);
 tw.forEach(([x,y,w,h,k])=>{g.fillStyle="#10143a";g.fillRect(x,y,w,h);g.fillStyle="#1a2050";g.fillRect(x+w*.62,y,w*.38,h);g.fillStyle="#0c0f2c";g.beginPath();g.moveTo(x-3,y);g.lineTo(x+w/2,y-w*k);g.lineTo(x+w+3,y);g.fill();
  g.fillStyle="rgba(235,242,255,.95)";g.beginPath();g.moveTo(x+w/2,y-w*k);g.lineTo(x+w/2+w*.32,y-w*k*.5);g.quadraticCurveTo(x+w/2,y-w*k*.38,x+w/2-w*.3,y-w*k*.5);g.closePath();g.fill();g.fillRect(x-3,y-1.5,w+6,2.2);
  g.strokeStyle="#c9a24a";g.lineWidth=.8;g.beginPath();g.moveTo(x+w/2,y-w*k);g.lineTo(x+w/2,y-w*k-7);g.stroke();g.fillStyle="#e33";g.beginPath();g.moveTo(x+w/2,y-w*k-7);g.lineTo(x+w/2+5,y-w*k-5.5);g.lineTo(x+w/2,y-w*k-4);g.fill()});
 g.fillStyle="#05060f";g.beginPath();g.arc(cx,604,7,Math.PI,0);g.fill();g.fillRect(cx-7,604,14,8);
 // zamrznute jazero
 const lk=g.createLinearGradient(0,615,0,668);lk.addColorStop(0,"#3a4590");lk.addColorStop(.5,"#1d2560");lk.addColorStop(1,"#121839");g.fillStyle=lk;g.beginPath();g.moveTo(0,616);g.lineTo(BW,616);g.lineTo(BW,668);g.lineTo(0,668);g.fill();
 g.strokeStyle="rgba(200,220,255,.12)";g.lineWidth=.6;for(let i=0;i<14;i++){const y=620+i*3.5;g.beginPath();g.moveTo(rnd(0,150),y);g.lineTo(rnd(200,BW),y);g.stroke()}
 // snehovy kopec v popredi
 const hl=g.createLinearGradient(0,660,0,BH);hl.addColorStop(0,"#b8c6ec");hl.addColorStop(.25,"#7383bd");hl.addColorStop(1,"#252c5c");g.fillStyle=hl;g.beginPath();g.moveTo(0,690);g.bezierCurveTo(80,655,170,690,240,672);g.bezierCurveTo(300,658,350,676,BW,664);g.lineTo(BW,BH);g.lineTo(0,BH);g.fill();
 g.fillStyle="rgba(255,255,255,.5)";g.beginPath();g.moveTo(0,690);g.bezierCurveTo(80,655,170,690,240,672);g.bezierCurveTo(300,658,350,676,BW,664);g.lineTo(BW,667);g.bezierCurveTo(350,680,300,662,240,676);g.bezierCurveTo(170,694,80,660,0,694);g.fill();
 // chalupky
 [[28,712,34,22],[74,700,40,26],[132,712,30,20]].forEach(([x,y,w,h])=>{g.fillStyle="#3b2418";g.fillRect(x-w/2,y-h,w,h);g.fillStyle="#2a1810";for(let k=0;k<h;k+=4)g.fillRect(x-w/2,y-h+k,w,.8);
  g.fillStyle="#1d1210";g.fillRect(x+w*.18,y-h-h*.75,5,h*.55);
  g.fillStyle="#221722";g.beginPath();g.moveTo(x-w/2-5,y-h);g.lineTo(x,y-h-h*.75);g.lineTo(x+w/2+5,y-h);g.fill();
  g.fillStyle="#f4f8ff";g.beginPath();g.moveTo(x-w/2-6,y-h+1);g.lineTo(x,y-h-h*.8);g.lineTo(x+w/2+6,y-h+1);g.quadraticCurveTo(x+w*.3,y-h-3,x+w*.1,y-h+2);g.quadraticCurveTo(x-w*.15,y-h-4,x-w*.3,y-h+2);g.quadraticCurveTo(x-w*.42,y-h-2,x-w/2-6,y-h+1);g.fill();
  g.fillStyle="#f4f8ff";g.fillRect(x+w*.18-1,y-h-h*.75-2,7,3);g.fillStyle="#1a0f0a";g.fillRect(x-3,y-9,6,9)});
 [[170,716,26],[198,706,34],[352,700,30],[376,712,22],[12,730,26]].forEach(([x,y,h])=>pine(g,x,y,h,"#0b2a1c","#eef3ff"));
 return c}
function bgTree(){const[c,g]=mkc();const cx=282,by=752,H=200;
 g.fillStyle="#2a160c";g.fillRect(cx-6,by-14,12,16);
 const tiers=7;for(let k=0;k<tiers;k++){const q=k/(tiers-1),ty=by-12-k*(H-30)/tiers,w=96*(1-q*.82),th=H*.24;
  const gr=g.createLinearGradient(cx-w,0,cx+w,0);gr.addColorStop(0,"#06180f");gr.addColorStop(.45,"#0f3a24");gr.addColorStop(.7,"#16573a");gr.addColorStop(1,"#0a2416");g.fillStyle=gr;
  g.beginPath();g.moveTo(cx-w,ty);const n=9;for(let j=1;j<n;j++){g.quadraticCurveTo(cx-w+2*w*(j-.5)/n,ty+5,cx-w+2*w*j/n,ty+(j%2?1:-1))}g.lineTo(cx+w,ty);g.lineTo(cx,ty-th);g.closePath();g.fill();
  g.strokeStyle="rgba(40,120,80,.35)";g.lineWidth=.7;for(let j=0;j<w*.9;j++){const u=R2(),v=R2(),x=cx+(u*2-1)*w*v,y=ty-th*(1-v)+R2()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(u-.5)*6,y+4);g.stroke()}
  g.fillStyle="rgba(240,246,255,.95)";g.beginPath();g.moveTo(cx-w,ty);for(let j=1;j<=9;j++){const x=cx-w+2*w*j/9;g.quadraticCurveTo(x-w/9,ty-4-R2()*3,x,ty+(j%2?.5:-.5))}g.quadraticCurveTo(cx,ty+3,cx-w,ty);g.fill()}
 return c}
function bgFg(){const[c,g]=mkc();
 const branch=(x0,y0,x1,y1,n)=>{g.lineCap="round";const pt=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t+18*Math.sin(t*Math.PI)*.9];
  g.strokeStyle="#1c120a";g.lineWidth=5;g.beginPath();for(let i=0;i<=20;i++){const[x,y]=pt(i/20);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  for(let i=0;i<n*3;i++){const t=R2(),[x,y]=pt(t),s=R2()<.5?-1:1,a=Math.PI/2+s*(.35+R2()*.7)+(R2()-.5)*.3,l=10+R2()*16;const sh=R2();g.strokeStyle=sh>.85?"#2d6e4a":sh>.5?"#174a30":"#0b2a1b";g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.3,y+Math.sin(a)*l*.5,x+Math.cos(a)*l*.55*s,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<n/1.5;i++){const t=i/(n/1.5),[x,y]=pt(t);const w=4+R2()*7;const gr=g.createLinearGradient(0,y-w,0,y+w*.5);gr.addColorStop(0,"#ffffff");gr.addColorStop(1,"#aebfe6");g.fillStyle=gr;g.globalAlpha=.95;g.beginPath();g.ellipse(x+R2()*4,y-3,w,w*.5,0,0,TAU);g.fill();if(R2()<.25){g.beginPath();g.ellipse(x,y+2,1.2,3+R2()*4,0,0,TAU);g.fillStyle="rgba(220,235,255,.8)";g.fill()}}g.globalAlpha=1;
  for(let i=0;i<6;i++){const[x,y]=pt(R2());g.fillStyle="#6b3e1a";g.beginPath();g.ellipse(x,y+8,4,7,R2()-.5,0,TAU);g.fill();g.strokeStyle="#3d220d";g.lineWidth=.6;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x-4,y+3+k*2.5);g.lineTo(x+4,y+4+k*2.5);g.stroke()}}};
 branch(-20,30,230,95,90);branch(180,-10,410,70,80);branch(-20,120,110,150,40);
 const gr=g.createLinearGradient(0,765,0,BH);gr.addColorStop(0,"#eef3ff");gr.addColorStop(.3,"#bccbee");gr.addColorStop(1,"#6575b2");g.fillStyle=gr;g.beginPath();g.moveTo(0,790);g.quadraticCurveTo(110,758,220,778);g.quadraticCurveTo(320,796,390,764);g.lineTo(390,BH);g.lineTo(0,BH);g.fill();
 g.fillStyle="rgba(120,135,200,.35)";g.beginPath();g.moveTo(0,812);g.quadraticCurveTo(140,790,260,815);g.quadraticCurveTo(330,826,390,800);g.lineTo(390,BH);g.lineTo(0,BH);g.fill();
 // darceky v snehu
 [[52,800,22,18,350,45],[82,806,16,14,140,350],[322,796,24,20,45,350],[350,806,15,12,200,45]].forEach(([x,y,w,h,hu,rb])=>{const gg=g.createLinearGradient(x,0,x+w,0);gg.addColorStop(0,hsl(hu,80,30,1));gg.addColorStop(.6,hsl(hu,85,48,1));gg.addColorStop(1,hsl(hu,80,32,1));g.fillStyle=gg;g.fillRect(x,y-h,w,h);g.fillStyle=hsl(rb,95,60,1);g.fillRect(x+w/2-1.6,y-h,3.2,h);g.fillRect(x,y-h*.55,w,3);g.beginPath();g.ellipse(x+w/2-4,y-h-2,4.5,2.6,-.5,0,TAU);g.ellipse(x+w/2+4,y-h-2,4.5,2.6,.5,0,TAU);g.fill();g.fillStyle="#f4f8ff";g.beginPath();g.ellipse(x+w/2,y+1,w*.7,3,0,0,TAU);g.fill()});
 return c}
const ORN=[[60,96,58,350],[118,118,74,45],[176,110,46,140],[262,70,62,350],[320,62,40,45],[30,150,40,45]];
function bgStep(dt){const B=bg,g=B.cv.getContext("2d");B.t+=dt;const t=B.t;if(!B.stat){B.stat=bgStatic();B.fg=bgFg();B.tree=bgTree()}
 g.setTransform(BS,0,0,BS,0,0);g.globalCompositeOperation="source-over";g.globalAlpha=1;g.drawImage(B.stat,0,0,BW,BH);
 g.globalCompositeOperation="lighter";for(let i=0;i<30;i++){const x=(i*97.3)%BW,y=(i*53.7)%470,a=Math.max(0,Math.sin(t*1.8+i*1.3));g.globalAlpha=a;g.drawImage(SOFT,x-4,y-4,8,8);if(i%3===0){g.save();g.translate(x,y);g.fillStyle="#fff";g.globalAlpha=a*.8;star4(g,6*a,.5,0);g.fill();g.restore()}}
 // lune lúče
 g.save();g.translate(306,220);g.rotate(t*.03);for(let i=0;i<14;i++){g.rotate(TAU/14);const gr=g.createLinearGradient(0,0,0,260);gr.addColorStop(0,"rgba(255,240,200,.12)");gr.addColorStop(1,"rgba(255,240,200,0)");g.globalAlpha=.6+.4*Math.sin(t*.7+i*2);g.fillStyle=gr;g.beginPath();g.moveTo(-3,0);g.lineTo(-18,260);g.lineTo(18,260);g.lineTo(3,0);g.fill()}g.restore();
 // polarna ziara (3 pasy)
 for(let band=0;band<3;band++){const yb=215+band*42,amp=30;for(let x=-10;x<BW+10;x+=3){const n=Math.sin(x*.012+t*.45+band)*.6+Math.sin(x*.031-t*.7+band*2)*.4,y=yb+n*amp,h=90+Math.sin(x*.02+t*.6+band)*40;const hue=[140,170,320][band]+Math.sin(x*.01+t*.3)*14;
  const gr=g.createLinearGradient(0,y-h,0,y+10);gr.addColorStop(0,hsl(hue,90,60,0));gr.addColorStop(.75,hsl(hue,95,62,.11));gr.addColorStop(.93,hsl(hue,100,75,.2));gr.addColorStop(1,hsl(hue,100,75,0));g.globalAlpha=1;g.fillStyle=gr;g.fillRect(x,y-h,3.2,h+10)}}
 // mesiac s kratermi a halo
 g.globalAlpha=.55;g.drawImage(tinted(48,75),226,140,160,160);g.globalAlpha=.25+.08*Math.sin(t);g.drawImage(tinted(210,80),186,100,240,240);
 g.globalCompositeOperation="source-over";g.globalAlpha=1;{const mg=g.createRadialGradient(298,212,4,306,220,27);mg.addColorStop(0,"#fffdf3");mg.addColorStop(.7,"#fbefc9");mg.addColorStop(1,"#e9d39c");g.fillStyle=mg;g.beginPath();g.arc(306,220,27,0,TAU);g.fill();g.fillStyle="rgba(190,170,130,.32)";[[297,213,5.5],[314,229,4],[309,206,2.6],[296,228,3],[318,215,2]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()})}
 g.globalCompositeOperation="lighter";
 if(Math.random()<dt*.6){const x=rnd(30,360),y=rnd(110,330),hue=[45,350,140,45,200,290][Math.floor(rnd(0,6))],big=Math.random()<.3;const N=big?70:44;for(let i=0;i<N;i++){const a=i/N*TAU+rnd(-.05,.05),v=rnd(40,big?110:80);B.fw.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:rnd(1.2,1.9),h:i%5===0?45:hue,tr:[]})}g.globalAlpha=.5;g.drawImage(tinted(hue,70),x-60,y-60,120,120)}
 B.fw=B.fw.filter(p=>p.l<p.m);for(const p of B.fw){p.l+=dt;p.vx*=.97;p.vy=p.vy*.97+28*dt;p.tr.push(p.x,p.y);if(p.tr.length>12)p.tr.splice(0,2);p.x+=p.vx*dt;p.y+=p.vy*dt;const k=p.l/p.m,fl=k>.6?(Math.random()<.5?1:.3):1;g.globalAlpha=(1-k)*fl;g.strokeStyle=hsl(p.h,100,70,1);g.lineWidth=1.2;g.beginPath();g.moveTo(p.tr[0],p.tr[1]);for(let j=2;j<p.tr.length;j+=2)g.lineTo(p.tr[j],p.tr[j+1]);g.lineTo(p.x,p.y);g.stroke();g.drawImage(tinted(p.h,75),p.x-3.5,p.y-3.5,7,7)}
 if(!B.shoot&&Math.random()<dt*.35)B.shoot={x:rnd(120,390),y:rnd(40,200),l:0};
 if(B.shoot){const s=B.shoot;s.l+=dt*1.4;const x=s.x-s.l*260,y=s.y+s.l*130,gr=g.createLinearGradient(x,y,x+110,y-55);gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(1,"rgba(160,200,255,0)");g.globalAlpha=Math.sin(Math.min(1,s.l)*Math.PI);g.strokeStyle=gr;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+110,y-55);g.stroke();g.drawImage(SOFT,x-7,y-7,14,14);if(s.l>1)B.shoot=null}
 {const cyc=(t%14)/14;if(cyc<.42){const q=cyc/.42,x=-80+q*560,y=250-Math.sin(q*Math.PI)*80+q*10;g.globalCompositeOperation="source-over";g.globalAlpha=1;g.save();g.translate(x,y);g.rotate(-.12);g.fillStyle="#07081a";
  for(let r=0;r<2;r++){const rx=34+r*24,bob=Math.sin(t*10+r)*1.5;g.beginPath();g.ellipse(rx,bob,9,4.2,0,0,TAU);g.fill();g.fillRect(rx+6,bob-8,2.4,8);g.beginPath();g.ellipse(rx+9,bob-9,3.2,2.4,0,0,TAU);g.fill();g.strokeStyle="#07081a";g.lineWidth=1.2;g.beginPath();g.moveTo(rx+9,bob-11);g.lineTo(rx+7,bob-16);g.moveTo(rx+9,bob-11);g.lineTo(rx+12,bob-16);g.stroke();const leg=Math.sin(t*14+r)*2;g.fillRect(rx-7+leg,bob+2,1.6,6);g.fillRect(rx+5-leg,bob+2,1.6,6);if(r===1){g.fillStyle="#ff3344";g.beginPath();g.arc(rx+12.5,bob-9,1.4,0,TAU);g.fill();g.fillStyle="#07081a"}}
  g.lineWidth=.8;g.beginPath();g.moveTo(12,-2);g.lineTo(28,0);g.stroke();g.beginPath();g.moveTo(-14,-8);g.lineTo(12,-8);g.lineTo(14,4);g.lineTo(-10,4);g.closePath();g.fill();g.lineWidth=1.6;g.beginPath();g.moveTo(-18,7);g.quadraticCurveTo(0,9,16,7);g.quadraticCurveTo(20,6,18,3);g.stroke();g.fillRect(-6,-14,5,7);g.beginPath();g.arc(-3.5,-16,3,0,TAU);g.fill();
  g.globalCompositeOperation="lighter";for(let i=0;i<22;i++){const tx=-18-i*9,ty=5+Math.sin(t*6+i)*3+i*1.2;g.globalAlpha=(1-i/22)*.9;g.drawImage(tinted(i%3?45:0,72),tx-4,ty-4,8,8)}g.restore()}}
 g.globalCompositeOperation="lighter";
 // odraz mesiaca a ziary v jazere
 for(let i=0;i<16;i++){const y=620+i*3,w=(10+i*1.4)*(.7+.3*Math.sin(t*2+i*1.7));g.globalAlpha=.35*(1-i/16);g.fillStyle="#fff3cf";g.fillRect(306-w/2+Math.sin(t*1.5+i)*3,y,w,1.2)}
 for(let i=0;i<8;i++){const x=(i*53+t*6)%BW;g.globalAlpha=.12;g.drawImage(tinted(i%2?150:320,60),x-30,622,60,30)}
 // okna hradu
 [[74,580],[96,560],[96,590],[116,540],[116,575],[136,566],[154,585],[84,600],[140,600],[116,515]].forEach(([x,y],i)=>{g.globalAlpha=.6+.4*Math.sin(t*1.7+i*2);g.drawImage(tinted(40,68),x-7,y-7,14,14);g.fillStyle="#ffd58a";g.fillRect(x-1.3,y-2,2.6,4)});
 // hmla
 for(let i=0;i<5;i++){const x=((i*120+t*(8+i*2))%(BW+260))-130,y=[600,612,690,700,640][i];g.globalAlpha=.16;g.drawImage(tinted(230,85),x,y-26,260,52)}
 // okna chalup + dym
 [[22,700],[34,700],[66,686],[82,686],[128,702]].forEach(([x,y],i)=>{g.globalAlpha=.75+.25*Math.sin(t*3+i*1.3);g.drawImage(tinted(35,65),x-9,y-9,18,18);g.globalCompositeOperation="source-over";g.globalAlpha=1;g.fillStyle="#ffc76a";g.fillRect(x-3,y-3,6,6);g.fillStyle="#3b2418";g.fillRect(x-.4,y-3,.8,6);g.fillRect(x-3,y-.4,6,.8);g.globalCompositeOperation="lighter"});
 if(Math.random()<dt*9){const ch=[[34,673],[85,654],[136,690]][Math.floor(rnd(0,3))];B.smoke.push({x:ch[0]+2,y:ch[1],l:0,m:rnd(3,5)})}
 g.globalCompositeOperation="source-over";B.smoke=B.smoke.filter(p=>p.l<p.m);for(const p of B.smoke){p.l+=dt;p.y-=9*dt;p.x+=(4+Math.sin(p.l*2)*4)*dt;const k=p.l/p.m,r=3+k*14;g.globalAlpha=.22*(1-k)*Math.min(1,p.l*3);g.drawImage(tinted(230,82),p.x-r,p.y-r,r*2,r*2)}
 // velky stromcek
 {const cx=282,by=752,H=200,top=by-12-6*(H-30)/7-H*.24;g.globalCompositeOperation="lighter";g.globalAlpha=.35+.1*Math.sin(t*1.4);g.drawImage(tinted(45,62),cx-150,top-40,300,300);
  g.globalCompositeOperation="source-over";g.globalAlpha=1;g.drawImage(B.tree,0,0,BW,BH);
  const lights=[[3.2,0,45,64],[3.2,Math.PI,350,60],[3.2,Math.PI/2,140,62],[3.2,Math.PI*1.5,200,66]];
  for(const [turns,off,hue,L] of lights){const N=46;for(let i=1;i<N;i++){const q=i/N,y=top+10+q*(by-12-top-10),hw=8+q*86,a=q*turns*TAU+off+t*.6,d=Math.cos(a),x=cx+Math.sin(a)*hw*.92;const tw=.6+.4*Math.sin(t*4+i*2.3+off*3);
   if(d<-.2){g.globalCompositeOperation="source-over";g.globalAlpha=.35;g.fillStyle=hsl(hue,80,40,1);g.beginPath();g.arc(x,y,1.2,0,TAU);g.fill()}else{g.globalCompositeOperation="lighter";g.globalAlpha=tw*(.5+d*.5);g.drawImage(tinted(hue,L),x-8,y-8,16,16);g.fillStyle=hsl(hue,100,88,1);g.beginPath();g.arc(x,y,1.8,0,TAU);g.fill()}}}
  // gule na stromceku (3D rotacia)
  for(let i=0;i<22;i++){const q=.15+((i*.618)%1)*.8,y=top+10+q*(by-12-top-10),hw=8+q*86,a=i*2.4+t*.6,d=Math.cos(a);if(d<0)continue;const x=cx+Math.sin(a)*hw*.8;g.globalCompositeOperation="source-over";g.globalAlpha=Math.min(1,d*2);bauble(g,x,y+3,3.2+q*2,[350,45,140,200][i%4],[48,55,42,55][i%4]);g.globalCompositeOperation="lighter";g.globalAlpha=d*.7;g.fillStyle="#fff";g.beginPath();g.arc(x-1,y+1.5,.9,0,TAU);g.fill()}
  // zlaty prach stupa
  if(Math.random()<dt*25)B.dust.push({a:rnd(0,TAU),q:1,l:0});B.dust=B.dust.filter(p=>p.q>0);for(const p of B.dust){p.q-=dt*.22;p.a+=dt*2.2;const y=top+10+p.q*(by-12-top-10),hw=(8+p.q*86)*1.05,d=Math.cos(p.a),x=cx+Math.sin(p.a)*hw;g.globalCompositeOperation="lighter";g.globalAlpha=d>0?.9:.25;g.drawImage(tinted(45,72),x-4,y-4,8,8)}
  // hviezda navrchu
  const sy=top+2,pl=1+.08*Math.sin(t*3);g.save();g.translate(cx,sy);g.globalCompositeOperation="lighter";g.globalAlpha=.8;g.drawImage(tinted(48,72),-40*pl,-40*pl,80*pl,80*pl);g.rotate(t*.4);for(let i=0;i<12;i++){g.rotate(TAU/12);const L=(i%2?26:44)*pl;const gr=g.createLinearGradient(0,0,0,-L);gr.addColorStop(0,"rgba(255,226,140,.8)");gr.addColorStop(1,"rgba(255,226,140,0)");g.fillStyle=gr;g.beginPath();g.moveTo(-1.6,0);g.lineTo(0,-L);g.lineTo(1.6,0);g.fill()}g.rotate(-t*.4-TAU);
   g.globalCompositeOperation="source-over";g.globalAlpha=1;g.scale(Math.cos(t*1.2)*.25+.85,1);const sg=g.createLinearGradient(-10,-10,10,10);sg.addColorStop(0,"#fff6c8");sg.addColorStop(.5,"#ffcc3a");sg.addColorStop(1,"#b77a0c");g.fillStyle=sg;star5(g,13*pl,5.5*pl);g.fill();g.strokeStyle="#fff3b0";g.lineWidth=.8;g.stroke();g.restore()}
 // bokeh
 g.globalCompositeOperation="lighter";if(!B.bokeh.length)for(let i=0;i<16;i++)B.bokeh.push({x:rnd(0,BW),y:rnd(200,BH),r:rnd(14,36),v:rnd(4,10),h:[45,350,140,45][i%4],ph:rnd(0,TAU)});
 for(const k of B.bokeh){k.y-=k.v*dt;if(k.y<120){k.y=BH+30;k.x=rnd(0,BW)}g.globalAlpha=.14+.09*Math.sin(t+k.ph);g.drawImage(tinted(k.h,60),k.x+Math.sin(t*.4+k.ph)*12-k.r,k.y-k.r,k.r*2,k.r*2)}
 g.globalCompositeOperation="source-over";g.globalAlpha=1;g.drawImage(B.fg,0,0,BW,BH);
 ORN.forEach(([x,y,len,hue],i)=>{const sw=Math.sin(t*1.3+i*1.1)*.16,bx=x+Math.sin(sw)*len,byy=y+Math.cos(sw)*len;g.strokeStyle="rgba(230,200,120,.8)";g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(bx,byy-9);g.stroke();
  g.save();g.translate(bx,byy);g.rotate(-sw);g.shadowColor=hsl(hue,100,60,1);g.shadowBlur=14;bauble(g,0,0,i%2?9:11,hue,hue===45?55:48);g.shadowBlur=0;
  g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=.8;g.beginPath();g.ellipse(0,0,i%2?9:11,3,0,0,Math.PI);g.stroke();
  g.globalCompositeOperation="lighter";g.globalAlpha=.5+.5*Math.sin(t*2+i);g.fillStyle="#fff";g.translate(-3,-4);star4(g,5,.7,0);g.fill();g.globalCompositeOperation="source-over";g.globalAlpha=1;g.restore()});
 g.globalCompositeOperation="lighter";for(let i=0;i<22;i++){const q=i/21,x=-10+q*410,y=40+Math.sin(q*Math.PI*1.6)*42+q*30;const hue=[45,350,140,200][i%4],on=.55+.45*Math.sin(t*3+i*1.9);g.globalAlpha=on;g.drawImage(tinted(hue,66),x-11,y-11,22,22);g.fillStyle=hsl(hue,100,85,1);g.beginPath();g.arc(x,y,2.2,0,TAU);g.fill()}
 for(let i=0;i<26;i++){const x=(i*61.7)%BW,y=775+((i*37)%65),a=Math.max(0,Math.sin(t*2.4+i*2.7));g.globalAlpha=a;g.save();g.translate(x,y);g.fillStyle="#fff";star4(g,5*a,.6,0);g.fill();g.restore()}
 g.globalCompositeOperation="source-over";
 if(!B.snow.length)for(let i=0;i<150;i++){const L=i<85?0:i<128?1:2;B.snow.push({x:rnd(0,BW),y:rnd(0,BH),L,r:[rnd(.6,1.3),rnd(1.6,2.6),rnd(4,7)][L],v:[18,32,55][L]*rnd(.8,1.2),ph:rnd(0,TAU)})}
 for(const f of B.snow){f.y+=f.v*dt;f.x+=Math.sin(t*.8+f.ph)*f.v*.012;if(f.y>BH+10){f.y=-10;f.x=rnd(0,BW)}g.globalAlpha=[.8,.65,.3][f.L];if(f.L===2)g.drawImage(SOFT,f.x-f.r*1.6,f.y-f.r*1.6,f.r*3.2,f.r*3.2);else{g.fillStyle="#fff";g.beginPath();g.arc(f.x,f.y,f.r,0,TAU);g.fill()}}
 g.globalAlpha=1;const vg=g.createRadialGradient(BW/2,BH*.45,BH*.3,BW/2,BH*.45,BH*.78);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.42)");g.fillStyle=vg;g.fillRect(0,0,BW,BH)}

/* ============ STEDROVECERNY BOX ============ */
const XW=320,XH=350;
const box={cv:document.createElement("canvas"),t:0,op:-1,parts:[],orb:[],onOpen:null};
box.cv.width=XW*2;box.cv.height=XH*2;
for(let i=0;i<26;i++)box.orb.push({a:i/26*TAU,r:rnd(88,112),y:rnd(-70,10),s:rnd(.5,1.1),k:i%5,sp:rnd(.4,.7)});
const L2=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
function quadSub(C,u0,u1,v0,v1){const P=(u,v)=>L2(L2(C[0],C[1],u),L2(C[3],C[2],u),v);return[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)]}
function poly(g,P){g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}
function boxStep(dt){const B=box,g=B.cv.getContext("2d");B.t+=dt;const t=B.t;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,XW,XH);
 const op=B.op>=0?(B.op+=dt):-1,charge=op<0?0:Math.min(1,op/1.4),burst=op<1.4?0:op-1.4;
 const cx=XW/2,gy=262,bob=Math.sin(t*1.6)*4-charge*6,a=.62+Math.sin(t*.5)*.28+(op>=0?op*op*2:0)*(burst>0?0:1);
 const sh=charge*charge*4*(Math.random()-.5),shy=charge*charge*3*(Math.random()-.5);
 const ca=Math.cos(a),sa=Math.sin(a);const pr=(x,y,z)=>[cx+sh+x*ca-z*sa,gy+shy-y-bob+(x*sa+z*ca)*.42];
 // aura: duhove luce
 g.globalCompositeOperation="lighter";const pc=pr(0,62,0);
 g.save();g.translate(pc[0],pc[1]);g.rotate(t*.25);const nR=18;for(let i=0;i<nR;i++){g.rotate(TAU/nR);const L=(150+Math.sin(t*2+i*1.7)*25)*(1+charge*.4+burst*3);const gr=g.createLinearGradient(0,0,0,-L);gr.addColorStop(0,hsl(i/nR*360+t*40,100,68,.62+charge*.3));gr.addColorStop(1,hsl(i/nR*360,100,65,0));g.fillStyle=gr;g.beginPath();g.moveTo(-3,0);g.lineTo(-9,-L);g.lineTo(9,-L);g.lineTo(3,0);g.fill()}g.restore();
 g.globalAlpha=.85;g.drawImage(tinted((t*40)%360,62),pc[0]-125,pc[1]-125,250,250);g.globalAlpha=.75;g.drawImage(tinted(45,70),pc[0]-80,pc[1]-80,160,160);
 // magicky kruh na zemi
 g.save();g.translate(cx,gy+6);g.scale(1,.36);for(let r=0;r<3;r++){g.globalAlpha=.55-r*.12;g.strokeStyle=hsl((t*60+r*120)%360,100,70,1);g.lineWidth=[2.2,1.2,1][r];g.beginPath();g.arc(0,0,[96,80,108][r],0,TAU);g.stroke()}
 g.rotate(-t*.5);for(let i=0;i<12;i++){g.rotate(TAU/12);g.save();g.translate(0,-88);g.globalAlpha=.7;g.strokeStyle=i%2?"#ffd86b":"#bfe6ff";g.lineWidth=1;flakePath(g,5);g.stroke();g.restore()}
 g.rotate(t*1.1);g.globalAlpha=.4;g.strokeStyle="#ffe7a0";g.lineWidth=1;g.beginPath();for(let i=0;i<=5;i++){const an=i*TAU*2/5-Math.PI/2;g.lineTo(Math.cos(an)*78,Math.sin(an)*78)}g.stroke();g.restore();
 // shockwave
 const sw=(t%2.4)/2.4;g.save();g.translate(cx,gy+6);g.scale(1,.36);g.globalAlpha=(1-sw)*.7;g.strokeStyle="#fff2c0";g.lineWidth=3*(1-sw)+.5;g.beginPath();g.arc(0,0,40+sw*120,0,TAU);g.stroke();g.restore();
 // orbit castice (zadne)
 const orbit=front=>{for(const o of B.orb){const an=o.a+t*o.sp*(1+charge*3),x=Math.cos(an)*o.r,z=Math.sin(an)*o.r;if((z>0)!==front)continue;const p=pr(x,o.y+80+Math.sin(t*1.3+o.a)*8,z),d=(z/o.r+1)/2,s=o.s*(.6+d*.6);g.globalAlpha=.35+d*.65;
  if(o.k===0){g.globalCompositeOperation="lighter";g.drawImage(tinted(45,70),p[0]-8*s,p[1]-8*s,16*s,16*s);g.save();g.translate(p[0],p[1]);g.fillStyle="#fff6cf";star4(g,7*s,.5,t);g.fill();g.restore()}
  else if(o.k<3){g.globalCompositeOperation="source-over";bauble(g,p[0],p[1],3.6*s,o.k===1?350:140,o.k===1?48:42)}
  else{g.globalCompositeOperation="lighter";g.save();g.translate(p[0],p[1]);g.rotate(t+o.a);g.strokeStyle=o.k===3?"#d7ecff":"#ffd86b";g.lineWidth=1.1;flakePath(g,5*s);g.stroke();g.restore()}}};
 orbit(false);
 // tien
 g.globalCompositeOperation="source-over";g.globalAlpha=.5;g.fillStyle="#000";g.beginPath();g.ellipse(cx,gy+8,70-bob,17,0,0,TAU);g.fill();g.globalAlpha=1;
 const hw=62,H=86,lw=68,LH=24,gap=4+Math.sin(t*2)*2+charge*10;
 const lidUp=burst>0?burst*burst*420+burst*80:0,lidRot=burst*5;
 const sides=(y0,y1,w,cols,isLid)=>{const S=[[[ -w,-w],[w,-w],0,-1],[[w,-w],[w,w],1,0],[[w,w],[-w,w],0,1],[[-w,w],[-w,-w],-1,0]];
  const vis=S.map(([p,q,nx,nz])=>({p,q,nx,nz,z:nx*sa+nz*ca})).filter(f=>f.z>0.01).sort((m,n)=>m.z-n.z);
  for(const f of vis){const C=[pr(f.p[0],y0,f.p[1]),pr(f.q[0],y0,f.q[1]),pr(f.q[0],y1,f.q[1]),pr(f.p[0],y1,f.p[1])];const lit=(f.nx*ca-f.nz*sa);const base=lit<0?1:.62;
   const gr=g.createLinearGradient(C[3][0],C[3][1],C[1][0],C[1][1]);gr.addColorStop(0,`rgb(${48*base|0},${22*base|0},${110*base|0})`);gr.addColorStop(.5,`rgb(${78*base|0},${30*base|0},${150*base|0})`);gr.addColorStop(1,`rgb(${26*base|0},${12*base|0},${70*base|0})`);g.fillStyle=gr;poly(g,C);g.fill();
   g.save();poly(g,C);g.clip();
   // vzor: zlate vlocky
   g.globalAlpha=.32;g.strokeStyle="#e9c25a";g.lineWidth=.6;for(let i=0;i<3;i++)for(let j=0;j<(isLid?1:3);j++){const P=L2(L2(C[0],C[1],(i+.5)/3),L2(C[3],C[2],(i+.5)/3),isLid?.5:(j+.5)/3);if(Math.abs((i+.5)/3-.5)<.2)continue;g.save();g.translate(P[0],P[1]);flakePath(g,4.5);g.stroke();g.restore()}g.globalAlpha=1;
   // leskly prejazd
   const sw2=((t*.35)%1.6)-.3;g.globalCompositeOperation="lighter";const sg=g.createLinearGradient(C[0][0],C[0][1],C[2][0],C[2][1]);sg.addColorStop(Math.min(1,Math.max(0,sw2-.12)),"rgba(255,255,255,0)");sg.addColorStop(Math.min(1,Math.max(0,sw2)),"rgba(255,240,255,.22)");sg.addColorStop(Math.min(1,Math.max(0,sw2+.12)),"rgba(255,255,255,0)");g.fillStyle=sg;poly(g,C);g.fill();g.globalCompositeOperation="source-over";
   // stuha
   const R=quadSub(C,.42,.58,0,1);const rg=g.createLinearGradient(R[0][0],0,R[1][0],0);rg.addColorStop(0,"#8a5a12");rg.addColorStop(.35,"#ffe08a");rg.addColorStop(.6,"#e2a92c");rg.addColorStop(1,"#7a4c0c");g.fillStyle=rg;poly(g,R);g.fill();g.fillStyle="rgba(0,0,0,"+(lit<0?0:.25)+")";poly(g,R);g.fill();
   g.restore();
   g.strokeStyle="#f2c552";g.lineWidth=1.4;poly(g,C);g.stroke();g.strokeStyle="rgba(255,240,190,.5)";g.lineWidth=.6;poly(g,quadSub(C,.05,.95,.06,.94));g.stroke();
   if(!isLid&&f.z>.5){const m=L2(L2(C[0],C[1],.5),L2(C[3],C[2],.5),.5);g.save();g.translate(m[0],m[1]);const pul=1+Math.sin(t*3)*.08;g.globalCompositeOperation="lighter";g.globalAlpha=.8;g.drawImage(tinted((t*60)%360,66),-22*pul,-22*pul,44*pul,44*pul);g.globalCompositeOperation="source-over";g.globalAlpha=1;
    const mg=g.createRadialGradient(-3,-3,1,0,0,11);mg.addColorStop(0,"#fff7d0");mg.addColorStop(.5,"#f2c140");mg.addColorStop(1,"#8a5a0c");g.fillStyle=mg;g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.strokeStyle="#fff1b0";g.lineWidth=1;g.stroke();g.fillStyle="#3b1670";g.font="900 13px system-ui";g.textAlign="center";g.textBaseline="middle";g.fillText("?",0,1);g.restore()}}};
 sides(0,H,hw,null,false);
 // vrch spodnej krabice (vnutro) + svetlo zo skary
 {const T=[pr(-hw,H,-hw),pr(hw,H,-hw),pr(hw,H,hw),pr(-hw,H,hw)];g.fillStyle="#12062a";poly(g,T);g.fill();g.globalCompositeOperation="lighter";const m=pr(0,H,0);g.globalAlpha=.6+charge*.4+Math.sin(t*4)*.1;g.drawImage(tinted(48,78),m[0]-70-charge*30,m[1]-30-charge*10,140+charge*60,60+charge*20);
  for(let i=0;i<9;i++){const an=i/9*TAU+t*.6,x=Math.cos(an)*hw*1.3,z=Math.sin(an)*hw*1.3;const p=pr(x*2.2,H+gap/2,z*2.2);g.globalAlpha=(.32+charge*.4)*(.6+.4*Math.sin(t*3+i));const gr=g.createLinearGradient(m[0],m[1],p[0],p[1]);gr.addColorStop(0,"rgba(255,245,210,.9)");gr.addColorStop(1,"rgba(255,220,150,0)");g.strokeStyle=gr;g.lineWidth=5+charge*6;g.beginPath();g.moveTo(m[0],m[1]);g.lineTo(p[0],p[1]);g.stroke()}
  g.globalCompositeOperation="source-over";g.globalAlpha=1}
 // veko
 g.save();if(lidUp){const m=pr(0,H+gap+LH/2,0);g.translate(m[0],m[1]-lidUp);g.rotate(lidRot);g.translate(-m[0],-m[1]);g.globalAlpha=Math.max(0,1-burst*1.4)}
 const y0=H+gap,y1=H+gap+LH;sides(y0,y1,lw,null,true);
 const T=[pr(-lw,y1,-lw),pr(lw,y1,-lw),pr(lw,y1,lw),pr(-lw,y1,lw)];const tg=g.createLinearGradient(T[0][0],T[0][1],T[2][0],T[2][1]);tg.addColorStop(0,"#6a2fc0");tg.addColorStop(1,"#2c1270");g.fillStyle=tg;poly(g,T);g.fill();
 g.save();poly(g,T);g.clip();g.globalAlpha=.3;g.strokeStyle="#e9c25a";g.lineWidth=.6;[[.2,.2],[.8,.2],[.2,.8],[.8,.8]].forEach(([u,v])=>{const P=L2(L2(T[0],T[1],u),L2(T[3],T[2],u),v);g.save();g.translate(P[0],P[1]);g.scale(1,.5);flakePath(g,6);g.stroke();g.restore()});g.globalAlpha=1;
 for(const R of[quadSub(T,.42,.58,0,1),quadSub(T,0,1,.42,.58)]){g.fillStyle="#f0c048";poly(g,R);g.fill();g.fillStyle="rgba(255,250,220,.35)";poly(g,quadSub(R,0,1,0,.3));g.fill()}g.restore();
 g.strokeStyle="#f2c552";g.lineWidth=1.4;poly(g,T);g.stroke();
 // masla
 {const m=pr(0,y1,0);g.save();g.translate(m[0],m[1]);const wob=Math.sin(t*2.2)*.06;for(const s of[-1,1]){g.save();g.scale(s,1);g.rotate(wob*s);const lg=g.createLinearGradient(0,-30,30,0);lg.addColorStop(0,"#fff0b0");lg.addColorStop(.4,"#f2c140");lg.addColorStop(1,"#8a5a0c");g.fillStyle=lg;g.beginPath();g.moveTo(0,-4);g.bezierCurveTo(10,-34,44,-30,34,-8);g.bezierCurveTo(30,0,12,-2,0,-4);g.fill();g.strokeStyle="#6e4508";g.lineWidth=.8;g.stroke();
   g.fillStyle="rgba(90,55,8,.55)";g.beginPath();g.moveTo(4,-6);g.bezierCurveTo(12,-24,30,-22,26,-10);g.bezierCurveTo(20,-8,10,-7,4,-6);g.fill();
   g.fillStyle=lg;g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(14,6,22,18);g.lineTo(16,20);g.quadraticCurveTo(10,8,0,0);g.fill();g.restore()}
  const kg=g.createRadialGradient(-2,-6,1,0,-4,8);kg.addColorStop(0,"#fff6d0");kg.addColorStop(1,"#b07a14");g.fillStyle=kg;g.beginPath();g.ellipse(0,-4,8,7,0,0,TAU);g.fill();
  g.globalCompositeOperation="lighter";g.translate(0,-4);g.globalAlpha=.6+.4*Math.sin(t*3);g.drawImage(tinted(48,75),-18,-18,36,36);g.fillStyle="#fff";g.rotate(t);star4(g,10,.35,0);g.fill();g.restore()}
 g.restore();
 orbit(true);
 // iskry
 g.globalCompositeOperation="lighter";if(Math.random()<dt*(14+charge*60))B.parts.push({x:cx+rnd(-60,60),y:gy-rnd(0,120),vx:rnd(-8,8),vy:rnd(-30,-10),l:0,m:rnd(1,2),h:Math.random()<.5?45:rnd(0,360)});
 if(burst>0&&!B.bursted){B.bursted=1;for(let i=0;i<160;i++){const an=rnd(0,TAU),v=rnd(60,260);B.parts.push({x:pc[0],y:pc[1]-10,vx:Math.cos(an)*v,vy:Math.sin(an)*v-60,l:0,m:rnd(1,2.2),h:rnd(0,360),big:1})}}
 B.parts=B.parts.filter(p=>p.l<p.m);for(const p of B.parts){p.l+=dt;p.vx*=.98;p.vy=p.vy*.98+(p.big?60:0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=p.l/p.m;g.globalAlpha=Math.sin(k*Math.PI);const s=p.big?10:6;g.drawImage(tinted(p.h,72),p.x-s/2,p.y-s/2,s,s);if(p.big&&Math.random()<.5){g.save();g.translate(p.x,p.y);g.fillStyle="#fff";star4(g,5,.4,0);g.fill();g.restore()}}
 if(burst>0){const f=Math.max(0,1-burst*1.6);g.globalAlpha=f;g.fillStyle="#fff";g.fillRect(0,0,XW,XH);g.globalAlpha=Math.min(1,burst*2)*Math.max(0,1-(burst-1)*1);g.drawImage(tinted(48,85),pc[0]-150,pc[1]-150,300,300)}
 g.globalCompositeOperation="source-over";g.globalAlpha=1;
 if(burst>.9&&B.onOpen){const f=B.onOpen;B.onOpen=null;f()}
 if(burst>2.6){B.op=-1;B.bursted=0}}
box.open=function(cb){if(box.op>=0)return;box.op=0;box.bursted=0;box.onOpen=cb||null};

/* ============ SECRET HATCH (filmove odhalenie, inspirovane gargantuan hatch) ============ */
const hatch={on:false,t:0,kind:"flame",name:"",bonus:"",done:null,cv:null,bolts:[],bt:0,parts:[],conf:[],stars:[],shown:false};
const CLOUD=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");const gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,"rgba(235,225,255,1)");gr.addColorStop(.5,"rgba(170,140,255,.55)");gr.addColorStop(1,"rgba(120,90,230,0)");g.fillStyle=gr;g.fillRect(0,0,128,128);return c})();
function bolt(x0,y0,ang,len,depth){const pts=[[x0,y0]];let x=x0,y=y0,a=ang;const n=14;const out=[];for(let i=0;i<n;i++){a+=rnd(-.5,.5);const l=len/n;x+=Math.cos(a)*l;y+=Math.sin(a)*l;pts.push([x,y]);if(depth<2&&Math.random()<.22)out.push(...bolt(x,y,a+rnd(-1,1),len*rnd(.25,.45),depth+1))}out.unshift({pts,w:depth?1:2.2});return out}
function hatchStart(kind,name,bonus,done,parent){const H=hatch;H.on=true;H.t=0;H.kind=kind;H.name=name;H.bonus=bonus;H.done=done;H.parts=[];H.conf=[];H.shown=false;
 if(!H.cv){H.cv=document.createElement("canvas");H.cv.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:50;pointer-events:none";}
 (parent||document.body).appendChild(H.cv);H.stars=[];for(let i=0;i<220;i++)H.stars.push({a:rnd(0,TAU),r:rnd(0,1),z:rnd(.2,1)})}
function hatchStop(){hatch.on=false;hatch.cv&&hatch.cv.remove()}
const ease=x=>1-Math.pow(1-x,3),easeBack=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
function hatchStep(dt){const H=hatch;if(!H.on)return;H.t+=dt;const t=H.t,c=H.cv,dp=Math.min(2,window.devicePixelRatio||1),W=innerWidth,Hh=innerHeight;
 if(c.width!==W*dp||c.height!==Hh*dp){c.width=W*dp;c.height=Hh*dp}const g=c.getContext("2d");g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,Hh);const cx=W/2,cy=Hh*.46,M=Math.min(W,Hh),TX=Math.min(W,Hh*.6);
 g.globalCompositeOperation="source-over";g.globalAlpha=1;
 const P=[0,.9,2.1,3.9,4.15,5.2,5.45];// faze
 if(t<P[4]){// vesmir
  const sk=g.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,Hh)*.75);sk.addColorStop(0,t>P[2]?"#2a1a8a":"#14104a");sk.addColorStop(.55,"#120c4a");sk.addColorStop(1,"#04030f");g.fillStyle=sk;g.fillRect(0,0,W,Hh);
  // hviezdy: najprv vtahovane do stredu, potom warp von
  const inward=t<P[2];g.globalCompositeOperation="lighter";for(const s of H.stars){if(inward){s.r-=dt*(.08+ (t/P[2])*.5)*s.z;if(s.r<.02)s.r=1}else{s.r+=dt*(.25+s.z*.8)*(t<P[3]?1.6:3);if(s.r>1.1)s.r=.02}
   const R=s.r*Math.max(W,Hh)*.7,x=cx+Math.cos(s.a)*R,y=cy+Math.sin(s.a)*R,len=inward?6:Math.min(60,R*.12)*s.z;g.globalAlpha=Math.min(1,s.r*2)*s.z;g.strokeStyle="#cfd8ff";g.lineWidth=s.z*1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.cos(s.a)*len*(inward?-1:1),y-Math.sin(s.a)*len*(inward?-1:1));g.stroke()}
  // biely zablesk z boxu na zaciatku
  if(t<.5){g.globalCompositeOperation="source-over";g.globalAlpha=1-t/.5;g.fillStyle="#fff";g.fillRect(0,0,W,Hh)}}
 g.globalCompositeOperation="lighter";
 if(t<P[2]){// guľa svetla sa zmenšuje do bodu, castice vsavane
  const q=Math.min(1,t/P[2]),r=M*.09*(1-ease(q))+3,hue=(t*120)%360;const sh=q*q*6;const ox=rnd(-sh,sh),oy=rnd(-sh,sh);
  g.globalAlpha=1;g.drawImage(tinted(hue,70),cx+ox-r*4,cy+oy-r*4,r*8,r*8);g.drawImage(tinted(190,85),cx+ox-r*2,cy+oy-r*2,r*4,r*4);g.fillStyle="#fff";g.beginPath();g.arc(cx+ox,cy+oy,r*.7,0,TAU);g.fill();
  if(Math.random()<dt*60){const a=rnd(0,TAU),d=M*rnd(.3,.6);H.parts.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,k:"in",l:0,m:.6,h:rnd(0,360)})}
 }
 if(t>=P[2]&&t<P[4]){// vzplanutie: hviezda, blesky, lens flare
  const q=(t-P[2])/(P[3]-P[2]),pulse=1+.25*Math.max(0,Math.sin(t*9))+Math.min(1,q*3)*.4,hue=(t*90)%360,sh=4+q*8;const ox=rnd(-sh,sh)*.4,oy=rnd(-sh,sh)*.4;
  g.globalAlpha=.8;g.drawImage(tinted(hue,62),cx-M*.7*pulse,cy-M*.7*pulse,M*1.4*pulse,M*1.4*pulse);
  // blesky
  H.bt-=dt;if(H.bt<=0){H.bt=.09;H.bolts=[];const nb=3+Math.floor(q*5);for(let i=0;i<nb;i++){const a=(i%2?Math.PI:0)+rnd(-.45,.45)+(i>3?rnd(-1.4,1.4):0);H.bolts.push(...bolt(cx,cy,a,M*rnd(.4,.75)*(.6+q*.6),0))}}
  for(const b of H.bolts){for(const [lw,al,col] of [[b.w*7,.18,hsl(hue,100,65,1)],[b.w*3,.5,hsl((hue+40)%360,100,75,1)],[b.w,1,"#fff"]]){g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();b.pts.forEach((p,i)=>i?g.lineTo(p[0]+ox,p[1]+oy):g.moveTo(p[0]+ox,p[1]+oy));g.stroke()}}
  // jadro + luce hviezdy
  g.save();g.translate(cx+ox,cy+oy);g.rotate(t*.8);for(let i=0;i<8;i++){g.rotate(TAU/8);const L=M*(i%2?.18:.34)*pulse;const gr=g.createLinearGradient(0,0,0,-L);gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(1,"rgba(200,210,255,0)");g.globalAlpha=1;g.fillStyle=gr;g.beginPath();g.moveTo(-3,0);g.lineTo(0,-L);g.lineTo(3,0);g.fill()}g.restore();
  g.globalAlpha=1;g.drawImage(tinted(220,90),cx-50*pulse,cy-50*pulse,100*pulse,100*pulse);g.fillStyle="#fff";g.beginPath();g.arc(cx+ox,cy+oy,9*pulse,0,TAU);g.fill();
  // anamorficky lens flare
  g.save();g.translate(cx,cy);g.scale(1,.035);g.globalAlpha=.9;g.drawImage(tinted(225,85),-W*.8*pulse,-W*.8,W*1.6*pulse,W*1.6);g.restore();
  for(const [d,r,h] of [[-.35,26,280],[-.6,14,190],[.4,40,320],[.7,18,160]]){g.globalAlpha=.35;g.strokeStyle=hsl(h,100,70,1);g.lineWidth=2;g.beginPath();g.arc(cx+W*d*.5,cy+Hh*d*.12,r,0,TAU);g.stroke()}
  if(Math.random()<dt*40){const a=rnd(0,TAU),v=rnd(200,500);H.parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k:"sp",l:0,m:rnd(.5,1),h:rnd(0,360)})}
  // otras obrazovky
  if(q>.6){c.style.transform=`translate(${rnd(-4,4)*q}px,${rnd(-4,4)*q}px)`}}
 else c.style.transform="";
 // biely zablesk 1
 if(t>=P[3]&&t<P[4]+.35){g.globalCompositeOperation="source-over";g.globalAlpha=t<P[4]?(t-P[3])/(P[4]-P[3]):1-(t-P[4])/.35;g.fillStyle="#fff";g.fillRect(0,0,W,Hh)}
 if(t>=P[4]){// fialova obloha s oblakmi + duhove svetlo
  const k=t-P[4];g.globalCompositeOperation="destination-over";const sk=g.createLinearGradient(0,0,0,Hh);sk.addColorStop(0,"#2a1670");sk.addColorStop(.5,"#5a3cc8");sk.addColorStop(1,"#a98bff");g.globalAlpha=1;g.fillStyle=sk;g.fillRect(0,0,W,Hh);
  g.globalCompositeOperation="source-over";
  for(let i=0;i<18;i++){const y=Hh*(.55+((i*37)%45)/100),x=((i*173+k*(30+i*6))%(W+400))-200,s=180+(i*47)%160;g.globalAlpha=.55;g.drawImage(CLOUD,x-s/2,y-s/4,s,s/2)}
  g.globalCompositeOperation="lighter";g.save();g.translate(cx,cy);g.rotate(k*.35);for(let i=0;i<20;i++){g.rotate(TAU/20);const L=M*1.1;const gr=g.createLinearGradient(0,0,0,-L);gr.addColorStop(0,hsl(i*18+k*60,100,70,.32));gr.addColorStop(1,hsl(i*18,100,70,0));g.fillStyle=gr;g.globalAlpha=1;g.beginPath();g.moveTo(-6,0);g.lineTo(-M*.09,-L);g.lineTo(M*.09,-L);g.lineTo(6,0);g.fill()}g.restore();
  g.globalAlpha=.6;g.drawImage(tinted((k*60)%360,66),cx-M*.55,cy-M*.55,M*1.1,M*1.1);
  // item prilieta z diaľky a nadskočí
  const fi=Math.min(1,k/1.05),sc=k<1.05?.04+easeBack(fi)*.96:1+Math.sin((k-1.05)*2)*.02,rot=k<1.05?(1-fi)*2.4:Math.sin(k*1.2)*.04;
  if(k<1.05&&Math.random()<dt*70){const a=rnd(0,TAU),v=rnd(150,520);H.parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k:"snow",l:0,m:rnd(.7,1.4),h:0})}
  g.globalCompositeOperation="source-over";g.globalAlpha=1;g.save();g.translate(cx,cy);g.rotate(rot);g.scale(sc,sc);
  if(H.kind==="flame"){const h=Math.min(Hh*.55,W*1.05),w=h*FW/FH;g.drawImage(flame.cv,-w/2,-h*.55,w,h)}
  else{const h=Math.min(Hh*.56,W*1.1),w=h*.47,r=w*.12;g.save();g.beginPath();g.roundRect(-w/2-4,-h/2-4,w+8,h+8,r+4);const rg=g.createConicGradient?g.createConicGradient(k*2,0,0):null;if(rg){[0,.17,.33,.5,.67,.83,1].forEach((s,i)=>rg.addColorStop(s,["#ff4d6d","#ffd35a","#4ade80","#38bdf8","#a78bfa","#f472b6","#ff4d6d"][i]));g.fillStyle=rg}else g.fillStyle="#ffd35a";g.fill();
   g.beginPath();g.roundRect(-w/2,-h/2,w,h,r);g.clip();const s2=Math.max(w/BW,h/BH);g.drawImage(bg.cv,-BW*s2/2,-BH*s2/2,BW*s2,BH*s2);g.restore()}
  g.restore();
  // druhy zablesk pri dopade
  if(k>.95&&k<1.4){g.globalCompositeOperation="lighter";g.globalAlpha=Math.max(0,1-(k-.95)/.45)*.9;g.fillStyle="#fff";g.fillRect(0,0,W,Hh)}
  if(k>1.05&&!H.shown){H.shown=true;for(let i=0;i<160;i++)H.conf.push({x:rnd(0,W),y:rnd(-Hh,0),v:rnd(80,200),w:rnd(5,10),h:rnd(8,14),a:rnd(0,TAU),va:rnd(-6,6),c:["#ff4d6d","#ffd35a","#4ade80","#38bdf8","#a78bfa","#f472b6","#ffffff"][i%7]})}
  // konfety
  g.globalCompositeOperation="source-over";for(const f of H.conf){f.y+=f.v*dt;f.a+=f.va*dt;if(f.y>Hh+20){f.y=-20;f.x=rnd(0,W)}g.save();g.translate(f.x+Math.sin(f.a)*8,f.y);g.rotate(f.a);g.scale(1,Math.cos(f.a*1.7));g.globalAlpha=.95;g.fillStyle=f.c;g.fillRect(-f.w/2,-f.h/2,f.w,f.h);g.restore()}
  // texty
  if(k>1.05){const q=Math.min(1,(k-1.05)/.35),s=1+ (1-easeBack(q))*1.5;g.save();g.translate(cx,Hh*.1);g.scale(s,s);g.globalAlpha=q;g.font=`900 ${Math.round(TX*.15)}px system-ui,sans-serif`;g.textAlign="center";g.textBaseline="middle";const tw=g.measureText("SECRET!").width;const tg=g.createLinearGradient(-tw/2,0,tw/2,0);["#ff4d6d","#ffd35a","#4ade80","#38bdf8","#a78bfa","#f472b6"].forEach((col,i)=>tg.addColorStop(((i/5)+k*.3)%1,col));g.lineWidth=TX*.03;g.strokeStyle="#1a0b3e";g.lineJoin="round";g.strokeText("SECRET!",0,0);g.fillStyle=tg;g.fillText("SECRET!",0,0);g.restore()
   const q2=Math.min(1,Math.max(0,(k-1.3)/.4));g.save();g.translate(cx,Hh*.78+(1-ease(q2))*60);g.globalAlpha=q2;g.textAlign="center";g.textBaseline="middle";g.font=`900 ${Math.round(TX*.1)}px system-ui,sans-serif`;g.lineWidth=TX*.022;g.strokeStyle="#1a0b3e";g.lineJoin="round";g.strokeText(H.name,0,0);g.fillStyle="#fff";g.fillText(H.name,0,0);
   g.font=`800 ${Math.round(TX*.05)}px system-ui,sans-serif`;g.lineWidth=TX*.014;g.strokeText(H.bonus,0,TX*.09);g.fillStyle="#ffe9a0";g.fillText(H.bonus,0,TX*.09);g.restore()}
  if(k>1.9&&H.done){const f=H.done;H.done=null;f()}}
 // castice
 g.globalCompositeOperation="lighter";H.parts=H.parts.filter(p=>p.l<p.m);for(const p of H.parts){p.l+=dt;const kk=p.l/p.m;
  if(p.k==="in"){p.x+=(cx-p.x)*dt*6;p.y+=(cy-p.y)*dt*6;g.globalAlpha=1-kk;g.drawImage(tinted(p.h,72),p.x-5,p.y-5,10,10)}
  else{p.vx*=.97;p.vy*=.97;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=1-kk;if(p.k==="snow"){g.globalCompositeOperation="source-over";g.drawImage(SOFT,p.x-9,p.y-9,18,18);g.globalCompositeOperation="lighter"}else{g.drawImage(tinted(p.h,72),p.x-6,p.y-6,12,12);g.save();g.translate(p.x,p.y);g.fillStyle="#fff";star4(g,7*(1-kk),.4,0);g.fill();g.restore()}}}
 g.globalAlpha=1;g.globalCompositeOperation="source-over"}

/* spolocna slucka: kreslim len ak niekto ten efekt na obrazovke ukazuje */
let last=0,running=false;const RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function loop(ts){const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;
 const bx=document.querySelectorAll("canvas[data-sfx=box]");if(!document.hidden&&bx.length){boxStep(dt||.016);bx.forEach(c=>{const g=c.getContext("2d");const w=c.clientWidth*2,h=c.clientHeight*2;if(w&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}g.clearRect(0,0,c.width,c.height);g.drawImage(box.cv,0,0,c.width,c.height)})}
 const fl=document.querySelectorAll("canvas[data-sfx=flame]"),bgs=document.querySelectorAll("canvas[data-sfx=bg]");
 if(!document.hidden){
  if(fl.length||(hatch.on&&hatch.kind==="flame")){flameStep(dt||.016);fl.forEach(c=>{const g=c.getContext("2d");if(c.width!==c.clientWidth*2&&c.clientWidth){c.width=c.clientWidth*2;c.height=c.clientHeight*2}g.clearRect(0,0,c.width,c.height);const s=Math.min(c.width/FW,c.height/FH),w=FW*s,h=FH*s;g.drawImage(flame.cv,(c.width-w)/2,(c.height-h)/2,w,h)})}
  if(bgs.length||(hatch.on&&hatch.kind==="bg")){bgStep(dt||.016);bgs.forEach(c=>{const g=c.getContext("2d");const dp=Math.min(2,window.devicePixelRatio||1),w=(c.clientWidth||BW)*dp,h=(c.clientHeight||BH)*dp;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
   const s=Math.max(w/BW,h/BH);g.drawImage(bg.cv,(w-BW*s)/2,(h-BH*s)/2,BW*s,BH*s)})}}
 if(hatch.on)hatchStep(dt||.016);
 requestAnimationFrame(loop)}
if(!RM)requestAnimationFrame(loop);else{flameStep(.5);bgStep(.5)}
window.SecretFX={flame,bg,box,hatch:hatchStart,_h:hatch,hatchStop,flameStep,bgStep,boxStep};
})();
