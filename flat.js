'use strict';
function flat(g,v){
  const {id,k,p,c,s,delta}=v,{w,h,fs}=g;
  const x=w/2,y=h/2,r=min(w,h)*.357;
  const label=(pt,t,col=ink,dx=0,dy=0)=>g.text(pt[0]+dx,pt[1]+dy,t,col,fs+3,'center',600,true,true);
  const coord=(a,b)=>[x+a*r,y-b*r];
  const axes=(xlab,ylab,ratio=1.24)=>{
    coordinateArrow(g,coord(-ratio,0),coord(ratio,0));
    coordinateArrow(g,coord(0,-ratio),coord(0,ratio),true);
    label(coord(ratio,0),xlab,axisInk,-6,13);
    label(coord(0,ratio),ylab,axisInk,13,5);
  };
  if(id==='14-3'){
    axes('y','z');const amp=.6*v.electric,Y=amp*c,z=amp*cos(v.a-delta),end=coord(Y,z);
    g.path(seq(200,t=>coord(amp*cos(TAU*t),amp*cos(TAU*t-delta))),blue,1.75,[5,4]);
    g.path([coord(Y,0),end,coord(0,z)],faint,1.25,[3,5]);
    g.arrow([x,y],coord(Y,0),teal,2.55,11);g.arrow([x,y],coord(0,z),clay,2.55,11);
    g.arrow([x,y],end,ink,2.8,12);g.dot(...end,4.1,ink,paper);
    label(end,'E',ink,c>0?13:-13,z>0?-10:12);
    g.text(10,16,'x = 0',gray,fs);
  }else if(id==='14-2'){
    const f=(a)=>coord(k*cos(a),k*sin(a)), tip=(a)=>plus(f(a),[r*.034*v.bx(a),-r*.034*v.by(a)]);
    g.text(10,16,'x = '+fmt(v.x)+' см',gray,fs);
    g.text(10,16+fs+5,'y = '+fmt(v.y)+' см',gray,fs);
    axes('x','y',1.34);g.dot(x,y,r,null,grid,1.4);g.dot(x,y,k*r,null,faint,1.35);
    for(let i=0;i<20;i++){
      const a=i*TAU/20;
      g.dot(...f(a),2.35,blue);g.arrow(f(a),tip(a),blue,1.8,8.5);
    }
    g.line(x,y,...f(v.a),clay,1.65,[4,4]);g.dot(...f(v.a),4,clay,paper);
    g.arrow(f(v.a),tip(v.a),teal,3,11,true);
    if(k*v.field)label(tip(v.a),'B',teal,0,-12);
    g.dot(x,y,2.6,ink);
  }else if(id==='13-4'){
    // Each panel uses a linear scale. At resonance the reactive drops can be 100 times the source voltage.
    const R=v.z0*v.Im,UL=v.zc*k*v.Im,UC=v.zc*v.Im/k;
    const b=v.a-v.phase,r0=min(.28*h,.19*w);
    const draw=(cx,cy,m,items)=>{
      const end=(len,q)=>[cx+r0*len/m*cos(q),cy-r0*len/m*sin(q)];
      g.dot(cx,cy,r0,null,grid,1.3);
      g.line(cx-r0*1.08,cy,cx+r0*1.08,cy,grid);
      g.line(cx,cy-r0*1.08,cx,cy+r0*1.08,grid);
      for(const [value,q,col,name] of items){
        if(col===ink&&abs(v.phase)<.03){g.arrow([cx,cy],end(value,q),col,5.3,14);continue}
        g.arrow([cx,cy],end(value,q),col,2.8,10);
        if(value/m>.1)label(end(value,q),name,col,7*cos(q),-13*sin(q));
      }
      g.dot(cx,cy,2,ink);
    };
    draw(w*.25,y,v.voltage,[[v.voltage,v.a,ink,'ℰ'],[R,b,teal,abs(v.phase)<.03?'ℰ':'2Uᵣ']]);
    draw(w*.75,y,max(UL,UC),[[UL,b+PI/2,blue,'U_L'],[UC,b-PI/2,clay,'Uc']]);
    const volts=q=>q>=1e4?sig(q/1000,4)+' кВ':sig(q,4)+' В';
    for(const [t,a,b,col] of [['ℰ₀ = '+volts(v.voltage),.25,-1,ink],['2Uᵣ = '+volts(R),.25,1,teal],['U_L = '+volts(UL),.75,-1,blue],['Uc = '+volts(UC),.75,1,clay]])
      g.text(w*a,y+b*(r0+40),t,col,fs,'center',600);
  } else circuit(g,v);
}
function circuit(g,v){
  const {id,k,p,I}=v,{w,h,fs}=g;
  const u=min(w/410,h/280),x=w*.5,y=h*.5;
  const at=(a,b)=>[x+u*a,y+u*b];
  const text=(a,b,t,col=ink,size=fs+2)=>g.text(...at(a,b),t,col,size,'center',600,false,true);
  const wire=(a,b,d,e,col=ink,l=2.3)=>g.line(...at(a,b),...at(d,e),col,l);
  const flow=(a,b,d,e,t=false)=>{
    if(abs(I)<.0001)return;
    const A=at(a,b),B=at(d,e);
    g.arrow(I>0?A:B,I>0?B:A,teal,3,12,true);
    if(t)text((a+d)/2,(b+e)/2-21,'I',teal);
  };
  const coil=(a,b)=>{
    const points=seq(150,t=>at(a+110*t-5*sin(10*PI*t),b-10*(1-cos(10*PI*t))));
    g.path(points,ink,2.45);text(a+55,b-40,'L');
  };
  const cap=(a,name,col,level=0)=>{
    wire(a,-81,a,-9);wire(a,9,a,81);
    for(const q of [-1,1]){
      wire(a-29,9*q,a+29,9*q,col,3.6);
      if(abs(level)>.01){
        for(let i=-1;i<=1;i++)if(abs(i)<Math.ceil(abs(level)*2))
          text(a+19*i,23*q,q*level<0?'+':'−',col,fs);
      }
    }
    text(a+(a>0?44:-44),0,name,col);
  };
  if(id==='12-1'){
    wire(-130,-81,-55,-81);coil(-55,-81);wire(55,-81,130,-81);
    cap(-130,'C₁',teal,(1+v.c)/2);cap(130,'C₂',clay,(1-v.c)/2);
    wire(-130,81,130,81);
    for(const j of [-1,1])g.dot(...at(j*19,81),3.9,paper,ink,2);
    text(0,105,'K');flow(-120,-81,-70,-81,true);flow(68,-81,118,-81);flow(92,81,43,81);flow(-47,81,-96,81);
    text(-68,0,fmt((1+v.c)*k/2,1)+' В',teal,fs);
    text(68,0,fmt((1-v.c)*k/2,1)+' В',clay,fs);
  }else if(id==='12-4'){
    wire(-115,-81,-55,-81);coil(-55,-81);wire(55,-81,115,-81);
    wire(115,-81,115,81);wire(-115,81,115,81);cap(-115,'C',clay,v.h>=0?-sin(v.h*TAU):0);
    flow(-108,-81,-64,-81,true);flow(115,-35,115,35);flow(33,81,-33,81);
    if(v.h<0){
      for(const q of [-1,0,1])g.arrow(at(-65,-81+q*13),at(65,-81+q*13),blue,2,9);
    }
    text(0,0,'Φвнеш = '+trim(v.h<0?k:0)+' мВб',blue,fs);
  }else{
    wire(-158,-81,-95,-81);coil(-95,-81);wire(15,-81,155,-81);
    wire(-158,81,155,81);wire(76,-81,76,-31);wire(76,31,76,81);
    g.path([[63,-31],[89,-31],[89,31],[63,31],[63,-31]].map(d=>at(...d)),ink,2.25);
    text(109,0,'R');text(-158,0,'Uвх');text(155,0,'Uвых');
    for(let j of [-81,81]){
      for(let i of [-158,155])g.dot(...at(i,j),4.5,paper,ink,1.8);
      g.dot(...at(76,j),3.6,ink);
    }
    flow(-147,-81,-104,-81,true);flow(25,-81,64,-81);flow(3,81,-65,81);
    text(0,115,'L = '+trim(v.inductance)+' мГн     R = '+trim(v.resistance)+' Ом',gray,fs);
  }
}
function archive(g,v){
  const {id,k,p}=v,{w,h,fs}=g;
  if(id==='10-1'){
    const r=t=>h*.17*(1+k*(.5-t)/10);
    const q=x=>[w*(.08+.84*x),h*.34];
    for(const j of [-1,1])g.line(q(0)[0],q(0)[1]+j*r(0),q(1)[0],q(1)[1]+j*r(1),gray,2);
    for(const t of [0,p,1]){
      g.path(seq(80,a=>plus(q(t),[.2*r(t)*cos(a*TAU),r(t)*sin(a*TAU)])),t===p?teal:gray,2,[],t===p?'#24736f18':null);
    }
    const A=plot(g,{y:h*.6,h:h*.4},{ordinate:'dR / dRцил',color:teal,yr:[.45,2.15],yt:[.5,1,1.5,2],unit:'x, м'});
    const f=x=>(r(.5)/r(x))**2;A.curve(f);A.point(p,f(p));A.map(x=>['time',x]);return;
  }
  const cam=id==='09-2',H=min(h*.34,w*.35),mid=h*.49;
  const lo=w*.12,hi=w*.9;
  for(const j of [-1,1]){
    const y=mid+j*H,col=j>0?teal:clay;
    g.line(lo,y,hi,y,col,5);g.text(lo-14,y,j===1?'−':'+',col,fs+5,'right',600);
    for(let i=0;i<8;i++){
      const q=cam?p:(2*((p*(j===1?1.37/1.91:1)+i*.618)%1)-1);
      const x=lo+(hi-lo)*(i+.5+j*(cam?.09:.2))/8;
      const Y=mid+j*(cam?11+(H-24)*q:(H-14)*q);
      g.dot(x,Y,9,j>0?clay:teal);g.text(x,Y,j>0?'+':'−',paper,15,'center',600);
    }
  }
  g.arrow([w*.055,mid-32],[w*.055,mid+32],blue,2,10);
  g.text(w*.055,mid-50,'E',blue,fs,'center');
  g.text(w*.5,mid+H+26,cam?'d = 4 см':'d = 20 мм',gray,fs,'center');
}
