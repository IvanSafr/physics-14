'use strict';
function graphs(g,v){
  const {id,p,k,Im,I}=v, {w,h,small}=g;
  const pad=small?42:55;
  const axis=(keys,unit,opts={})=>plot(g,{}, {keys,unit,...opts});
  const pair=(one,two,common={},split=.5)=>{
    if(one.ordinate)common={...common,unit:two.unit};
    const z=(h-(one.ordinate?26:h<330?42:small?47:54))*(h<340?clamp(split,.44,.56):split);
    return [plot(g,{h:z},{...common,...one,last:false}),plot(g,{y:z+9,h:h-z-9},{...common,...two})];
  };
  function track(G,x,lines,move=t=>t){
    G.vertical(x,gray,[3,4]);
    for(const [f,col,d=undefined,width=2.6] of lines){G.curve(f,col,width,d);G.point(x,f(x),col)}
    G.map(z=>['time',move(z)]);
  }
  const standard={yr:[-1.1,1.1],xt:[0,.25,.5,.75,1],fx:n=>['0','¼','½','¾','1'][n*4]};
  switch(id){
    case '15-5':{
      const {inc,ref,env,r,peak,node}=v;
      const sum=x=>inc(x)+ref(x);
      const [A,B]=pair(
        {keys:[['Падающая →',teal],['← Отражённая',clay,[6,4]]],ordinate:'E / E₀'},
        {keys:[['Сумма',ink],['Огибающая',blue,[4,5]]],ordinate:'E / E₀',unit:'x / λ'},
        {pad,xr:[0,2],xt:tick(0,2,small?4:8),yr:[-2.08,2.08],yt:h<330?[-2,0,2]:[-2,-1,0,1,2]},.5);
      A.curve(inc,teal,2.7);A.curve(ref,clay,2.4,[8,5]);
      B.curve(env,blue,1.7,[5,6]);B.curve(x=>-env(x),blue,1.7,[5,6]);
      B.curve(sum,ink,2.8);
      B.point(peak,1+r,blue,4);B.point(node,1-r,blue,4);
      B.tag(peak,1+r,trim(1+r),blue,r<=.76?-15:19);
      B.tag(node,1-r,trim(1-r),blue,-17);
      for(const G of [A,B])G.map(x=>['time',(x/2)]);
      break;
    }
    case '14-1':{
      const {E,scale,electric:e,rho0:m,rho,x:at}=v,span=3*scale,q=Math.SQRT1_2*scale;
      const [A,B]=pair({ordinate:'Eₓ, В/м',color:blue,note:'x = '+trim(at,3)+' см',yr:[0,e*1.08],yt:[0,e/2,e]},
        {ordinate:'ρ, нКл/м³',note:'ρ = ε₀ dEₓ/dx',yr:[-m,m],yt:tick(-m,m,4),fy:n=>sig(n),unit:'x, см'},
        {pad:small?55:70,xr:[-span,span],xt:tick(-span,span,6)},.4);
      for(const j of [-1,1]){
        let x=j*q;
        B.vertical(x,faint,[4,4],0,rho(x));
        const strip=seq(120,t=>B.p(span*j*t,rho(span*j*t)));
        g.path([...strip,B.p(span*j,0)],null,0,[],j<0?'#24736f10':'#9d614512');
        B.tag(x,0,(j===-1?'−':'')+'x₀/√2',gray,-j*17);
        B.point(x,rho(x),j<0?teal:clay,4);
      }
      A.curve(E,blue);B.curve(rho,teal,2.7,[],-span,0);B.curve(rho,clay,2.7,[],0,span);
      for(let G of [A,B]){
        if(G===A||abs(abs(at)-q)>.025*scale)G.vertical(at,gray);G.map(x=>['param',x/scale]);
      }
      A.point(at,E(at),blue,5);B.point(at,rho(at),k<=0?teal:clay,5);break;
    }
    case '10-5': {
      const A=axis([['Лампа',teal],['Нагрузка',clay]],'Uл, В',{xr:[0,250],xt:tick(0,250,5),yr:[0,1.06],yt:tick(0,1,5),note:'I = '+fmt(I,3)+' А'});
      const x=v.U(I);
      g.clip(A.L-1,A.U,A.R-A.L+2,A.D-A.U+2,()=>g.path(seq(320,i=>A.p(v.U(i),i)),teal,2.8));
      A.curve(t=>(v.voltage-t)/k,clay,2.25,[],0,v.voltage);
      A.vertical(x,gray,[4,5],0,I);A.horizontal(I,gray,[4,5],0,x);
      A.point(x,I,ink,5.5);A.tag(x,I,fmt(x,1)+' В',ink,-24,6);
      A.map(t=>{let a=0,b=1;for(let j=0;j<32;j++){const m=(a+b)/2;if(v.U(m)<t)a=m;else b=m}return ['param',(v.voltage-t)/max(.001,a)]});break;
    }
    case '11-1':{
      const {T,time,fluxUnits:F,factor:J,fluxLabel,label,trace,peak}=v;
      const nice=x=>{
        if(x===0)return 1;
        const base=10**Math.floor(log10(x));
        return Math.ceil(4*x/base-1e-8)*base/4;
      };
      const m=nice(v.flux0*F),M=nice(Im*J);
      const [A,B]=pair({
        ordinate:'Φ, '+fluxLabel,color:clay,note:'Φ = '+fmt(v.flux*F,2)+' '+fluxLabel,
        yr:[-1.08*m,1.08*m],yt:[-m,0,m]},
        {ordinate:trace+', '+label,color:teal,note:trace+'₀ = '+sig(peak,4)+' '+label,
        yr:[-1.08*M,1.08*M],yt:[-M,0,M],unit:'t, с'},
        {xr:[0,T],fx:t=>trim(t,3),pad:small?46:55});
      track(A,time,[[t=>v.fluxAt(t)*F,clay]],t=>t/T);
      track(B,time,[[t=>v.currentAt(t)*J,teal]],t=>t/T);break;
    }
    case '11-2': {
      const m=v.limit||1;
      const A=axis([],'t / τ',{ordinate:'v, мм/с',color:teal,xr:[0,6],xt:tick(0,6,6),yr:[0,m*1.16],yt:tick(0,m,4),fy:n=>sig(n),pad:small?53:62,note:'I = '+sig(I)+' А'});
      A.horizontal(v.limit,gray);track(A,p*6,[[x=>v.limit*(1-exp(-x)),teal]],x=>x/6);break;
    }
    case '11-3':{
      const {T,P}=v,m=P*2000||1;
      const [A,B]=pair({ordinate:[['B/B₀',blue],['I/I₀',teal]],yr:[-1.15,1.15],note:'I = '+sig(I)+' А'},
        {ordinate:'I²R, мВт',color:clay,unit:'t, мс',yr:[0,m*1.08],yt:tick(0,m,2),fy:y=>sig(y)},
        {xr:[0,T],fx:x=>sig(x),pad:small?52:63});
      B.horizontal(P*1000,gray,[4,5]);
      track(A,p*T,[[x=>k?cos(TAU*x/T):0,blue],[x=>k?sin(TAU*x/T):0,teal]],x=>x/T);
      track(B,p*T,[[x=>2e3*P*sin(TAU*x/T)**2,clay]],x=>x/T);break;
    }
    case '11-4':{
      const {fieldAt,radius:r,at,B}=v,m=fieldAt(r)||1;
      const A=axis([],'s, см',{ordinate:'B, мТл',color:blue,xr:[r,r+k],fx:x=>trim(x,3),yr:[min(0,m*1.1),max(0,m*1.1)],yt:tick(0,m,4),fy:y=>sig(y),pad:small?60:68,note:'s/r = '+trim(at/r,3)});
      A.curve(fieldAt,blue);A.vertical(at,clay,[3,4],0,B);A.horizontal(B,clay,[3,4],r,at);A.point(at,B,clay);
      A.map(z=>['time',(z-r)/k]);break;
    }
    case '12-1':{
      const T=v.T;
      const A=axis([['U₁',teal],['U₂',clay,[7,4]]],'t, мс',{ordinate:'U, В',xr:[0,T],fx:n=>sig(n),yr:[0,k*1.08],yt:tick(0,k,4),fy:n=>trim(n,3),pad,note:'T = '+sig(T)+' мс'});
      track(A,p*T,[[x=>k*(1+cos(TAU*x/T))/2,teal],[x=>k*(1-cos(TAU*x/T))/2,clay,[7,4]]],t=>t/T);break;
    }
    case '12-2': {
      const A=axis([['W',ink],['C',teal],['L',clay]],'t, мс',{ordinate:'W, мДж',xr:[0,10],xt:tick(0,10,5),yr:[0,21],yt:tick(0,20,4)});
      A.horizontal(10,gray);
      track(A,10*p,[[x=>20*v.ec(x/10),teal,[],1.8],[x=>20*v.el(x/10),clay,[],1.8],[x=>20*(v.ec(x/10)+v.el(x/10)),ink]],x=>x/10);break;
    }
    case '12-3':{
      const {freq,f,quality,response}=v,span=freq*max(.015,2/quality);
      const xr=[freq-span,freq+span];
      const A=axis([['Δε = 0',gray,[5,4]]],'f, кГц',{ordinate:'Uᵣ / Uвх',color:teal,xr,xt:tick(...xr,small?4:6),fx:n=>trim(n,3),yr:[0,1.16],yt:tick(0,1,4),pad});
      A.curve(x=>response(x,0),gray,1.9,[6,5]);
      A.curve(x=>response(x),teal,2.7);
      A.vertical(f,teal,[4,5],0,1);A.point(f,1,teal,4.5);
      const u=response(freq);
      A.vertical(freq,ink,[3,5],0,u);A.point(freq,u,ink,5);
      A.tag(freq,u,fmt(u,3),ink,-20);
      A.map(t=>['param',100*((freq/t)**2-1)]);break;
    }
    case '13-3':{
      const x=k,resp=v.response,xr=[9,12];
      const A=axis([],'f, кГц',{ordinate:'Uᵣ / Uмакс',color:teal,xr,xt:tick(...xr,6),yr:[0,1.13],yt:tick(0,1,4),pad,note:'f₀ = '+fmt(v.f,3)+' кГц'});
      A.horizontal(.5,gray);
      for(const t of [v.low,v.high]){
        A.vertical(t,faint,[3,5],0,.5);A.point(t,.5,clay,5);
        A.tag(t,.5,t===v.low?'f₁':'f₂',clay,19,t===v.low?-8:8);
      }
      A.curve(resp,teal,2.7);
      A.vertical(x,ink,[3,5],0,resp(x));A.point(x,resp(x),ink,5.5);
      A.tag(x,resp(x),fmt(resp(x),3),ink,-19,0);
      A.map(t=>['param',t]);break;
    }
    case '12-4':{
      const {T,off}=v,t0=T*off,end=2.5*T,t=p*end;
      const [A,B]=pair({ordinate:'Φвнеш, мВб',color:blue,note:'t₀ = '+sig(t0)+' мс',yr:[0,k*1.12],yt:[0,k]},
        {ordinate:'I, А',color:teal,unit:'t, мс',yr:[-Im*1.1,Im*1.1],yt:[-Im,0,Im],fy:y=>sig(y)}, {xr:[0,end],xt:tick(0,end,5),fx:x=>sig(x),pad:small?54:63},.33);
      g.path([A.p(0,k),A.p(t0,k),A.p(t0,0),A.p(end,0)],blue,2.6);
      g.path([B.p(0,0),B.p(t0,0),B.p(t0,Im)],teal,2.6);
      B.curve(x=>Im*cos(TAU*(x-t0)/T),teal,2.6,[],t0,end);
      A.point(t,v.h<0?k:0,blue);B.point(t,I,teal);
      for(let G of [A,B]){G.vertical(t,gray);G.map(x=>['time',x/end])}break;
    }
    case '12-5':{
      const R=v.ratio,end=v.tau*12;
      const charge=(r,x)=>{
        const z=x/v.tau,d=sqrt(abs(1-r*r));
        if(d<1e-7)return exp(-z)*(1+z);
        if(r<1)return exp(-r*z)*(cos(z*d)+r/d*sin(z*d));
        return ((1+r/d)*exp(-z/(r+d))+(1-r/d)*exp(-z*(r+d)))/2;
      };
      const A=axis([['R',teal],['Rкр',ink,[6,5]],['2Rкр',clay,[2,5]]],'t, мс',{xr:[0,end],xt:tick(0,end,small?4:6),fx:t=>sig(t),yr:[-1.05,1.1],yt:tick(-1,1,4),ordinate:'q / q₀'});
      A.curve(x=>charge(2,x),clay,2.2,[2,5]);A.curve(x=>charge(1,x),ink,2.2,[6,5]);A.curve(x=>charge(R,x),teal,2.7);break;
    }
    case '13-2': {
      const [A,B]=pair({ordinate:'|H|',color:teal,yr:[0,1.08],yt:[0,.5,1],note:'fс = '+fmt(v.fc,2)+' кГц'},
        {ordinate:'φ, °',color:clay,yr:[-90,0],yt:[-90,-45,0],unit:'f, кГц'}, {xr:[0,80],xt:tick(0,80,4)});
      for(const [G,f,col] of [[A,x=>1/hypot(1,x/v.fc),teal],[B,x=>-atan(x/v.fc)*180/PI,clay]]){
        G.vertical(v.fc);G.horizontal(f(v.fc),faint,[3,4],0,v.fc);
        G.curve(f,col);G.vertical(k,ink,[3,5]);G.point(k,f(k),col);G.map(x=>['param',x]);
      }break;
    }
    case '13-4':{
      const T=v.T;
      const A=axis([],'t, мкс',{ordinate:[['I/I₀',teal],['ℰ/ℰ₀',clay,[7,5]]],xr:[0,T],yr:[-1.1,1.1],fx:t=>sig(t),note:'I₀ = '+sig(Im,4)+' А'});
      track(A,p*T,[[x=>cos(TAU*x/T-v.phase),teal],[x=>cos(TAU*x/T),clay,[7,5],2.1]],x=>x/T);break;
    }
    case '14-2':{
      const m=abs(v.field)||1;
      const A=axis([],'φ, °',{ordinate:[['Bₓ, мТл',teal],['Bᵧ, мТл',clay,[8,5]]],xr:[0,TAU],fx:n=>fmt(n*180/PI,0),yr:[-1.1*m,1.1*m],yt:tick(-m,m,4),pad:small?46:55});
      track(A,v.a,[[v.bx,teal],[v.by,clay,[8,5],2.3]],x=>x/TAU);break;
    }
    case '14-3':{
      const {T,electric:E}=v;
      const A=axis([],'t, нс',{ordinate:[['Eᵧ, В/м',teal],['Ez, В/м',clay,[8,5]]],xr:[0,T],fx:t=>sig(t,4),yr:[-1.1*E,1.1*E],yt:tick(-E,E,4),fy:y=>trim(y,3),pad:small?53:62});
      track(A,p*T,[[v.ey,teal],[v.ez,clay,[8,5],2.3]],x=>x/T);break;
    }
    case '14-4':{
      const peak=v.emf*v.mult;
      const base=10**Math.floor(log10(peak)),M=Math.ceil(peak/base*2)*base/2;
      const A=axis([],'α, °',{ordinate:'ℰ₀, '+v.unit,color:teal,xr:[0,180],xt:tick(0,180,4),yr:[0,M*1.06],yt:tick(0,M,4),fy:y=>trim(y,4),pad:small?53:64,
        note:'ℰ(t) = '+fmt(v.instantaneous*v.mult,v.precision)+' '+v.unit});
      const f=x=>peak*abs(cos(x*PI/180));
      A.curve(f,teal);A.vertical(k,clay,[3,4],0,f(k));A.point(k,f(k),clay);A.map(x=>['param',x]);break;
    }
    case '15-2':{
      const {T,W}=v;
      const A=axis([['Wэл',teal],['Wмаг',blue,[7,5]]],'t, пс',{ordinate:'W, нДж',xr:[0,T],fx:x=>sig(x),yr:[0,W*1.1],yt:tick(0,W,4),fy:y=>sig(y),pad:small?50:60,note:'W = '+sig(W,4)+' нДж'});
      track(A,p*T,[[x=>W*cos(TAU*x/T)**2,teal],[x=>W*sin(TAU*x/T)**2,blue,[7,5]]],x=>x/T);break;
    }
    case '15-3':case '15-4':{
      const d=v.depth,metal=id==='15-3',x=v.x1,lim=metal?d*3.3:k*1.5;
      const [A,B]=pair({ordinate:'E / E₀',color:teal,yr:[-1.1,1.1],note:'f = '+trim(v.freq)+' ГГц'},
        {ordinate:'P / P₀',color:clay,logY:true,yr:[-4,0],yt:[-4,-3,-2,-1,0],fy:n=>['1','10⁻¹','10⁻²','10⁻³','10⁻⁴'][-n],unit:'x, '+v.unit}, {xr:[0,lim],xt:tick(0,lim,4),pad:small?46:56});
      for(let i of [-1,1])A.curve(z=>i*exp(-z/d),faint,1.6,[4,4]);
      A.curve(z=>exp(-z/d)*cos(v.a-(metal?z/d:0)),teal);
      B.curve(z=>-2*z/(d*Math.LN10),clay);
      const y=log10(v.target/100);
      A.vertical(x);B.vertical(x);B.horizontal(y,gray);B.point(x,y,ink);B.tag(x,y,trim(v.target)+' %',ink,-17);break;
    }
  }
}
