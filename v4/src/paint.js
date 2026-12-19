function paintIcon(ctx,name,x,y,size,t=0){yearPrint(ctx,null,t, String(name||'star'),x,y,size)}
function paint(ctx,data,t=null){yearPrint(ctx,data,t)}
function yearPrint(g,data,t,name,X,Y,S){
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
const movie=t!=null,H=movie?1920:1350,rows=data.rows.slice(0,3),m=rows.length,k=movie?t:3
g.setTransform(g.canvas.width/1080,0,0,g.canvas.height/H,0,0)
g.globalAlpha=1;g.textBaseline='middle'
rect(0,0,1080,H,ink)
function font(n,f){g.font=(f==1?'italic ':f==2?'bold ':'bold ')+n+'px '+(f==2?'Arial,sans-serif':'Georgia,serif')}
function text(a,x,y,n,c=cream,f=0,align='left',w=940){font(n,f);g.textAlign=align;g.fillStyle=c;g.fillText(a,x,y,w)}
function title(a,x,y,w,n,c,center=false){
a=String(a).trim().replace(/\s+/g,' ')
if(!a)return
font(n,0);let width=s=>g.measureText(s).width
let ls=[a],best=width(a)
if(best>w){
let cuts=Array.from(a).map((v,i)=>v==' '?i:0).filter(Boolean)
let chars=Array.from(a)
if(!cuts.length)cuts=[Math.ceil(chars.length/2)]
for(let j of cuts){
let parts=[chars.slice(0,j).join(''),chars.slice(j).join('').trim()]
let b=Math.max(...parts.map(width))
if(b<best){ls=parts;best=b}}
if(best>w*1.8&&chars.length>16){let p=Math.ceil(chars.length/2);ls=[chars.slice(0,p).join(''),chars.slice(p).join('')];best=Math.max(...ls.map(width))}
}
let z=Math.min(n,n*w/best)
ls.forEach((v,j)=>text(v,x,y+(j-.5*(ls.length-1))*z*1.05,z,j?c:cream,j,center?'center':'left',w))}
function brand(y){
const sky=document.getElementById('sky'),sim=document.getElementById('mascot')
if(sky&&sky.naturalWidth){g.save();g.beginPath();g.moveTo(686,y+65);g.lineTo(765,y-65);g.lineTo(1080,y-65);g.lineTo(1080,y+65);g.clip();g.drawImage(sky,687,y-67,393,393*sky.naturalHeight/sky.naturalWidth);g.restore()}
if(sim&&sim.naturalWidth){dot(117,y,61,mint);g.save();g.beginPath();g.arc(117,y,57,0,TAU);g.clip();g.drawImage(sim,60,y-57,114,114*sim.naturalHeight/sim.naturalWidth);g.restore()}
text('r/howChatGPTseesme',202,y-23,46,cream,2,'left',481);text(data.wrapped?'THIS IS ME  ·  2026':'SIMON CARDS',205,y+30,35,mint,2,'left',365);star(598,y+30,17,amber,k*.35)}
const ease=q=>1-(1-Math.min(1,Math.max(0,q)))**3
function orbit(y,z){
group(540,y,1,-.2,()=>{for(let j=0;j<3;j++){let a=z*.49+j*2.09,b=467-j*34,c=338-j*29
ell(0,0,b,c,null,line,2);star(b*cos(a),c*sin(a),18+j*6,colors[j],-a*.45)}})}
function overview(y){
brand(y+100)
title(data.title,66,y+317,936,120,mint)
const step=795/m
rows.forEach((r,i)=>{
let a=y+455+step*i,b=a+step*.5,sz=Math.min(353,step-8)
rect(64,a,952,2,line)
icon(r.icon,220,b,sz,k+i*.22)
text(r.date,413,b-82,33,colors[i],2,'left',405);star(955,b-82,18,colors[i],k*.26)
title(r.text,410,b+24,590,68,colors[i])
})
rect(64,y+1250,952,2,line)
if(data.end)text(data.end,540,y+1296,40,cream,1,'center',922)}
if(!movie||t>=15)overview(movie?213:0)
else{
brand(264)
if(t<3){
orbit(845,t)
group(0,66*(1-ease(t/.88)),1,0,()=>title(data.title,540,835,819,143,mint,true))
rows.forEach((r,i)=>{let a=ease((t-.36-.13*i)/.72)
if(a)icon(r.icon,540+(i-(m-1)/2)*308,1420,292*a,t+1)})}
else{
let d=12/m,i=Math.floor((t-3)/d),a=(t-3)-i*d,r=rows[i],z=ease(a/.67)
text(r.date,540,465,51,colors[i],2,'center',830);orbit(877,a)
icon(r.icon,540,894+95*(1-z),720*(.74+.26*z+.024*sin(a*2)),a)
title(r.text,540,1412+55*(1-z),876,119,colors[i],true)
for(let j=0;j<m;j++){let x=485+139*(j-(m-1)/2);rect(x,1625,110,7,line,3)
if(j<=i)rect(x,1625,j<i?110:110*a/d,7,colors[j],3)}
}}
if(movie)for(let i=0;i<=m;i++){let u=t-3-i*12/m
if(Math.abs(u)<.4)for(let j=0;j<2;j++)group(-1110+3200*(u+.32-.047*j)/.54,0,1,.13,()=>rect(-805,-570,1570,3000,j?colors[i%3]:cream))}
}finally{g.restore()}}
