function draw(c,id,p,k){
const {sin,cos,PI:P,exp,sqrt,abs,min,max,atan,log10,pow}=Math,T=P*2,t=T*p,A='#50e1ce',B='#ff957a',Y='#ffda73',W='#f0f5fb',G='#a4b8cf',D='#324861',K='#101f33',F='#82afff',s=sin(t),u=cos(t),w=(1-u)/2
c.fillStyle=K;c.fillRect(0,0,600,460);c.lineJoin=c.lineCap='round'
function txt(x,y,a,col=W,z=22,align='left'){c.font='500 '+z+'px "Segoe UI",Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(a,x,y)}
function path(ps,col=D,l=2,fill=false){c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=l;c.stroke()}}
const line=(x,y,X,H,...a)=>path([[x,y],[X,H]],...a)
function dot(x,y,r,col,fill=true,l=2){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=c.strokeStyle=col;c.lineWidth=l;fill?c.fill():c.stroke()}
function arr(x,y,X,H,col=A,l=4){let a=X-x,b=H-y,r=Math.hypot(a,b);if(r<1)return;let h=min(r,l*3+3),i=a*h/r,j=b*h/r;line(x,y,X-i*.6,H-j*.6,col,min(r/3,l));path([[X,H],[X-i+.41*j,H-j-.41*i],[X-i-.41*j,H-j+.41*i]],col,1,true)}
function curve(fn,col,l=3,n=200){path(Array.from({length:n+1},(_,i)=>fn(i/n)),col,l)}
function dash(fn){c.setLineDash([6,7]);fn();c.setLineDash([])}
const fmt=(a,n=2)=>(abs(a)<.5*10**(-n)?0:a).toFixed(n).replace('.',','), mid=(y,str,col=W,z=23)=>txt(300,y,str,col,z,'center')
function graph(y,h,f,col,q=p,x=42,L=516){line(x,y,x+L,y);curve(a=>[x+L*a,y-h*f(a)],col);if(q!=null)dot(x+L*q,y-h*f(q),6,col)}
function bar(y,q,col,name,val){txt(30,y,name,col,21);line(235,y,457,y,D,10);if(q>0)line(235,y,235+222*q,y,col,10);txt(572,y,val,col,21,'right')}
function cross(x,y){dot(x,y,8,D,false);line(x-5,y-5,x+5,y+5);line(x-5,y+5,x+5,y-5)}
function iso(angle,cx,cy){return (x,y,z)=>[cx+x*cos(angle)-y*sin(angle),cy+.43*(x*sin(angle)+y*cos(angle))-.9*z]}
switch(id){
case '09-2':case '09-4':{
let cam=id=='09-2',q=cam?min(1,max(0,(p-.18)/.73)):p
for(let i of [-1,1]){
let y=180+i*128,col=i>0?A:B
line(45,y,555,y,col,9);txt(18,y,i>0?'−':'+',col,24)
for(let j=0;j<10;j++){
let x=66+j*52+(cam?0:i*12),h=cam?q:((q*(i>0?1.37:1.91)*k/100+j*.318)%1)*2-1
if(cam&&p*6<j/10)continue
let Y=180+i*(cam?12+100*h:112*h);dot(x,Y,12,i>0?B:A);txt(x,Y,i>0?'+':'−',K,20,'center')
}}
if(cam&&p<.18){let X=40+520*p/.18;dot(X,180,16,Y);txt(X,178,'α',K,21,'center')}
mid(361,cam?'Время дрейфа   '+fmt(q*4/k)+' мс':'Скорости дрейфа',W,25)
mid(414,cam?'До электрода   '+fmt(2*(1-q))+' см':'v₊ = '+fmt(.00685*k)+' м/с      v₋ = '+fmt(.00955*k)+' м/с',G);break}
case '10-1':{
const r=a=>58*(1+k*(.5-a)/10),R=a=>(58/r(a))**2
for(let i=0;i<=26;i++){let a=i/26;line(55+490*a,137-r(a),55+490*a,137+r(a),D,1)}
for(let i of [-1,1])line(55,137+i*r(0),545,137+i*r(1),G,3)
line(55+490*w,137-r(w),55+490*w,137+r(w),A,12)
mid(32,'Диаметр сечения   '+fmt(10+k*(.5-w))+' мм',A)
txt(42,249,'Сопротивление слоя относительно цилиндра',G,20)
dash(()=>line(55,344,545,344,G));graph(420,76,R,Y,w,55,490);txt(47,301,'× '+fmt(R(w)),Y);txt(555,418,'x',G);break}
case '10-5':{
const U=i=>i+300*i**(5/3);let a=0,b=1;for(let i=0;i<45;i++){let m=(a+b)/2;if(U(m)+k*m>200)b=m;else a=m}
let x=i=>64+480*U(i)/250,y=i=>346-300*i,z=min(1,200/k)
txt(26,32,'I, А',G);line(64,54,64,346);line(64,346,550,346);txt(548,367,'U, В',G,19,'right')
curve(h=>[x(h*.89),y(h*.89)],A);line(64+480*(200-k*z)/250,y(z),448,346,B)
dot(x(.89*w),y(.89*w),6,A);dot(x(a),y(a),9,Y);dash(()=>path([[64,y(a)],[x(a),y(a)],[x(a),346]],Y,1))
txt(130,38,'Лампа',A);txt(240,38,'Нагрузочная прямая',B);mid(412,fmt(U(a),1)+' В     •     '+fmt(a,3)+' А     •     '+fmt(U(a)*a,1)+' Вт на лампе',Y);break}
case '11-1':{
let proj=iso(.46,300,148),r=130,pt=(a,b)=>proj(a,b*u,-b*s),v=[[r,0],[0,r],[-r,0],[0,-r],[r,0]].map(e=>pt(...e))
for(let a=-210;a<=210;a+=70)arr(...proj(a,-137,0),...proj(a,137,0),D,3)
path(v,'#50e1ce22',1,true);path(v,A,5);dash(()=>line(...pt(-185,0),...pt(185,0),G));arr(300,148,...proj(0,106*s,106*u),Y)
for(let i=0;i<4;i++){let [x,y]=v[i],[X,H]=v[i+1],m=.5-.17*u;arr((x+X)/2,(y+H)/2,x+m*(X-x),y+m*(H-y),W,4)}
txt(25,27,'B',G);arr(84,14,58,36,G,3);txt(542,27,'n',Y);txt(30,301,'Поток',A);txt(555,301,'I = '+fmt(-10*P*k/30*u,1)+' А',W,22,'right')
graph(378,55,h=>sin(T*h),A);graph(378,55,h=>-cos(T*h),W);break}
case '11-2':{
const v=h=>1-exp(-6*h),x=105+375*(6*p-v(p))/5.003
for(let i=0;i<9;i++)for(let j=0;j<3;j++)cross(67+i*56,92+j*47)
path([[43,60],[549,60],[549,215],[43,215]],G,5);line(x,56,x,220,A,9)
arr(x,124,x+94*k/2,124,Y);arr(x,124,x-94*k*v(p)/2,124,B);arr(x,194,x,194-48*v(p),W)
txt(31,29,'F',Y);txt(95,29,'Сила Ампера',B);txt(306,29,'Ток',W);txt(529,29,'B',G);cross(562,29)
mid(268,'v = '+fmt(k*v(p),3)+' мм/с     •     предел '+fmt(k,1)+' мм/с',A)
dash(()=>line(42,321,558,321,G));graph(414,93,v,A);txt(533,437,'6τ',G,19);break}
case '11-3':{
let x=300,y=164;dot(x,y,115,B,false,10)
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){let X=x+i*49,H=y+j*49;dot(X,H,12,D,false);if(u>=0)dot(X,H,6*u,A);else for(let m of [-1,1])line(X+7*u,H+7*m*u,X-7*u,H-7*m*u,A,3)}
for(let i=0;i<4;i++){let a=i*P/2;arr(x+115*cos(a),y+115*sin(a),x+115*cos(a-.26*s),y+115*sin(a-.26*s),Y)}
txt(25,33,'B',A);dot(69,33,10,A,false);dot(69,33,3,A);dot(102,33,10,A,false);for(let j of [-1,1])line(96,33+j*6,108,33-j*6,A);txt(513,33,'Ток',Y);let J=.000314159*800*P*k*.001/(2e-8*P*.02/3e-6)
bar(339,s*s*(k/15)**2,B,'Нагрев',fmt(J*J*s*s*.418879,0)+' мВт')
graph(410,29,h=>cos(T*h),A);graph(410,29,h=>sin(T*h),Y);break}
case '11-4':{
const h=iso(.15,300,151),r=195/(1+k),R=r*(1+w*k)
for(let z of [-43,43])for(let l of [r,195])curve(a=>h(l*cos(a*T),l*sin(a*T),z),G,2)
for(let i=0;i<36;i++){let a=i*T/36,f=(l,z)=>h(l*cos(a),l*sin(a),z);path([f(r,43),f(195,43),f(195,-43)],D,3)}
curve(a=>h(R*cos(a*T),R*sin(a*T),47),A,3);for(let i=0;i<4;i++){let a=P*i/2;arr(...h(R*cos(a),R*sin(a),47),...h(R*cos(a+.19),R*sin(a+.19),47),A,4)}
mid(310,'B(s) / B(r) = '+fmt(r/R),A);graph(437,90,h=>1/(1+k*h),Y,w);txt(42,425,'r',G);txt(553,425,'r + a',G,20,'right');break}
case '12-1':{
path([[92,135],[92,63],[210,63]],G,4);path([[390,63],[508,63],[508,135]],G,4);path([[92,160],[92,231],[508,231],[508,160]],G,4)
curve(h=>[210+180*h-11*sin(h*12*P),63-19*(1-cos(h*12*P))],Y,4)
for(let i=0;i<2;i++){let x=i?508:92,col=i?B:A,q=i?w:1-w
for(let j of [135,160]){line(x-47,j,x+47,j,col,6);for(let n=0;n<7*q-.4;n++)txt(x-40+n*13,j+(j==135?-18:18),j==135?'+':'−',col,18,'center')}
txt(x,270,fmt(k*q,1)+' В',col,23,'center')}
for(let j=0;j<10;j++){let x=104+((j*39+190*w)%390);dot(600-x,231,4,W);let h=(x-210)/180;if(h>=0&&h<=1)dot(x-11*sin(h*12*P),63-19*(1-cos(h*12*P)),4,W);else dot(x,63,4,W)}
arr(300,188,300+70*s,188,W);mid(139,'Ток',W)
graph(425,104,h=>(1+cos(T*h))/2,A);graph(425,104,h=>(1-cos(T*h))/2,B);break}
case '12-2':{
let beta=k*500,d=sqrt(1e7-beta*beta),L=.009,f=h=>exp(-beta*h*L)*(cos(d*h*L)+beta/d*sin(d*h*L)),g=h=>sqrt(1e7)/d*exp(-beta*h*L)*sin(d*h*L),a=f(p)**2,b=g(p)**2
mid(32,'t = '+fmt(p*9,1)+' мс     •     W₀ = 20 мДж')
dash(()=>line(42,151,558,151,G));graph(244,186,h=>f(h)**2+g(h)**2,W);graph(244,186,h=>f(h)**2,A);graph(244,186,h=>g(h)**2,F)
;[a,b,max(0,1-a-b)].forEach((q,i)=>bar(296+i*58,q,[A,F,B][i],['Конденсатор','Катушка','Тепло'][i],fmt(q*100,1)+' %'));break}
case '12-3':case '13-3':{
let shift=id=='12-3',e=shift?k*w/100:0,f0=shift?20:sqrt(110),lo=shift?19.7:8.5,L=shift?.6:4
let amp=(h,a,m)=>1/Math.hypot(1,(shift?200:sqrt(330)/m)*((lo+L*h)/f0-f0/((lo+L*h)*(1+a))))
let q=shift?.5:p
mid(37,'Резонанс   '+fmt(f0/sqrt(1+e),3)+' кГц',A,26)
txt(42,88,'U / Uмакс',G,20);dash(()=>graph(341,221,h=>amp(h,0,1),D,null))
graph(341,221,h=>amp(h,e,k),A,null)
if(!shift){dash(()=>line(42,230.5,558,230.5,G));for(let f of [10,11]){let x=42+516*(f-lo)/L;line(x,341,x,230.5,D);txt(x,362,f,G,18,'center')}}
let x=42+516*q;line(x,95,x,341,Y,1);dot(x,341-221*amp(q,e,k),7,Y)
txt(42,362,fmt(lo,1),G,18);txt(555,362,fmt(lo+L,1)+' кГц',G,18,'right')
mid(416,fmt(lo+q*L,2)+' кГц    •    '+fmt(100*amp(q,e,k),1)+' % от максимума',Y);break}
case '12-4':{
let f=h=>h<.18?0:h<.24?(h-.18)/.06:cos((h-.24)*T*2/.76),g=h=>1-min(1,max(0,(h-.18)/.06))
txt(38,41,'Внешнее потокосцепление',A);graph(168,85*k/10,g,A)
txt(38,224,'Ток в катушке',Y);graph(341,92*k/10,f,Y)
dash(()=>line(166,66,166,440,G));txt(174,191,'t₀',G);txt(560,41,fmt(k*g(p),1)+' мВб',A,22,'right');txt(560,224,fmt(f(p),2)+' Φ/L',Y,22,'right');break}
case '12-5':{
for(let [i,r] of [k/100,1,2].entries()){
let d=sqrt(abs(1-r*r)),col=[A,Y,B][i],f=h=>{let z=h*11;return exp(-r*z)*(i===1?1+z:i===0?cos(z*d)+r/d*sin(z*d):Math.cosh(z*d)+r/d*Math.sinh(z*d))}
txt(40+179*i,39,fmt(r*100,0)+' Ом',col)
graph(264,174,f,col)}
txt(42,69,'q / q₀',G,18);txt(558,380,'1,1 мс',G,19,'right');mid(431,'Критическое сопротивление   100 Ом',Y,21);break}
case '13-2':{
let a=k*P/50,m=1/Math.hypot(1,a),phi=atan(a)
txt(40,34,'Вход',G);txt(176,34,'Выход',A);txt(558,34,'φ = −'+fmt(phi*180/P,1)+'°',A,22,'right')
graph(152,75,h=>sin(4*P*h-t),G,null);graph(152,75,h=>m*sin(4*P*h-t-phi),A,null)
line(42,256,558,256);txt(42,289,'Амплитуда',A,19);txt(340,289,'Фаза',Y,19)
for(let j=0;j<2;j++){let x=42+j*298,f=h=>j?1-2*atan(h*1.6*P)/P:1/Math.hypot(1,h*1.6*P)
graph(410,92,f,j?Y:A,k/80,x,216);dash(()=>line(x+216/(1.6*P),315,x+216/(1.6*P),410,G));txt(x,432,'0',G,17);txt(x+216,432,'80 кГц',G,17,'right')}break}
case '13-4':{
let xl=1000*k,xc=1000/k,I=100/Math.hypot(5,xl-xc),vals=[5*I,xl*I,xc*I,100],ang=[t,t+P/2,t-P/2,t+atan((xl-xc)/5)],r=170
dot(205,221,r,D,false);line(21,221,389,221);line(205,37,205,405)
for(let i of [3,1,2,0]){let v=vals[i],a=ang[i],col=[A,F,B,Y][i],h=37*log10(1+v)
arr(205,221,205+h*cos(a),221-h*sin(a),col,i==3?10:4)
txt(414,69+84*i,['R','L','C','Сумма'][i],col,20);txt(414,101+84*i,fmt(v,1)+' В',W,22)}
mid(431,'Ток   '+fmt(I)+' А     •     f₀ = 1,59 МГц',G,21);break}
case '14-1':{
let a=h=>(h*6-3)/k,f=h=>exp(-(a(h)**2))
txt(42,38,'Напряжённость Eₓ / E₀',A);arr(42+w*516,79,42+w*516+72*f(w),79,A);txt(42,233,'Плотность ρ / ρ₀',B)
for(let y of [180,349])line(300,y-103,300,y+ (y==180?10:96))
graph(180,100,f,A,w);graph(349,98,h=>-2*a(h)*f(h),B,w)
dash(()=>line(42+516*w,65,42+516*w,440,G));txt(552,202,'x',G);txt(552,370,'x',G);break}
case '14-2':{
line(74,225,526,225);line(300,33,300,418);dot(300,225,136,D,false)
for(let j=0;j<=20;j++){let f=j==20?t:j*T/20,x=300+136*k*cos(f),y=225-136*k*sin(f)
dot(x,y,j==20?6:3,j==20?Y:G);arr(x,y,x+48*k*k*cos(2*f),y+48*k*k*sin(2*f),j==20?Y:A,j==20?6:3);if(j==20)line(300,225,x,y,Y,2)}
txt(33,33,'φ = '+fmt(360*p,0)+'°',Y);txt(560,33,'B / B₀ = '+fmt(k*k),A,21,'right');txt(529,225,'x',G);txt(279,29,'y',G);mid(437,'Поворот B   −'+fmt(720*p,0)+'°',Y);break}
case '14-3':{
for(let [i,a] of [0,k*P/180,P].entries()){
let y=79+150*i,x=105,r=54,b=cos(t-a)
line(x-70,y,x+70,y);line(x,y-68,x,y+68);txt(x+65,y+14,'y',G,16);txt(x+9,y-62,'z',G,16)
curve(h=>[x+r*cos(T*h),y-r*cos(T*h-a)],G,1.5)
arr(x,y,x+r*u,y,A);arr(x,y,x,y-r*b,B);arr(x,y,x+r*u,y-r*b,Y)
txt(205,y-43,fmt(a*180/P,0)+'°   '+(a==0||a==P?'Линейная':a==P/2?'Круговая':'Эллиптическая'),Y,21)
graph(y+17,34,h=>cos(T*h),A,p,205,352);graph(y+17,34,h=>cos(T*h-a),B,p,205,352)
if(i<2)line(29,y+75,571,y+75)}break}
case '14-4':{
let a=w*P/2,b=cos(a),v=sin(a)
for(let j=0;j<7;j++)arr(90+j*70,315,90+j*70,52,D,3)
arr(300,309,300,47,A,5);line(300-147*b,185-147*v,300+147*b,185+147*v,B,10);arr(300,185,300+130*v,185-130*b,Y,6)
txt(42,30,'B',A);txt(123,30,'Кольцо',B);txt(465,30,'Нормаль',Y)
mid(365,'α = '+fmt(a*180/P,1)+'°',Y);bar(417,b,'#50e1ce','Амплитуда',fmt(.65843*k/5*b,2)+' мВ');break}
case '15-2':{
let h=iso(k*P/180,300,196),r=164,b=105
for(let z of [-76,76])path([h(-r,-b,z),h(r,-b,z),h(r,b,z),h(-r,b,z),h(-r,-b,z)],D)
for(let x of [-1,1])for(let y of [-1,1])line(...h(x*r,y*b,-76),...h(x*r,y*b,76))
for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
let x=i*r/4,y=j*b/3,a=P*i/8,d=P*j/6
arr(...h(x,y,0),...h(x,y,74*u*cos(a)*cos(d)),A,3)
arr(...h(x,y,0),...h(x+32*cos(a)*sin(d)*s,y-32*b/r*sin(a)*cos(d)*s,0),B,3)}
bar(385,u*u,A,'Электрическая',fmt(u*u*100,0)+' %');bar(431,s*s,B,'Магнитная',fmt(s*s*100,0)+' %');break}
case '15-3':case '15-4':{
let metal=id=='15-3',depth=metal?1e6*sqrt(2e-8/(P*k*1e9*4e-7*P)):1/sqrt((P/2)**2-(T*k/300)**2),scale=metal?' мкм':' мм',m=Math.log(10)
txt(38,35,metal?'Поле в металле':'Поле в канале',A);txt(561,35,'x = '+fmt(3*depth,2)+scale,G,21,'right')
for(let i of [-1,1]){dash(()=>graph(155,i*80,h=>exp(-3*h),G,null));if(!metal)line(42,155+i*85,558,155+i*85,D,6)}
graph(155,80,h=>exp(-3*h)*cos(t-(metal?3*h:0)),A,null)
txt(42,278,'Мощность   P / P₀',Y);graph(423,123,h=>exp(-6*h),Y,null)
let x=42+516*m/3;dash(()=>line(x,69,x,423,G));dot(x,421.77,6,Y);txt(x-10,372,'1 % при '+fmt(m*depth,2)+scale,Y,21,'right');break}
case '15-5':{
let r=sqrt(k/100),a=h=>cos(4*P*h-t),b=h=>r*cos(4*P*h+t)
for(let [i,f] of [a,b,h=>a(h)+b(h)].entries()){
let y=[87,214,375][i],col=[A,B,Y][i];txt(36,y-(i==2?79:56),['Падающая','Отражённая','Сумма'][i],col)
if(i<2)arr(i?545:449,y-56,i?449:545,y-56,col,3)
else{txt(555,296,'КСВ = '+(r==1?'∞':fmt((1+r)/(1-r))),Y,22,'right')
for(let j of [-1,1])dash(()=>graph(y,34*j,h=>sqrt(1+r*r+2*r*cos(8*P*h)),G,null))}
graph(y,i==2?34:42,f,col,null)}
break}
}}



