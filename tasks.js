'use strict';
const PI = Math.PI, TAU = PI * 2, C0 = 299792458;
const {sin,cos,sqrt,exp,abs,min,max,hypot,atan2,atan,log10} = Math;
const fmt = (v,d=2) => (Math.abs(v)<.5*10**(-d)?0:v).toFixed(d).replace('.',',').replace('-','−');
const trim = (v,d=2) => fmt(v,d).replace(/(,\d*?)0+$/,'$1').replace(/,$/,'');
const clamp = (x,a=0,b=1)=>min(b,max(a,x));
const frac = (top,bottom)=>'<span class="fraction"><span>'+top+'</span><span>'+bottom+'</span></span>';
const tasks = {};
// parameter = symbol, unit, min, max, step, initial value, accessible name
function task(id,title,formula,parameter,opt={}) {
  tasks[id] = {id,title,formula,parameter,initial:.12,duration:7,...opt};
}
const hidden = {archive:true};
task('09-2','Ионизационная камера','t = '+frac('d²','2μU'),['U','кВ',1,8,.1,5,'Напряжение'],{...hidden,initial:.22});
task('09-4','Ток в газе','I = enS (μ₊ + μ₋) '+frac('U','d'),['U','В',20,200,1,100,'Напряжение'],hidden);
task('10-1','Сопротивление прутка',frac('R<sub>кон</sub>','R<sub>цил</sub>')+' = '+frac('D²','D₁D₂'),['ΔD','мм',0,6,.1,2,'Разность диаметров'],{...hidden,initial:.4});
const loopFields=[
  ['B','Тл',0,3,.01,1,'Магнитная индукция','field'],
  ['ℓ','см',4,20,.1,10,'Сторона рамки','length'],
  ['R','мОм',.2,10,.1,1,'Сопротивление','resistance'],
  ['n','об/мин',0,240,1,100,'Частота вращения','param']
];
const term=(symbol,id,title)=>'<button class="term" type="button" data-edit="'+id+'" title="'+title+'" aria-label="'+title+'" aria-controls="'+id+'">'+symbol+'</button>';
// The same definitions drive the equation, numeric inputs and sliders.
function problem(id,title,parameter,fields,equation,opt={}){
  const defs=[...fields,[...parameter,'param'],['t','',0,1,0,0,'Выбрать положение на графике','phase']];
  const formula=equation.replace(/\{(\w+)(?:\|([^}]+))?\}/g,(_,key,label)=>{
    const def=defs.find(q=>q[7]===key);
    return term(label||def[0],key,def[6]);
  });
  task(id,title,formula,parameter,{fields,variable:true,...opt});
}
const sig=(x,n=3)=>trim(x,x===0?0:clamp(n-1-Math.floor(log10(abs(x))),0,8));
problem('10-5','Рабочая точка лампы',['R','Ом',100,500,1,200,'Сопротивление резистора'],[
  ['U₀','В',50,250,1,200,'Напряжение источника','voltage']
],'<span>U<sub>л</sub> = I + 300 I<sup>5/3</sup></span> = {voltage} − I{param}',{static:true});
const Bterm=term('B','field','Магнитная индукция'), lterm=term('ℓ²','length','Сторона квадратной рамки'),
  Rterm=term('R','resistance','Сопротивление'), wterm=term('ω','param','Частота вращения'), tterm=term('t','phase','Выбрать момент времени');
const observable='<select id="observable" aria-label="Ток или ЭДС на графике"><option value="current">I(t)</option><option value="emf">ℰ(t)</option></select>';
task('11-1','Рамка в магнитном поле',observable+' = <span id="polarity">−</span>'+frac(Bterm+lterm+wterm,Rterm)+' cos ('+wterm+tterm+')',loopFields[3],{view:[.49,.61],layers:['I','B','n','ω'],initial:.079,fields:loopFields});
problem('11-2','Перемычка на рельсах',['F','Н',0,2,.05,1,'Сила'],[
  ['B','Тл',2,15,.1,10,'Магнитная индукция','field'],
  ['L','см',5,15,.1,10,'Расстояние между рельсами','gap'],
  ['R','мОм',.2,5,.1,1,'Сопротивление перемычки','resistance']
],'v<sub>∞</sub> = '+frac('{param}{resistance}','{field|B²}{gap|L²}'),{view:[.39,.65],layers:['I','B','F','Fₐ'],initial:.36,duration:10});
problem('11-3','Индукционный нагрев кольца',['B₀','мТл',0,15,.5,10,'Амплитуда поля'],[
  ['f','Гц',50,800,10,400,'Частота поля','freq'],
  ['D','мм',12,30,.5,20,'Средний диаметр кольца','diameter'],
  ['d','мм',.5,1.5,.1,1,'Толщина кольца','thick'],
  ['h','мм',1,5,.1,3,'Высота кольца','height']
],'⟨P⟩ = '+frac('π³{freq|f²}{diameter|D³}{param|B₀²}{thick}{height}','8ρₑ'),{view:[.14,.65],layers:['I','B'],initial:.14});
problem('11-4','Тороид',['a','см',1,6,.05,3.25,'Сторона квадратного сечения'],[
  ['N','вит.',8,48,1,28,'Число витков','turns'],
  ['r','см',3,9,.1,5,'Внутренний радиус','radius'],
  ['I','А',-10,10,.1,2,'Ток в обмотке','current']
],'L = '+frac('μ₀{turns|N²}{param}','2π')+' ln (1 + '+frac('{param}','{radius}')+')',{view:[.35,.65],layers:['I','B','s'],static:true,initial:.35});
const lcFields=[
  ['L','мГн',.2,10,.1,1,'Индуктивность','inductance'],
  ['C','мкФ',10,200,1,100,'Ёмкость','capacity']
];
const lcTime=(L,C)=>TAU*sqrt(L*C*.001); // ms, with L in mH and C in µF
problem('12-1','Два конденсатора и катушка',['U₀','В',1,10,.5,6,'Начальное напряжение'],lcFields,
  'U₁,₂ = '+frac('{param}','2')+' (1 ± cos ({phase}√'+frac('2','{inductance}{capacity}')+'))',{panel:'circuit',initial:.165});
task('12-2','Энергия контура','W = '+frac('CU²','2')+' + '+frac('LI²','2'),['R','Ом',.05,.4,.01,.1,'Сопротивление'],{...hidden,initial:.25,duration:14});
problem('12-3','Сдвиг резонанса',['Δε/ε','%',-2,2,.05,1,'Изменение проницаемости'],[
  ['f₀','кГц',5,50,.1,20,'Исходная частота','freq'],
  ['Q','',50,500,1,200,'Исходная добротность','quality']
],'f′ = '+frac('{freq}','√(1 + {param})'),{static:true});
problem('12-4','Выключение внешнего поля',['Φ','мВб',.1,10,.1,5,'Потокосцепление'],[
  ...lcFields,['t₀/T','',.1,1,.01,.5,'Момент выключения в долях периода','off']
],'I(t ≥ t₀) = '+frac('{param}','{inductance}')+' cos '+frac('{phase} − {off|t₀}','√({inductance}{capacity})'),{panel:'circuit',initial:.26,duration:11});
problem('12-5','Затухание в RLC-контуре',['R','Ом',0,300,.1,30,'Сопротивление'],[
  ['L','мГн',.5,10,.1,5,'Индуктивность','inductance'],
  ['C','мкФ',.5,8,.1,2,'Ёмкость','capacity']
],'R<sub>кр</sub> = 2√'+frac('{inductance}','{capacity}'),{static:true});
problem('13-2','Фильтр низких частот',['f','кГц',.1,80,.01,15.92,'Частота'],[
  ['R','Ом',20,240,1,100,'Сопротивление','resistance'],
  ['L','мГн',.5,3,.05,1,'Индуктивность','inductance']
],'|H| = '+frac('{resistance}','√({resistance|R²} + (2π{param}{inductance})²)'),{panel:'circuit',initial:.06});
problem('13-3','Резонансная кривая',['f','кГц',9,12,.01,10.49,'Частота на графике'],[
  ['f₁','кГц',9,10.4,.01,10,'Нижняя частота половинной амплитуды','low'],
  ['f₂','кГц',10.6,12,.01,11,'Верхняя частота половинной амплитуды','high'],
  ['C','мкФ',.02,.5,.01,.1,'Ёмкость','capacity']
],'L = '+frac('1','4π²{low}{high}{capacity}'),{static:true});
problem('13-4','Векторы напряжений в RLC',['ω/ω₀','',.95,1.05,.0005,1,'Относительная частота'],[
  ['R','Ом',1,20,.1,5,'Сопротивление каждого резистора','resistance'],
  ['L','мкГн',20,200,1,100,'Индуктивность','inductance'],
  ['C','пФ',20,200,1,100,'Ёмкость','capacity'],
  ['ℰ₀','В',10,200,1,100,'Амплитуда ЭДС','voltage']
],'ω₀ = '+frac('1','√({inductance}{capacity})'),{panel:'phasors',initial:0,duration:12,presets:[[1,'ω₀']]});
problem('14-1','Распределение плотности заряда',['x/x₀','',-3,3,.01,-.71,'Координата в единицах x₀'],[
  ['E₀','В/м',10,500,5,100,'Поле в начале координат','electric'],
  ['x₀','см',1,20,.5,5,'Характерная длина','scale']
],'ρ = −'+frac('2ε₀{electric}{param|x}','{scale|x₀²}')+' <span>e<sup>−(x/x₀)²</sup></span>',{static:true});
problem('14-2','Магнитное поле на окружности',['r/R','',0,1,.01,1,'Радиус окружности в единицах R'],[
  ['B₀','мТл',-10,10,.1,8,'Масштаб магнитной индукции','field'],
  ['R','см',1,20,.1,5,'Радиус исходной окружности','radius']
],'<span>B<sub>y</sub></span> = −'+frac('2{field}{phase|xy}','{radius|R²}'),{panel:'field',initial:.09,duration:14});
problem('14-3','Поляризация двух волн',['δ','°',0,180,1,90,'Отставание второй волны'],[
  ['E₀','В/м',.1,2,.05,1,'Амплитуда каждой волны','electric'],
  ['f','МГц',.5,10,.1,5,'Частота волн','freq']
],'<span class="components"><span>Eᵧ = {electric} cos (2π{freq}{phase})</span><span>E<sub>z</sub> = {electric} cos (2π{freq}{phase} − {param})</span></span>',
  {panel:'polar',initial:.105,presets:[[0,'0'],[90,'π/2'],[180,'π']]});
const coilFields=[
  ['N','вит.',1,100,1,50,'Число витков','turns'],
  ['R','см',5,40,.5,20,'Радиус катушки','radius'],
  ['f','МГц',.5,10,.1,5,'Частота волны','freq'],
  ['E₀','мВ/м',.1,5,.1,1,'Амплитуда электрического поля','electric']
];
const coilFormula='ℰ₀ = '+frac('2π²'+term('N','turns','Число витков')+term('R²','radius','Радиус катушки')+term('f','freq','Частота волны')+term('E₀','electric','Амплитуда электрического поля'),'c')+' |cos '+term('α','param','Ориентация катушки')+'|';
task('14-4','Ориентация катушки',coilFormula,['α','°',0,180,1,30,'Угол между нормалью и направлением магнитного поля'],{view:[.55,.57],layers:['E','B','k','n'],initial:.11,fields:coilFields,presets:[[0,'0°'],[90,'90°'],[180,'180°']]});
problem('15-2','Поле в резонаторе',['Q','',500,6000,50,3000,'Добротность'],[
  ['P','Вт',1,30,.5,10,'Поглощаемая мощность','power'],
  ['f₀','ГГц',10,50,.5,30,'Частота основной моды','freq'],
  ['a/b','',1,1.6,.01,1.4,'Отношение длины к ширине','aspect'],
  ['h/b','',.35,1,.01,.62,'Отношение высоты к ширине','height']
],'E₀ = √'+frac('4{power}{param}','πε₀{freq}{aspect|a}b{height|h}'),{view:[.57,.5],layers:['E','B'],initial:.116,duration:10});
task('15-3','Скин-эффект','P(x) ≈ P₀ e<sup>−2x/δ</sup>',['f','ГГц',.5,5,.1,2.4,'Частота'],hidden);
problem('15-4','Отверстие как волновод',['a','мм',1,4,.1,2,'Сторона квадратного отверстия'],[
  ['f','ГГц',.5,20,.1,2.4,'Частота волны','freq'],
  ['P/P₀','%',.1,20,.1,1,'Доля прошедшей мощности','target']
],'x ≈ '+frac('ln ({target|P₀/P})','2√((π/{param})² − (2π{freq}/c)²)'),{view:[.72,.41],layers:['E','x'],initial:.065});
problem('15-5','Встречные волны',['P<sub>отр</sub>','кВт',0,200,1,25,'Отражённая мощность'],[
  ['P₀','кВт',10,200,1,100,'Падающая мощность','supply'],
  ['P<sub>н</sub>','кВт',0,200,1,75,'Мощность в нагрузке','load'],
  ['δ','°',0,360,1,0,'Фаза отражения','offset']
],'КСВ = '+frac('1 + r','1 − r')+' <em>•</em> r = √'+frac('{param}','{supply}'),{initial:.11,duration:8});
const active = Object.values(tasks).filter(t=>!t.archive);

function frameState(v,{field=1,length=10,resistance=1,spin=1,fieldDir=1,axis='sides',observable='current'}={}){
  // The positive loop normal starts at +z. The reference field points along −y.
  const {k,p}=v, area=(length/100)**2, omega=TAU*k/60;
  const T=k?60/k:.6, flux0=field*area, Im=flux0*omega/(resistance*.001);
  const sign=-spin*fieldDir, angle=spin*TAU*p;
  const fluxAt=t=>fieldDir*flux0*sin(k?spin*omega*t:angle);
  const currentAt=t=>sign*Im*cos(omega*t);
  const time=k?p*T:0, I=currentAt(time), flux=fluxAt(time), emf=I*resistance;
  const precision=x=>x===0?2:clamp(3-Math.floor(log10(abs(x))),2,7);
  const currentUnits=Im>0&&Im<1?1000:1, currentLabel=currentUnits===1?'А':'мА';
  const fluxUnits=flux0>0&&flux0<.001?1e6:1e3, fluxLabel=fluxUnits===1e3?'мВб':'мкВб';
  const signText=sign<0?'−':'+';
  const volts=observable==='emf',micro=Im*resistance>0&&Im*resistance<.1;
  const voltageUnits=micro?1000:1,voltageLabel=micro?'мкВ':'мВ';
  const trace=volts?'ℰ':'I',factor=volts?resistance*voltageUnits:currentUnits;
  const label=volts?voltageLabel:currentLabel,peak=Im*factor;
  const law=Im===0?'0 '+label:(sign<0?'−':'')+trim(peak,precision(peak))+' cos ('+trim(omega,4)+' t) '+label;
  const currentText='I = '+fmt(I*currentUnits,precision(Im*currentUnits))+' '+currentLabel;
  const voltageText='ℰ = '+fmt(emf*voltageUnits,precision(Im*resistance*voltageUnits))+' '+voltageLabel;
  Object.assign(v,{angle,area,omega,flux0,flux,fluxAt,currentAt,Im,I,T,time,field,length,resistance,axis,spin,fieldDir,signText,emf,
    currentUnits,currentLabel,fluxUnits,fluxLabel,law,trace,factor,label,peak,
    read:volts?voltageText:currentText,secondary:volts?currentText:voltageText,
    clock:(k?fmt(time,3)+' с  ·  ':'')+fmt(spin*360*p,0)+'°'});
}
function coilState(v,{turns=50,radius=20,freq=5,electric=1}={}){
  const alpha=v.k*PI/180, area=PI*(radius/100)**2;
  const emf=turns*TAU*freq*1e6*area*electric/C0; // mV, E₀ in mV/m
  const emf0=emf*abs(cos(alpha)), instantaneous=emf*cos(alpha)*v.s;
  const mult=emf<.1?1000:1, unit=mult===1?'мВ':'мкВ';
  const precision=emf*mult>=10?2:3;
  Object.assign(v,{turns,radius,freq,electric,area,alpha,emf,emf0,instantaneous,mult,unit,precision,
    read:'ℰ₀ = '+fmt(emf0*mult,precision)+' '+unit,
    law:trim(emf*mult,precision)+' |cos α| '+unit,clock:fmt(v.p*1000/freq,1)+' нс'});
}
function state(id,p,k,settings={}){
  const a=TAU*p, s=sin(a), c=cos(a);
  const v={id,p,k,a,s,c,read:'',clock:trim(p)+' T'};
  switch(id){
    case '09-2': v.read='t = '+trim(4/k)+' мс'; v.clock=fmt(4*p/k)+' мс'; break;
    case '09-4': v.read='I = '+trim(.03*k)+' мкА'; v.clock=fmt(p*.02/.955*(100/k)*1000,1)+' мс'; break;
    case '10-1': v.read='Rкон / Rцил = '+fmt(100/(100-k*k/4),4); v.clock='x = '+fmt(p)+' м'; break;
    case '10-5': {
      const {voltage=200}=settings;
      v.U=i=>i+300*i**(5/3);
      // The sum U_l(I) + IR increases monotonically from 0 to above U₀.
      let l=0,h=1;
      for(let j=0;j<55;j++){const m=(h+l)/2;if(v.U(m)+k*m>voltage)h=m;else l=m}
      const lamp=v.U(l)*l,resistor=k*l*l;
      Object.assign(v,{voltage,I:l,lamp,resistor,detail:'Pл = '+fmt(lamp)+' Вт',read:'Pᵣ = '+fmt(resistor)+' Вт'});
      break;
    }
    case '11-1': frameState(v,settings);break;
    case '11-2': {
      const {field=10,gap=10,resistance=1}=settings, BL=field*gap/100;
      const limit=k*resistance/BL**2,rate=1-exp(-6*p),speed=limit*rate;
      Object.assign(v,{field,gap,limit,rate,speed,I:BL*speed/resistance,
        law:sig(limit,4)+' мм/с',read:'v = '+sig(speed,4)+' мм/с',clock:fmt(6*p,1)+' τ'});
      break;
    }
    case '11-3': {
      const {freq=400,diameter=20,thick=1,height=3}=settings;
      const D=diameter/1000,section=thick*height*1e-6,R=2e-8*PI*D/section;
      const Im=TAU*freq*PI*(D/2)**2*k*.001/R,P=Im**2*R/2,T=1000/freq;
      const heating=P/(19300*PI*D*section*130);
      Object.assign(v,{diameter,thick,height,R,Im,I:Im*s,P,T,heating,pace:freq/400,
        law:sig(1000*P,4)+' мВт',read:'dT/dt = '+sig(heating)+' К/с',clock:fmt(T*p,2)+' мс'});
      break;
    }
    case '11-4': {
      const {radius=5,turns=28,current=2}=settings,ratio=k/radius;
      const L=.002*turns**2*k*Math.log1p(ratio); // µH
      const fieldAt=x=>.02*turns*current/x; // mT with s in cm
      const at=radius+k*p,B=fieldAt(at);
      Object.assign(v,{turns,current,radius,ratio,L,fieldAt,at,B,clock:fmt(at,2)+' см',
        law:sig(L,4)+' мкГн',read:'B = '+sig(B,4)+' мТл'});
      break;
    }
    case '12-1': {
      const {inductance=1,capacity=100}=settings,T=lcTime(inductance,capacity/2);
      const I=capacity*.001*PI*k*s/T, U1=k*(1+c)/2,U2=k-U1;
      Object.assign(v,{I,U1,U2,T,pace:lcTime(1,50)/T,clock:fmt(p*T,3)+' мс',
        law:fmt(U1)+' В, '+fmt(U2)+' В',read:'I = '+fmt(I,3)+' А'});
      break;
    }
    case '12-2': {
      const b=k*500,w=sqrt(1e7-b*b);
      v.ec=x=>(exp(-b*x*.01)*(cos(w*x*.01)+b/w*sin(w*x*.01)))**2;
      v.el=x=>(sqrt(1e7)/w*exp(-b*x*.01)*sin(w*x*.01))**2;
      v.read='W = '+fmt(20*(v.ec(p)+v.el(p)),1)+' мДж';v.clock=fmt(p*10)+' мс';break;
    }
    case '12-3': {
      const {freq=20,quality=200}=settings,f=freq/sqrt(1+k/100);
      const response=(x,z=k/100)=>1/hypot(1,quality*(x/freq-freq/(x*(1+z))));
      Object.assign(v,{freq,f,quality,response,law:fmt(f,3)+' кГц',
        read:'Uᵣ / Uвх = '+fmt(response(freq),3)});
      break;
    }
    case '12-4': {
      const {inductance=1,capacity=100,off=.5}=settings,T=lcTime(inductance,capacity);
      const h=2.5*p-off,Im=k/inductance,I=h<0?0:Im*cos(TAU*h);
      Object.assign(v,{h,T,off,Im,I,pace:lcTime(1,100)/T,clock:fmt(2.5*p*T,3)+' мс',
        detail:h<0?'I(t < t₀) = 0 А':'',law:sig(abs(I)<1e-10?0:I,4)+' А',read:'T = '+sig(T,4)+' мс'});
      break;
    }
    case '12-5':{
      const {inductance=5,capacity=2}=settings;
      const critical=2*sqrt(1000*inductance/capacity),tau=lcTime(inductance,capacity)/TAU;
      const ratio=k/critical;
      Object.assign(v,{critical,ratio,tau,law:sig(critical,5)+' Ом',
        read:'R / Rкр = '+trim(ratio,4)});
      break;
    }
    case '13-2':{
      const {inductance=1,resistance=100}=settings,fc=resistance/(TAU*inductance);
      const ph=-atan(k/fc),gain=1/hypot(1,k/fc);
      Object.assign(v,{inductance,resistance,fc,ph,gain,I:gain*cos(a+ph),
        clock:sig(1000*p/k,4)+' мкс',pace:k/15.92,law:fmt(gain,4),read:'φ = '+fmt(ph*180/PI,1)+'°'});
      break;
    }
    case '13-3':{
      const {low=10,high=11,capacity=.1}=settings,f=sqrt(low*high);
      const L=1000/(TAU**2*f**2*capacity),R=TAU*(high-low)*L/sqrt(3);
      const Q=sqrt(3)*f/(high-low),response=x=>1/hypot(1,Q*(x/f-f/x));
      Object.assign(v,{low,high,f,Q,L,R,response,law:sig(L,4)+' мГн',read:'R = '+sig(R,4)+' Ом'});
      break;
    }
    case '13-4': {
      const {resistance=5,inductance=100,capacity=100,voltage=100}=settings;
      const z0=2*resistance,zc=1000*sqrt(inductance/capacity),Q=zc/z0;
      const omega0=1e9/sqrt(inductance*capacity),T=TAU*1e6/(k*omega0);
      const x=zc*(k-1/k),phase=atan(x/z0),Im=voltage/hypot(z0,x);
      Object.assign(v,{z0,zc,Q,omega0,voltage,T,phase,Im,I:Im*cos(a-phase),
        law:sig(omega0/1e6,4)+' Мрад/с',read:'Q = '+sig(Q)+' · Z₀ = '+trim(z0)+' Ом',
        clock:fmt(p*T,3)+' мкс',pace:k*omega0/1e7});
      break;
    }
    case '14-1': {
      const {electric=100,scale=5}=settings,x=k*scale;
      const rho0=.88541878128*electric/scale; // ε₀ E₀/x₀ in nC/m³ with x₀ in cm
      const E=t=>electric*exp(-((t/scale)**2)),rho=t=>-2*rho0*(t/scale)*exp(-((t/scale)**2));
      Object.assign(v,{x,scale,electric,rho0,E,rho,law:sig(rho(x),4)+' нКл/м³',read:'Eₓ = '+sig(E(x),4)+' В/м'});
      break;
    }
    case '14-2':{
      const {field=8,radius=5}=settings,x=radius*k*c,y=radius*k*s;
      const bx=t=>field*k*k*cos(2*t),by=t=>-field*k*k*sin(2*t);
      Object.assign(v,{field,radius,x,y,bx,by,law:trim(by(a),4)+' мТл',
        read:'Bₓ = '+trim(bx(a),4)+' мТл',clock:'φ = '+fmt(360*p,0)+'°'});
      break;
    }
    case '14-3':{
      const {electric=1,freq=5}=settings,delta=k*PI/180,T=1000/freq;
      const ey=t=>electric*cos(TAU*t/T),ez=t=>electric*cos(TAU*t/T-delta);
      Object.assign(v,{electric,delta,T,ey,ez,pace:freq/5,clock:fmt(p*T,1)+' нс',
        detail:'|E| = '+fmt(hypot(ey(p*T),ez(p*T)),3)+' В/м',
        read:k===90?'Круговая':k===0||k===180?'Линейная':'Эллиптическая'});
      break;
    }
    case '14-4':coilState(v,settings);break;
    case '15-2':{
      // Fundamental mode with Ez ∝ cos(πx/a) cos(πy/b), a ≥ b ≥ h.
      // W = ε₀ E₀² a b h / 8 at peak electric field. f₀ fixes the scale.
      const {freq=30,power=10,aspect=1.4,height=.62}=settings;
      const f=freq*1e9,b=C0*hypot(1,1/aspect)/(2*f),volume=b**3*aspect*height;
      const W=power*k/(TAU*freq),T=1000/freq; // nJ and ps
      const E=sqrt(8*W*1e-9/(8.8541878128e-12*volume)),B=E/(2*f*b);
      Object.assign(v,{power,freq,aspect,height,width:b*1000,W,T,E,B,
        law:sig(E/1e3,4)+' кВ/м',read:'B₀ = '+sig(B*1e3,4)+' мТл',
        pace:freq/30,clock:fmt(T*p,2)+' пс'});
      break;
    }
    case '15-3':case '15-4':{
      const metal=id==='15-3',{freq=metal?k:2.4,target=1}=settings;
      const depth=metal?1e6*sqrt(2e-8/(PI*k*1e9*4e-7*PI)):1/sqrt((PI/k)**2-(TAU*freq*1e6/C0)**2);
      const unit=metal?'мкм':'мм',x1=Math.log(100/target)*depth/2;
      Object.assign(v,{freq,target,depth,unit,x1,law:fmt(x1,3)+' '+unit,pace:metal?1:freq/2.4,
        read:metal?'x₁% ≈ '+fmt(x1,3)+' '+unit:'κ = '+fmt(1/depth,3)+' мм⁻¹',
        clock:fmt(1000*p/freq,1)+' пс'});
      break;
    }
    case '15-5': {
      const {supply=100,offset=0}=settings,r=sqrt(clamp(k/supply)),delta=offset*PI/180;
      const inc=x=>cos(TAU*x-a),ref=x=>r*cos(TAU*x+a+delta);
      const env=x=>hypot((1+r)*cos(TAU*x+delta/2),(1-r)*sin(TAU*x+delta/2));
      const peak=1-delta/(2*TAU),node=peak+.75;
      const standing=r===1?Infinity:(1+r)/(1-r);
      Object.assign(v,{r,inc,ref,env,peak,node,standing,law:r===1?'∞':trim(standing,3),read:'r = '+trim(r,4)});
      break;
    }
  }
  return v;
}
