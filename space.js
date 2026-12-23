'use strict';
// Orthographic camera. Positive depth points toward the viewer.
class Space {
  constructor(g,cam,radius) {
    this.g=g;this.L=cam.layers;this.queue=[];this.labels=[];
    const {yaw:u,pitch:v,zoom:z}=cam;
    this.scale=min(g.w*.47,(g.h-48)*.535)/radius*z;
    this.center=[g.w*.5,g.h*.5+16];
    this.width=clamp(this.scale*.026,1.5,3.1);
    const su=sin(u),cu=cos(u),sv=sin(v),cv=cos(v);
    this.project=([x,y,z])=>{
      const a=x*su+y*cu;
      return [this.center[0]+(x*cu-y*su)*this.scale,this.center[1]-(a*sv+z*cv)*this.scale,z*sv-a*cv];
    };
  }
  put(points,draw,bias=0){
    const p=points.map(this.project);
    this.queue.push([p.reduce((z,a)=>z+a[2],0)/p.length+bias,()=>draw(p)]);
  }
  face(P,fill='#dce5e539',line=null){
    this.put([...P,P[0]],p=>this.g.path(p,line,1,[],fill),-.1);
  }
  line(a,b,col=faint,width=1.1,dash=[],bias=0){
    this.put([a,b],p=>this.g.path(p,col,width,dash),bias)
  }
  stroke(P,col,width,dash=[],bias=0){
    this.put(P,p=>this.g.path(p,col,width,dash),bias)
  }
  wire(a,b,w=.076,metal=false,n=7) {
    const g=this.g;
    const r=clamp(w*this.scale,2,34);
    for(let i=0;i<n;i++){
      this.put([mixP(a,b,i/n),mixP(a,b,(i+1)/n)],([p,q])=>{
        const dx=q[0]-p[0],dy=q[1]-p[1],len=hypot(dx,dy);
        if(len<.0001){g.dot(p[0],p[1],r*.5,ink);return}
        const l=dy*r*.5/len,m=dx*r*.5/len;
        const gradient=g.c.createLinearGradient(p[0]-l,p[1]+m,p[0]+l,p[1]-m);
        const colors=metal?['#835c44','#c99873','#f1d7b7','#bd8a66','#895f49']:['#425963','#829499','#e5ebeb','#879b9f','#4d6068'];
        if(m>0||(!m&&l<0))colors.reverse();
        colors.forEach((c,i)=>gradient.addColorStop(i/4,c));
        g.path([p,q],gradient,r);
      });
    }
  }
  path(P,w,metal=false,n=1){
    for(let j=1;j<P.length;j++)this.wire(P[j-1],P[j],w,metal,n)
  }
  tag(a,t,color=ink,offset=[0,-15],plain=false){
    this.labels.push({p:this.project(a),t,color,offset,plain});
  }
  arrow(a,b,col,label='',off=[0,-17],w=1,over=false,bias=0){
    const g=this.g;
    this.put([a,b],([A,B])=>g.arrow(A,B,col,this.width*w,clamp(this.width*4*w,7,17),over),bias);
    if(label&&hypot(...this.project(a).slice(0,2).map((x,i)=>x-this.project(b)[i]))>12)this.tag(b,label,col,off);
  }
  // Tangent arrows follow the sign of conventional current.
  current(a,b,sign=1,label=false,offset=[0,-19],at=.5){
    if(!this.L.I||abs(sign)<1e-5)return;
    const len=hypot(...plus(b,mul(a,-1)));
    const t=min(.38,.23/len)*Math.sign(sign);
    this.arrow(mixP(a,b,at-t),mixP(a,b,at+t),teal,label?'I':'',offset,1.35,true,6);
  }
  box(x,y,z,fill='#dbe5e534'){
    const ends=[-z,z].map(h=>[[-x,-y,h],[x,-y,h],[x,y,h],[-x,y,h]]);
    for(let u of ends)this.face(u,fill);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      for(const ring of ends)this.line(ring[i],ring[j],gray,1.35);
      this.line(ends[0][i],ends[1][i],gray,1.35);
      this.face([ends[0][i],ends[0][j],ends[1][j],ends[1][i]],fill);
    }
  }
  finish(){
    const g=this.g;
    g.clip(0,32,g.w,g.h-32,()=>this.queue.sort((a,b)=>a[0]-b[0]).forEach(w=>w[1]()));
    const used=[];
    for(const {p,t,color,offset:[dx,dy],plain} of this.labels){
      const f=plain?g.fs:clamp(g.fs+4,16,20);
      g.font(f,plain?500:600,!plain);
      const half=textWidth(g.c,t)/2+4;
      if(p[0]<-30||p[0]>g.w+30||p[1]<12||p[1]>g.h+30)continue;
      let X=clamp(p[0]+dx,half+3,g.w-half-3),Y=clamp(p[1]+dy,51,g.h-15);
      for(const d of [0,22,-22,44,-44,66]){
        const yy=clamp(Y+d,51,g.h-15);
        if(used.every(([x,y,r])=>abs(yy-y)>19||abs(x-X)>r+half)){Y=yy;break}
      }
      used.push([X,Y,half]);
      if(hypot(X-p[0],Y-p[1])>32)g.line(p[0],p[1],X,Y,faint,1);
      g.text(X,Y,t,color,f,'center',plain?500:600,!plain,true);
    }
  }
}

function frameGeometry(v){
  const e=.082*v.length, radius=e*Math.SQRT2, diagonal=v.axis==='diagonal';
  const rotor=(x,y)=>[x,y*cos(v.angle),y*sin(v.angle)];
  // Both point orders have the same orientation relative to the chosen normal.
  const coords=diagonal?[[radius,0],[0,radius],[-radius,0],[0,-radius]]:[[e,-e],[e,e],[-e,e],[-e,-e]];
  const corners=coords.map(([x,y])=>rotor(x,y));
  const pivot=diagonal?radius:e;
  const bearings=[[-pivot,0,0],[pivot,0,0]];
  return {corners,bearings,pivot,rotor,radius,diagonal};
}
function drawLoop(m,v){
  const g=m.g,L=m.L,O=[0,0,0];
  const {corners,bearings,radius,diagonal}=frameGeometry(v);
  const V=[...corners,corners[0]], scale=m.scale;
  const span=max(1.54,radius+.37), cap=span-.18;
  const length=clamp(.93*sqrt(v.field),.18,1.27)*max(1,radius/1.45);
  if(L.B&&v.field>0){
    for(let i=-2;i<=2;i++){
      const x=i*span*.359,b=v.fieldDir*length;
      m.arrow([x,b,0],[x,-b,0],i===2?blue:'#91a8bf',i===2?'B':'',[v.fieldDir*14,v.fieldDir*9],i===2?1:.7,false,-2);
    }
  }
  m.face(V,'#407e7814');m.path(V,.074,true,12);
  m.line([-span,0,0],[span+.045,0,0],ink,1.45,[6,5],3);
  if(L['ω']&&v.omega>0){
    const arc=seq(60,t=>{
      const th=(v.spin===1?t:1-t)*4.8+.12;
      return [cap,.28*cos(th),.28*sin(th)];
    });
    m.stroke(arc,ink,1.9,[],4);
    m.arrow(arc[51],arc[60],ink,'',[0,0],1.03,false,5);
    m.tag(arc[32],'ω',ink,[16,-9]);
  }
  const normal=[0,-sin(v.angle),cos(v.angle)];
  if(L.n)m.arrow(O,mul(normal,max(.85,min(radius*.78,1.2))),clay,'n',[-11,-13],1.04,true,4);
  for(let i=0;i<4;i++){
    const mid=(diagonal||i%2===1) ? .5 : .72;
    const unit=abs(v.I)>1e-10?v.I:0;
    if(!L.I||!unit)continue;
    const offset=(diagonal?min(.18,.23/(v.length*.164)):(i%2===1 ? .165 : .125))*Math.sign(unit);
    const start=mixP(V[i],V[i+1],mid-offset),end=mixP(V[i],V[i+1],mid+offset);
    m.arrow(start,end,teal,i===1?'I':'',[0,-17],1.24,true,5);
  }
  for(const pt of bearings){
    m.put([pt],([a])=>{
      const r=clamp(scale*.037,3.7,6);
      g.dot(a[0],a[1],r,paper,ink,1.55);
      g.dot(a[0],a[1],r*.42,ink);
    },7);
  }
  const low=corners.reduce((p,q)=>m.project(p)[1]>m.project(q)[1]?p:q);
  m.tag(low,'ℓ = '+trim(v.length,1)+' см',gray,[0,19],true);
}
function space(g,v,cam){
  const {k,p,a,s,c,id}=v,L=cam.layers;
  const m=new Space(g,cam,{'11-1':max(1.6,.082*v.length*Math.SQRT2+.43),'11-2':2.09,'11-3':1.39,'11-4':1.59,'14-4':max(1.54,v.radius*.0515+.31),'15-2':1.84,'15-4':1.92}[id]);
  const O=[0,0,0],circle=(r,t,z=0)=>[r*cos(t),r*sin(t),z];
  switch(id){
    case '11-1':drawLoop(m,v);break;
    case '11-2':{
      const x=-1.48+(k?2.47*(6*p-v.rate)/(5+exp(-6)):0),y=.087*v.gap,z=sqrt(v.field/10);
      const rails=[[-1.77,-y,0],[1.67,-y,0],[1.67,y,0],[-1.77,y,0]];
      m.path(rails,.093,false,22);
      if(L.B)for(let a of [-1.31,-.46,.39,1.24])for(let b of [-.63*y,.63*y]){
        const end=a===1.24&&b>0;
        m.arrow([a,b,-.53*z],[a,b,.62*z],end?blue:'#91a8ba',end?'B':'',[0,-15],end?1.15:.77);
      }
      m.wire([x,-y-.19,.062],[x,y+.19,.062],.135,true,14);
      m.face([[x,-y,0],[1.67,-y,0],[1.67,y,0],[x,y,0]],'#24736f0d');
      const loop=[[x,y,.08],[x,-y,.08],[1.67,-y,0],[1.67,y,0],[x,y,.08]];
      for(let i=0;i<4;i++)m.current(loop[i],loop[i+1],v.I,i===0,[-17,0],i===0?.65:.5);
      const r=[x,0,.11],len=k?.66*sqrt(k):0;
      if(L.F)m.arrow(r,[x+len,0,.11],ink,'F',[5,-17],1.28,true,5);
      if(L['Fₐ'])m.arrow(r,[x-len*v.rate,0,.11],clay,'Fₐ',[-5,-17],1.28,true,5);
      m.tag([1.67,0,0],'L = '+trim(v.gap)+' см',gray,[47,7],true);break;
    }
    case '11-3':{
      const scale=min(.056,1.27/(v.diameter+v.thick)),R=scale*v.diameter,h=scale*v.height;
      const r=R-scale*v.thick,b=R+scale*v.thick;
      for(let i=0;i<108;i++){
        const t=TAU*i/108,u=TAU*(i+1)/108;
        for(let z of [h,-h])m.face([circle(r,t,z),circle(b,t,z),circle(b,u,z),circle(r,u,z)],'#dbbd8d');
        for(let q of [b,r]){
          const l=m.project(circle(1,t))[2]*(q===b?1:-1),value=Math.round(168+40*l+14*cos(3*t));
          const col='rgb('+value+','+Math.round(.82*value)+','+Math.round(.59*value)+')';
          m.face([circle(q,t,h),circle(q,u,h),circle(q,u,-h),circle(q,t,-h)],col,col);
        }
      }
      if(L.B)for(let i=0;i<7;i++){
        const f=i===6?0:.53*R, t=i*TAU/6, z=c*.72*k/10;
        m.arrow(circle(f,t,-z),circle(f,t,z),i===6?blue:'#859eb6',i===6?'B':'',[14,0],i===6?1.3:.87);
      }
      for(let i=0;i<4;i++){
        const t=TAU*(i+.16)/4;
        m.current(circle(R,t-.29,h),circle(R,t+.29,h),v.I,i===1,[0,-17]);
      }
      m.tag(circle(R,-1.68,-h),'D = '+trim(v.diameter)+' мм',gray,[0,19],true);break;
    }
    case '11-4':{
      const b=1.42,r=b/(1+v.ratio),h=(b-r)*.5,at=r*(1+p*v.ratio);
      const N=v.turns;
      const coil=(i,j)=>circle(j<2?r:b,TAU*(i+j/4)/N,(j===1||j===2)?h:-h);
      for(let i=0;i<N;i++){
        const P=[coil(i,0),coil(i,1),coil(i,2),coil(i,3),coil(i+1,0)];
        m.path(P,min(.047,4.4*r/N),true,3);
        if(i%Math.ceil(N/4)===0)m.current(P[2],P[3],v.current,i===0,[14,3]);
      }
      for(let j of [r,b])for(let z of [-h,h])m.stroke(seq(100,t=>circle(j,TAU*t,z)), '#70888864',.8,[],-4);
      if(L.B&&v.current){
        m.stroke(seq(140,t=>circle(at,TAU*t)),blue,2.3,[6,4],3);
        for(let i=0;i<4;i++){
          const t=TAU*(i+.22)/4;
          m.arrow(circle(at,t-.23*Math.sign(v.current)),circle(at,t),blue,i===1?'B':'',[0,-18],1.2,true,5);
        }
      }
      if(L.s){
        m.arrow(O,circle(at,0),clay,'s',[0,-15],1,true,5);
        m.tag(circle(r,PI,h),'r',gray,[22,-14]);m.tag(circle(b,PI,h),'r + a',gray,[-38,25]);
      }
      break;
    }


    case '14-4':{
      const n=[sin(v.alpha),0,cos(v.alpha)],u=[cos(v.alpha),0,-sin(v.alpha)];
      const R=.0515*v.radius, turns=v.turns;
      const pt=(t,h)=>plus(plus(mul(n,h),mul(u,R*cos(t))),[0,R*sin(t),0]);
      m.face(seq(70,t=>pt(TAU*t,0)),'#8a674712');
      // Close-wound helix, with a minimum screen width for thin wires.
      for(let j=0;j<turns;j++){
        for(let i=0;i<12;i++){
          const pts=seq(7,u=>{const t=(i+u)/12;return pt(t*TAU,.0032*(j+t-turns/2))});
          const shade=(j%5===0)?'#986f50':'#c0916d';
          m.stroke(pts,shade,max(1,3/turns,m.scale*.004));
        }
      }
      const end=max(1.46,R+.17),field=clamp(1.26*sqrt(v.electric),.35,1.42)*c;
      if(L.k)m.arrow([-end,0,0],[end,0,0],ink,'k',[12,0],.95,false,-2);
      if(L.E)m.arrow(O,[0,field,0],teal,'E',[-12,-13],1.2,true,4);
      if(L.B)m.arrow(O,[0,0,field],blue,'B',[-17,-8],1.2,true,5);
      if(L.n){
        m.arrow(O,mul(n,1.38),clay,'n',[15,1],1.05,true,3);
        if(k>=14&&L.B){
          m.line(O,[0,0,.72],blue,1.2,[3,4],2);
          const arc=seq(40,t=>[.57*sin(t*v.alpha),0,.57*cos(t*v.alpha)]);
          m.stroke(arc,clay,1.5,[],2);m.tag(arc[20],'α',clay,[13,-7]);
        }
      }
      m.tag(pt(PI*1.5,0),'N = '+turns,gray,[0,24],true);break;
    }
    case '15-2':{
      const a=v.aspect,b=1,z=v.height;
      m.box(a,b,z);
      const t0=min(1.75*z,.54*sqrt(v.E/5e5));
      for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
        const x=a*i/3,y=b*j/2,u=PI*i/6,q=PI*j/4;
        if(L.E&&abs(i)<3&&abs(j)<2){
          const d=t0*cos(u)*cos(q)*c;
          m.arrow([x,y,-.5*d],[x,y,.5*d],teal,!i&&!j?'E':'',[13,-12],1.05,false,.2);
        }
        if(L.B){
          const t=t0*s/hypot(1,b/a);
          const B=[t*cos(u)*sin(q),-t*b/a*sin(u)*cos(q),0];
          m.arrow([x,y,0],plus([x,y,0],B),blue,i===0&&j===2?'B':'',[0,-16],.95);
        }
      }
      const sizes=[a,b,z].map(d=>fmt(d*v.width,2)).join(' × ');
      g.text(g.w*.5,g.h-13,'a × b × h = '+sizes+' мм',gray,g.fs,'center');break;
    }
    case '15-4':{
      const l=1.29,r=.86;
      m.box(l,r,r);
      for(let j of [-1,1]){
        m.path([[j*l,-r,-r],[j*l,r,-r],[j*l,r,r],[j*l,-r,r],[j*l,-r,-r]],.035,false,4);
      }
      if(L.E){
        for(let i=0;i<=6;i++)for(let j=-1;j<=1;j++){
          const q=i/6,x=lin(-l,l,q),y=j*r*.49;
          const amp=1.38*exp(-1.5*k*q/v.depth)*cos(PI*y/(2*r))*c;
          m.arrow([x,y,-amp*.5],[x,y,amp*.5],teal,!i&&!j?'E':'',[-15,-6],1.05,false,2);
        }
      }
      if(L.x)m.arrow([-1.5,-r,-r],[1.82,-r,-r],ink,'x',[10,9],.82,false,3);
      const xx=-l+2*r*v.x1/k;
      m.stroke([[xx,-r,-r],[xx,r,-r],[xx,r,r],[xx,-r,r],[xx,-r,-r]],clay,1.75,[5,5],4);
      m.tag([xx,0,r],trim(v.target)+' %',clay,[0,-18],true);
      m.tag([-l,0,-r],'a = '+trim(k)+' мм',gray,[-7,24],true);break;
    }
  }
  m.finish();
}
