'use strict';
const ink='#243d47', teal='#24736f', clay='#9d6145', blue='#536e95', gray='#61757c', faint='#94a7aa', grid='#dee6e5', paper='#fff', pale='#eff4f3';
const cols={'F':ink,'Fₐ':clay,'I':teal,'n':clay,'ω':gray,'B':blue,'E':teal,'k':ink,'s':clay,'x':ink};
const lin=(a,b,t)=>a+(b-a)*t;
const seq=(count,fn)=>Array.from({length:count+1},(_,j)=>fn(j/count,j));
const mixP=(a,b,t)=>a.map((x,i)=>lin(x,b[i],t));
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const mul=(a,k)=>a.map(x=>k*x);
const tick=(a,b,n)=>seq(n,t=>lin(a,b,t));
const textWidth=(c,t)=>c.measureText(t).width;
class Pen {
  constructor(canvas) {
    this.el=canvas;this.c=canvas.getContext('2d');this.resize();
  }
  resize(){
    let w=this.el.clientWidth,h=this.el.clientHeight;
    this.w=w;this.h=h;
    const px=clamp(window.devicePixelRatio||1,1.5,3);
    this.el.width=Math.round(w*px);this.el.height=Math.round(h*px);
    this.c.setTransform(this.el.width/w,0,0,this.el.height/h,0,0);
    this.c.lineJoin=this.c.lineCap='round';
    this.fs=clamp(10+w*.008,12,15);
    this.small=w<475;
  }
  start(){this.c.clearRect(0,0,this.w,this.h);this.maps=[]}
  font(size=this.fs,weight=500,math=false) {
    this.c.font=(math?'italic ':'')+weight+' '+size+'px '+(math?'"Cambria Math",Cambria,Georgia,serif':'"Segoe UI",Arial,sans-serif');
  }
  text(x,y,t,color=ink,size=this.fs,align='left',weight=500,math=false,halo=false) {
    const c=this.c;
    this.font(size,weight,math);
    c.textAlign=align;c.textBaseline='middle';
    if(halo){c.lineWidth=4;c.strokeStyle='#ffffffed';c.strokeText(t,x,y)}
    c.fillStyle=color;c.fillText(t,x,y)
  }
  path(points,color=ink,width=1.6,dash=[],fill=null){
    const c=this.c;
    if(!points.length)return;
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let j=1;j<points.length;j++)c.lineTo(points[j][0],points[j][1]);
    if(fill){c.fillStyle=fill;c.closePath();c.fill()}
    if(color&&width){c.strokeStyle=color;c.lineWidth=width;if(dash.length)c.setLineDash(dash);c.stroke();if(dash.length)c.setLineDash([])}
  }
  line(x,y,xx,yy,...style){this.path([[x,y],[xx,yy]],...style)}
  dot(x,y,r,color=teal,edge=null,width=1.5) {
    if(r<=0)return;
    const c=this.c;c.beginPath();c.arc(x,y,r,0,TAU);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  arrow(a,b,color=teal,width=2.2,len=10,halo=false) {
    const x=b[0]-a[0],y=b[1]-a[1],d=hypot(x,y);
    if(d<1.6)return;
    let l=min(len,d*.75),dx=l*x/d,dy=l*y/d;
    const tail=[b[0]-dx*.78,b[1]-dy*.78],head=[b,[b[0]-dx-.41*dy,b[1]-dy+.41*dx],tail,[b[0]-dx+.41*dy,b[1]-dy-.41*dx],b];
    if(halo){this.path([a,tail],paper,width+3);this.path(head,paper,2,[],paper)}
    this.path([a,tail],color,min(width,d*.3));this.path(head,null,0,[],color);
  }
  key(x,y,items,align='left',maxW=this.w-4) {
    let fs=this.fs, sample=this.small?16:22, gap=this.small?14:22;
    const measure=()=>{this.font(fs,600);return items.reduce((v,[t])=>v+sample+7+textWidth(this.c,t)+gap,0)-gap};
    while(measure()>maxW&&fs>10)fs-=.5;
    if(measure()>maxW){gap=9;sample=11}
    if(align==='center')x-=measure()*.5;
    if(align==='right')x-=measure();
    for(const [t,color,d=[]] of items) {
      this.line(x,y,x+sample,y,color,2.4,d);
      this.text(x+sample+7,y,t,color,fs,'left',600);
      x+=sample+7+textWidth(this.c,t)+gap;
    }
  }
  clip(x,y,w,h,fn){
    const c=this.c;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()
  }
}
// Open arrowheads stay outside the data rectangle, clear of points at the limits.
const axisInk='#3c5560';
function coordinateArrow(g,start,end,vertical=false){
  const [x,y]=end,tip=g.small?5.6:6.6,wing=tip*.47;
  g.path([start,end],axisInk,1.5);
  const head=vertical?[[x-wing,y+tip],end,[x+wing,y+tip]]:[[x-tip,y-wing],end,[x-tip,y+wing]];
  g.path(head,axisInk,1.5);
}
function chartFrame(g,{x=0,y=0,w=g.w,h=g.h},opt){
  const {xr=[0,1],yr=[-1,1],xt=tick(...xr,4),yt=[-1,0,1],keys=[],unit,ordinate,
    note='',fx=n=>trim(n),fy=n=>trim(n),last=true}=opt;
  const tight=w<455,compact=g.h<330;
  const font=clamp(g.fs,12,15),size=compact?11:tight?11.5:clamp(font-1,12,14);
  const extension=tight?12:15,gap=tight?6:8;
  // Both parts of a pair reserve exactly the same width for the horizontal unit.
  g.font(font,600);
  const L=x+(opt.pad??(tight?40:52)),R=x+w-extension-gap-textWidth(g.c,unit)-4;
  const U=y+(compact?29:tight?34:40),D=y+h-(last?size+13:7);
  const X=n=>L+(n-xr[0])/(xr[1]-xr[0])*(R-L),Y=n=>D-(n-yr[0])/(yr[1]-yr[0])*(D-U);
  const p=(a,b)=>[X(a),Y(b)];
  // A logarithmic scale has no origin. A cropped range can also exclude zero.
  const ox=xr[0]<0&&xr[1]>0?X(0):L;
  const oy=!opt.logY&&yr[0]<=0&&yr[1]>=0?Y(0):D;
  const header=U-(compact?17:tight?19:22),right=x+w-4;
  g.font(font,500);
  const noteLeft=ox>L, noteWidth=note?textWidth(g.c,note)+12:0;
  const headerEnd=right-(noteLeft?0:noteWidth);
  if(note)g.text(noteLeft?x+3:right,header,note,gray,font,noteLeft?'left':'right');
  if(Array.isArray(ordinate)){
    g.key(ox+gap,header,ordinate,'left',headerEnd-ox-gap);
  }else{
    g.text(ox+gap,header,ordinate,opt.color||axisInk,font,'left',600);
    const afterTitle=ox+gap+textWidth(g.c,ordinate)+12;
    if(keys.length)g.key(headerEnd,header,keys,'right',headerEnd-afterTitle);
  }
  g.font(size);
  const labels=xt.map(fx),spacing=(R-L)/max(1,xt.length-1);
  const pitch=max(...labels.map(t=>textWidth(g.c,t)))+7;
  const stride=max(1,Math.ceil(pitch/spacing));
  for(let i=0;i<xt.length;i++){
    const xx=X(xt[i]);
    if(abs(xx-ox)>.5)g.line(xx,U,xx,D,grid,.95);
    if(last&&(i===xt.length-1||i%stride===0&&(xt.length-1-i)*spacing>=pitch)){
      g.text(xx,D+size+3,labels[i],gray,size,'center');
    }
  }
  const step=max(1,Math.ceil((size+2)*(yt.length-1)/max(D-U,1)));
  for(let i=0;i<yt.length;i++){
    const yy=Y(yt[i]);
    if(abs(yy-oy)>.5)g.line(L,yy,R,yy,grid,.95);
    const cornerZero=last&&xr[0]===0&&yt[i]===0&&abs(yy-D)<.5;
    if(i%step===0&&!cornerZero){
      const value=fy(yt[i]);
      g.font(size);
      const fs=min(size,size*(L-x-9)/max(textWidth(g.c,value),1));
      g.text(L-8,yy,value,gray,fs,'right');
    }
  }
  for(const t of xt)if(abs(X(t)-ox)>.5)g.line(X(t),oy-2.1,X(t),oy+2.1,axisInk,1.05);
  for(const t of yt)if(abs(Y(t)-oy)>.5)g.line(ox-2.1,Y(t),ox+2.1,Y(t),axisInk,1.05);
  coordinateArrow(g,[L,oy],[R+extension,oy]);
  coordinateArrow(g,[ox,D],[ox,header],true);
  g.text(R+extension+gap,oy,unit,axisInk,font,'left',600);
  return {L,R,U,D,X,Y,p};
}
function gridFrame(g,box,opt){
  const {x=0,y=0,w=g.w,h=g.h}=box;
  const {xr=[0,1],yr=[-1,1],xt=tick(...xr,4),yt=[-1,0,1],keys=[],unit='',note='',fx=n=>trim(n),fy=n=>trim(n),last=true}=opt;
  const f=g.fs, tight=w<455;
  const L=x+(opt.pad??(tight?38:52)),R=x+w-(tight?18:23);
  const compact=g.h<330;
  const U=y+(opt.head??(compact?28:tight?36:46)),D=y+h-(last?(unit?(compact?42:tight?49:56):35):9);
  const X=n=>L+(n-xr[0])/(xr[1]-xr[0])*(R-L), Y=n=>D-(n-yr[0])/(yr[1]-yr[0])*(D-U);
  const p=(a,b)=>[X(a),Y(b)];
  const header=y+(U-y)*.36;
  const size=compact?11:tight?11.5:clamp(f-1,12,14);
  if(keys.length){g.font(f,500);g.key(L,header,keys,'left',R-L-(note?textWidth(g.c,note)+10:0))}
  if(note)g.text(R,header,note,gray,f,'right',500);
  for (const v of xt) {
    g.line(X(v),U,X(v),D,abs(v)<1e-8?faint:grid,abs(v)<1e-8?1.2:1);
    if(last)g.text(X(v),D+size+6,fx(v),gray,size,'center');
  }
  for (const v of yt) {
    g.line(L,Y(v),R,Y(v),abs(v)<1e-8?faint:grid,abs(v)<1e-8?1.2:1);
    const count=max(1,Math.ceil((size+2)*(yt.length-1)/(D-U)));
    if(yt.indexOf(v)%count===0)g.text(L-10,Y(v),fy(v),gray,size,'right');
  }
  if(last&&unit)g.text((L+R)/2,D+size+6+(compact?16:tight?20:24),unit,ink,size,'center',600);
  return {L,R,U,D,X,Y,p};
}
function plot(g,box,opt){
  const {y=0,h=g.h}=box,{xr=[0,1],yr=[-1,1]}=opt,f=g.fs;
  const {L,R,U,D,X,Y,p}=opt.ordinate?chartFrame(g,box,opt):gridFrame(g,box,opt);
  const curve=(fn,col=teal,width=2.6,dash=[],from=xr[0],to=xr[1],n=max(200,Math.ceil(R-L)))=>{
    g.clip(L-1,U-2,R-L+2,D-U+4,()=>g.path(seq(n,t=>{const v=lin(from,to,t);return p(v,fn(v))}),col,width,dash));
  };
  function point(a,b,color=teal,r=4.8){g.dot(X(a),Y(b),r,color,paper,1.8)}
  function vertical(a,color=faint,dash=[4,5],lo=yr[0],hi=yr[1]){g.path([p(a,lo),p(a,hi)],color,1.35,dash)}
  function horizontal(b,color=faint,dash=[4,5],lo=xr[0],hi=xr[1]){g.path([p(lo,b),p(hi,b)],color,1.3,dash)}
  function tag(a,b,label,col=ink,dy=-16,dx=0,align='center'){
    g.font(f,600);const len=textWidth(g.c,label);
    const start=align==='center'?len/2:align==='right'?len:0;
    g.text(clamp(X(a)+dx,L+start+2,R-len+start-2),clamp(Y(b)+dy,U+7,D-8),label,col,f,align,600,false,true);
  }
  const map=fn=>g.maps.push({left:L,right:R,top:y,bottom:y+h,fn:s=>fn(lin(xr[0],xr[1],s))});
  return {L,R,U,D,X,Y,p,curve,point,vertical,horizontal,tag,map};
}
