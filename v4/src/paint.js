function paintIcon(ctx,name,x,y,size,t=0){yearPrint(ctx,null,t, String(name||'star'),x,y,size)}
// Each page has breathing room for a short story. Balance the last pair of
// pages, rather than leaving an isolated last row on a six-card collection.
function sharePages(data) {
  const rows = data.rows;
  const room = rows.some(r => [...(r.caption || '')].length > 120 || [...r.text].length > 38) ? 2 : 3;
  const pages = [];
  let offset = 0;
  while (offset < rows.length) {
    const left = rows.length - offset;
    const count = Math.ceil(left / Math.ceil(left / room));
    pages.push(rows.slice(offset, offset + count));
    offset += count;
  }
  return pages;
}
function reelPlan(data) {
  const length = value => [...(value || '')].length;
  const opening = Math.max(3, Math.ceil(length(data.title) / 15));
  let now = opening;
  const beats = data.rows.map(row => {
    const start = now;
    const letters = length(row.text) + length(row.caption) + length(row.date);
    now += Math.max(4, Math.ceil(letters / 17) + 1);
    return {start, end:now};
  });
  return {opening, beats, end:now, total:now + Math.max(4, Math.ceil(length(data.end) / 15) + 1)};
}
function reelSeconds(data) { return reelPlan(data).total; }
function paint(ctx,data,t=null,page=0){yearPrint(ctx,data,t,null,0,0,0,page)}
function yearPrint(g,data,t,name,X,Y,S,page=0){
const pi=Math.PI,TAU=2*pi,{sin,cos}=Math,ink='#141330',dark='#0B0A22',cream='#FFF2DA',mint='#57E3BB',lilac='#B89CFF',amber='#FFB14C',line='#514D6D',colors=[mint,lilac,amber]
function group(x,y,scale,rot,fn,alpha=1){g.save();g.globalAlpha*=alpha;g.translate(x,y);g.scale(scale,scale);g.rotate(rot);fn();g.restore()}
function paint(p,f,s,l){if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke(p)}}
function path(d,f,s,l){paint(new Path2D(d),f,s,l)}
function rect(x,y,w,h,f,r=0,s,l=1){let p=new Path2D();if(r)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h);paint(p,f,s,l)}
function ell(x,y,w,h,f,s,l=1){let p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU);paint(p,f,s,l)}
function dot(x,y,w,f,s,l=1){ell(x,y,w,w,f,s,l)}
function star(x,y,r,c=amber,t=0){group(x,y,r,t,()=>path('M0 -1 C.08 -.27 .24 -.12 .8 0 C .24 .12 .08 .27 0 1 C-.08 .27 -.24 .12 -.8 0 C-.24 -.12 -.08 -.27 0 -1',c))}
function ray(x,y,r,c,t=0,N=12){group(x,y,r,t,()=>{for(let i=0;i<N;i++){g.rotate(TAU/N);rect(-.045,.21,.09,.79,c,.04)}dot(0,0,.33,c)})}
function seat(k){ell(-12,114,128,10,dark)
 rect(64,101,69,9,amber,5);path('M99 104V-105 Q99 -144 62 -144 Q35 -144 35 -116',null,amber,6);
 group(35,-116,1,sin(k*2.1)*.09,()=>{
 path("M-23 48L-84 149H72L25 45Z",'#ffcd7640');ell(0,46,38,17,cream);dot(0,52,12,amber);
 path('M-44 48L-24 1Q0 -3 24 1L44 48Z',amber);path('M-29 43L-16 6H-7L-13 43Z','#FFE2A5')
 });
 group(-27,1,1,0,()=>{
 for(let x of [-75,75])group(x,88,1,-x*.002,()=>rect(-5,0,10,26,amber,2));
 rect(-85,-69,170,144,'#15736A',43,ink,4);rect(-84,-73,158,140,mint,40,ink,4);
 for(let x=-52;x<=52;x+=26)rect(x,-62,3,78,'#38B399',2);
 rect(-100,29,200,62,'#138175',19,ink,4);
 rect(-108,0,47,84,mint,15,ink,4);rect(-104,16,38,69,'#299E89',13);
 rect(-68,29,132,39,mint,15,ink,4);rect(-62,36,118,5,'#AAFFE2',3);
 group(-21,0,1,-.24,()=>{rect(-35,-32,70,60,amber,7,ink,3);star(0,-1,24,ink)});
 rect(50,-1,56,84,mint,16,ink,4);rect(55,15,45,70,'#299E89',13)
 })}
function record(k){
 group(-7,0,1,-.18,()=>{rect(-113,-105,211,211,'#6D54B2',7);rect(-121,-113,211,211,lilac,7);rect(-110,-102,189,189,null,1,ink,2);
 for(let j=0;j<6;j++)ell(-12,0,82-j*10,91,null,'#7755BD',2);star(-84,-75,16,ink)})
 group(29,5,1,k*1.5,()=>{dot(0,0,111,dark,ink,4);dot(0,0,106,null,lilac,3);for(let j=0;j<9;j++)dot(0,0,48+j*6,null,j%3?'#665493':'#987ACC',1.4);
 path("M -86 -57 A103 103 0 0 1 -28 -99 L-12 -42 A44 44 0 0 0 -37 -24Z M86 57 A103 103 0 0 1 28 99 L12 42 A44 44 0 0 0 37 24Z","#b699ff59");
 dot(0,0,43,lilac);star(0,0,37,cream);dot(0,0,7,ink);dot(0,0,3.5,mint)});
 group(110,-100,1,-.55+.11*sin(2.4*k),()=>{rect(-9,0,18,109,cream,6,ink,3);dot(0,0,19,cream,ink,4);dot(0,0,7,amber);rect(-17,84,34,29,amber,6,ink,3)})
}
function door(k){
 path('M-93 84V-34A93 93 0 0 1 93 -34V84Z',amber);path('M-80 84V-34A80 80 0 0 1 80 -34V84Z',ink);path('M-72 84V-34A72 72 0 0 1 72 -34V84Z',cream)
 rect(-102,84,204,8,amber,2);
 group(-11,-32,1,k*.23,()=>{ray(0,0,44,amber,0,15);dot(0,0,18,'#FA8242')})
 path('M-72 78Q-38 49 -31 31 Q-4 -7 72 14V84H-72Z','#FFCD70');
 path('M-72 50Q-22 36 16 69 L50 84H-72Z','#FFA84B');
 path('M-72 84L-127 131L22 131L61 84Z',cream);
 let a=1-.7*Math.exp(-1.1*k)+.04*sin(k*2);let x=72-126*(1-a*.80),z=84+27*a;
 path('M72 -33L'+x+' '+(-33-44*a)+'V'+z+'L72 84Z','#EA613B',ink,3);
 path('M65 -27L'+(x+7)+' '+(-27-44*a)+'V'+(z-12)+'L65 77Z',null,amber,3);dot(x+9,28,5,cream);star(-85,-92,17,mint)
}
function plant(k){
group(0,23,1,.08*sin(k*2),()=>{
path('M0 0Q-30 -95 20 -134M-9 -34Q-53 -78 -90 -61M-8 -18Q38 -73 94 -62',null,mint,6)
path('M-8 -24Q-131 -10 -119 -105Q-30 -115 -8 -24',mint)
path('M-11 -73Q-32 -151 51 -148Q64 -79 -11 -73',mint)
path('M-4 -15Q30 -127 129 -93Q105 -3 -4 -15','#27BE9D')
path('M-10 -28L-88 -79M0 -18Q44 -55 91 -71M-8 -78L29 -125',null,ink,3)})
path('M-81 20H81L58 119H-58Z','#F28245');rect(-91,9,182,32,amber,8);star(0,78,30,cream)}
function book(k){group(0,0,1,-.13+.035*sin(k*2),()=>{
rect(-109,-123,218,242,lilac,16);rect(-108,75,209,40,cream,14);rect(-95,93,192,3,amber);rect(-110,-124,220,208,'#7955C3',14);rect(-86,-124,197,208,lilac,9);rect(-70,-107,165,177,null,5,ink,3);star(13,-19,76,ink);star(12,-20,39,cream)
path('M37 86H73V135L55 122L37 135Z',amber)})}
function icon(n,x,y,s,k){group(x,y,s/320,0,()=>{
if(n=='sun'){ray(0,0,131,amber,k*.24,16);dot(0,0,89,ink);dot(0,0,80,amber);star(-17,-13,47,cream)}
else if(['seat','record','door','plant','book'].includes(n))({seat,record,door,plant,book})[n](k)
else{group(0,0,1,k*.35,()=>ell(0,0,148,48,null,mint,4));star(0,0,144,lilac);star(0,0,82,cream)}
star(-134,-76,10+3*cos(k*3),mint);star(138,59,14+3*sin(k*3),amber);star(-144,-48,6,cream)})}
g.save()
try{
g.lineCap=g.lineJoin='round'
if(name)return icon(name,X,Y,S,t)
const movie=t!=null,H=movie?1920:1350,rows=data.rows,m=rows.length,k=movie?t:3
g.setTransform(g.canvas.width/1080,0,0,g.canvas.height/H,0,0)
g.globalAlpha=1;g.textBaseline='middle'
rect(0,0,1080,H,ink)
function font(n,f){g.font=(f==1?'italic ':f==2?'bold ':'bold ')+n+'px '+(f==2?'Arial,sans-serif':'Georgia,serif')}
function text(a,x,y,n,c=cream,f=0,align='left',w=940){font(n,f);g.textAlign=align;g.fillStyle=c;g.fillText(a,x,y,w)}

// Wrap by measured width, preferring words and then graphemes. Keep every
// character visible, including unbroken labels and scripts without spaces.
function block(raw,w,h,max,style,leading=1.14) {
 const value=String(raw||'').trim().replace(/\s+/g,' ');
 if (!value) return {height:0, draw(){}};
 const words=value.split(' ');
 function set(n) {
   g.font=(style==='display'?'bold ':style==='quote'?'italic ':'')+n+'px '+
     (style==='body'?'Arial,sans-serif':'Georgia,serif');
 }
 function wrap(n) {
   set(n);
   const lines=[];
   let line='';
   for (const word of words) {
     const trial=line?line+' '+word:word;
     if (g.measureText(trial).width<=w) { line=trial; continue; }
     if (line) { lines.push(line); line=''; }
     if (g.measureText(word).width<=w) { line=word;continue; }
     const chars=typeof Intl.Segmenter==='function'
       ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word), v=>v.segment)
       : Array.from(word);
     for (const c of chars) {
       if (line && g.measureText(line+c).width>w) { lines.push(line);line=''; }
       line+=c;
     }
   }
   if (line) lines.push(line);
   return lines;
 }
 let n=max, lines=wrap(n);
 while(n>10 && lines.length*n*leading>h) { n-=1; lines=wrap(n); }
 const height=lines.length*n*leading;
 return {height, draw(x,y,c,center=false,alt=null) {
   set(n);g.textAlign=center?'center':'left';
   lines.forEach((l,i)=>{
     g.fillStyle=(alt && i>0)?alt:c;
     g.fillText(l,x,y+n*leading*(i+.5),w);
   });
 }};
}
function middle(b,x,y,c,center=false,alt=null) {
 b.draw(x,y-b.height/2,c,center,alt);
}
function brand(y){
const sky=document.getElementById('sky'),sim=document.getElementById('mascot')
if(sky&&sky.naturalWidth){g.save();g.beginPath();g.moveTo(686,y+65);g.lineTo(765,y-65);g.lineTo(1080,y-65);g.lineTo(1080,y+65);g.clip();g.drawImage(sky,687,y-67,393,393*sky.naturalHeight/sky.naturalWidth);g.restore()}
if(sim&&sim.naturalWidth){dot(117,y,61,mint);g.save();g.beginPath();g.arc(117,y,57,0,TAU);g.clip();g.drawImage(sim,60,y-57,114,114*sim.naturalHeight/sim.naturalWidth);g.restore()}
text('r/howChatGPTseesme',202,y-23,46,cream,2,'left',481);text(data.wrapped?'THIS IS ME  ·  2026':'SIMON CARDS',205,y+30,35,mint,2,'left',365);star(598,y+30,17,amber,k*.35)}
const ease=q=>1-(1-Math.min(1,Math.max(0,q)))**3
function orbit(y,z){
group(540,y,1,-.2,()=>{for(let j=0;j<3;j++){let a=z*.49+j*2.09,b=467-j*34,c=338-j*29
ell(0,0,b,c,null,line,2);star(b*cos(a),c*sin(a),18+j*6,colors[j],-a*.45)}})}

function poster() {
 const pages=sharePages(data), items=pages[page], n=items.length;
 const last=page===pages.length-1;
 brand(92);
 const head=block(data.title,950,175,88,'display',1.02);
 middle(head,65,265,cream,false,mint);
 const top=378, bottom=last&&data.end?1193:1252, step=(bottom-top)/n;
 const start=rows.indexOf(items[0]);
 items.forEach((r,i)=>{
   const y=top+step*i, c=colors[(start+i)%3];
   rect(60,y,960,2,line);
   const label=r.date;
   if(n===1) {
     const header=block(r.text,930,168,76,'display',1.06);
     const copy=block(r.caption,909,256,49,'body',1.21);
     const picture=Math.min(390,step-160-header.height-copy.height);
     const gap=copy.height?24:0;
     const a=y+(step-picture-83-header.height-gap-copy.height)/2;
     icon(r.icon,540,a+picture/2,picture,k);
     text(label,540,a+picture+43,37,c,2,'center',904);
     header.draw(540,a+picture+83,cream,true);
     copy.draw(540,a+picture+83+header.height+gap,'#eeeafa',true);
     return;
   }
   const large=n===2;
   const x=large?316:270, w=1014-x;
   const header=block(r.text,w,large?119:86,large?56:46,'display',1.06);
   const free=step-header.height-91;
   const copy=block(r.caption,w,free,large?39:35,'body',1.17);
   const total=49+header.height+(copy.height?12:0)+copy.height;
   const a=y+(step-total)/2;
   icon(r.icon,large?172:151,y+step/2,large?219:166,k+i*.4);
   text(label,x,a+16,30,c,2,'left',w-94);
   star(987,a+16,13,c,.22*k);
   header.draw(x,a+45,cream);
   copy.draw(x,a+45+header.height+12,'#e4e3f7');
 });
 rect(60,bottom,960,2,line);
 if (last&&data.end) {
   const closing=block(data.end, pages.length>1?786:950,121,44,'quote',1.13);
   middle(closing,pages.length>1?60:540,1270,mint,pages.length===1);
 } else {
   text(last?'✦':'More moments  →',60,1298,32,mint,2);
 }
 if (pages.length>1) text((page+1)+' / '+pages.length,1015,last&&data.end?1270:1298,32,cream,2,'right',128);
}
function movieFrame() {
 const plan=reelPlan(data);
 brand(235);
 if(t < plan.opening || t >= plan.end) {
   const intro=t<plan.opening, local=intro?t:t-plan.end;
   const words=intro||!data.end?data.title:data.end;
   const b=block(words,831,605,intro?128:99,intro?'display':'quote',1.1);
   orbit(853,local);
   group(0,43*(1-ease(local/.66)),1,0,()=>middle(b,540,854,cream,true,mint));
   const gap=Math.min(294,874/m);
   rows.forEach((r,i)=>{
     const scale=ease((local-.06*i)/.55);
     if(scale)icon(r.icon,540+(i-(m-1)/2)*gap,1395,gap*.89*scale,local+i);
   });
 } else {
   const i=plan.beats.findIndex(beat=>t<beat.end);
   const beat=plan.beats[i], age=t-beat.start, r=rows[i], c=colors[i%3];
   const z=ease(age/.6);
   text(r.date,540,402,47,c,2,'center',830);
   const header=block(r.text,868,240,94,'display',1.08);
   const copy=block(r.caption,857,404,55,'body',1.19);
   const size=Math.min(651,1020-header.height-copy.height);
   const start=450+(1130-size-header.height-copy.height-94)/2;
   const centre=start+size*.5;
   group(540,centre,size/805,0,()=>orbit(0,age));
   icon(r.icon,540,centre+37*(1-z),size*(.79+.19*z+.02*sin(age*2)),age);
   header.draw(540,start+size+54+20*(1-z),cream,true);
   copy.draw(540,start+size+header.height+90,'#eeeafa',true);
   const w=840/m;
   rows.forEach((_,j)=>{
     const x=120+j*w;
     rect(x,1610,w-12,7,line,3);
     if(j<=i)rect(x,1610,j<i?w-12:(w-12)*age/(beat.end-beat.start),7,colors[j%3],3);
   });
 }
 for(const [i,time] of [...plan.beats.map(b=>b.start),plan.end].entries()) {
   const u=t-time;
   if(Math.abs(u)<.33)for(let j=0;j<2;j++)
     group(-1200+3350*(u+.24-.036*j)/.49,0,1,.12,()=>rect(-780,-570,1560,3000,j?colors[i%3]:cream));
 }
}
if(movie) movieFrame(); else poster();
}finally{g.restore()}}
