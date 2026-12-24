'use strict';
function setupDiagrams(){
const events=new AbortController();
const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
const byId=id=>document.getElementById(id);
const taskId=document.body.dataset.task, spec=tasks[taskId];
const graph=new Pen(byId('graph')), model=byId('model')?new Pen(byId('model')):null;
const guide=byId('guide'),reading=byId('reading');
const phase=byId('phase'), param=byId('param'), toggle=byId('toggle'), speed=byId('speed');
const layerButtons=[...document.querySelectorAll('[data-layer]')];
const presets=[...document.querySelectorAll('[data-preset]')];
const cam={layers:{}};
const loop=taskId==='11-1', tuning=!!spec.fields, values={},modes=[...document.querySelectorAll('[data-drag]')];
const direct=modes.length>0,primary=spec.variable?[...spec.parameter,'param']:null;
const fields=primary?[...spec.fields,primary]:spec.fields;
let pace=1;
let dragMode='object';
function setMode(mode){
  dragMode=mode;
  modes.forEach(el=>el.setAttribute('aria-pressed',mode===el.dataset.drag));
  if(direct)model.el.setAttribute('aria-label',spec.title+'. Вращение: '+(mode==='camera'?'камера':loop?'рамка':'катушка')+'. Перетаскивание или стрелки.');
}
modes.forEach(el=>el.onclick=()=>setMode(el.dataset.drag));
let progress=spec.initial, rate=1, run=false, frame=0, origin=0;
const move=matchMedia('(prefers-reduced-motion: reduce)');
function initialView(){
  if(!spec.view)return;
  [cam.yaw,cam.pitch]=spec.view;cam.zoom=1;
}
function range(el,value){
  el.value=value;
  el.style.setProperty('--percent',100*(+el.value-el.min)/(el.max-el.min)+'%');
}
function caption(elem,value){
  if(elem.textContent!==value)elem.textContent=value;
}
const orbit=byId('orbit-square');
function updateOrbit(v){
  const original=v.k===1, symbol=original?'R':'r', key=original?'radius':'param';
  if(orbit.dataset.edit!==key){
    orbit.dataset.edit=key;
    orbit.setAttribute('aria-controls',key);
    caption(orbit,symbol+'²');
    caption(byId('orbit-phase'),'x = '+symbol+' cos φ,  y = '+symbol+' sin φ');
  }
  caption(byId('orbit-value'),v.k===0?'0  (точка)':trim((v.radius*v.k)**2,6)+' см²');
}
function explainPoint(v){
  switch(v.id){
    case '11-2':return v.limit?'При t/τ = '+fmt(6*v.p)+' скорость составляет '+fmt(100*v.rate,1)+'% от v∞.':'При F = 0 перемычка остаётся в покое.';
    case '11-3':return v.k?'B/B₀ = '+fmt(v.c)+' · I/I₀ = '+fmt(v.s)+' · I₀ = '+sig(v.Im,4)+' А.':'При B₀ = 0 ток и нагрев отсутствуют. Отношения к нулевым амплитудам не определены.';
    case '11-4':return v.current?'B(s)/B(r) = r/s = '+fmt(v.radius/v.at,3)+'.':'При I = 0 поле равно нулю во всём сечении.'
    case '12-1':return fmt(v.U1)+' В + '+fmt(v.U2)+' В = '+trim(v.k)+' В.';
    case '12-2':return 'Количество теплоты Q = '+fmt(20*(1-v.ec(v.p)-v.el(v.p)),2)+' мДж.';
    case '12-3':return 'При f₀ напряжение на резисторе составляет '+fmt(100*v.response(v.freq),1)+'% от входного.';
    case '12-4':return 't₀ = '+trim(v.off)+' T = '+sig(v.off*v.T,4)+' мс. I₀ = '+sig(v.Im,4)+' А.';
    case '12-5':return v.k===0?'Без сопротивления колебания не затухают.':abs(v.ratio-1)<1e-9?'Сейчас критическое затухание.':v.ratio<1?'Сейчас колебания затухают.':'Сейчас разряд идёт без колебаний.';
    case '13-2':return 'При f = '+trim(v.k)+' кГц на выходе остаётся '+fmt(v.gain*100,1)+'% входной амплитуды.';
    case '13-3':return 'При f = '+trim(v.k)+' кГц амплитуда составляет '+fmt(100*v.response(v.k),1)+'% от максимума.';
    case '13-4':return v.k===1?'При резонансе ток и ЭДС совпадают по фазе.':'Ток '+(v.phase>0?'отстаёт от ЭДС':'опережает ЭДС')+' на '+fmt(abs(v.phase)*180/PI,1)+'°.';
    case '14-1':return 'В выбранной точке x/x₀ = '+trim(v.k)+', Eₓ/E₀ ≈ '+sig(v.E(v.x)/v.electric,3)+'.';
    case '14-2':return '|B| = |B₀| (r/R)² = '+sig(abs(v.field)*v.k*v.k,4)+' мТл.';
    case '14-3':return 'Задержка второй волны Δt = (δ/360°) T = '+sig(v.T*v.k/360,4)+' нс.';
    case '14-4':return 'При α = '+trim(v.k)+'° амплитуда составляет '+fmt(100*abs(cos(v.alpha)),1)+'% от максимума.';
    case '15-2':return 'Wэл = '+sig(v.W*v.c**2,3)+' нДж, Wмаг = '+sig(v.W*v.s**2,3)+' нДж.';
    case '15-5':{
      if(v.r===1)return 'При полном отражении амплитуда в узлах равна нулю, КСВ → ∞.';
      if(v.r===0)return 'Отражения нет, огибающая горизонтальна и КСВ = 1.';
      const eq=Number.isInteger(v.r*1000)?' = ':' ≈ ';
      return 'КСВ'+eq+trim(1+v.r,3)+' / '+trim(1-v.r,3)+(Number.isInteger(v.standing)?eq:' ≈ ')+trim(v.standing,3)+'.';
    }
    case '15-3':return 'При f = '+trim(v.k)+' ГГц глубина δ ≈ '+sig(v.depth,4)+' мкм.';
    case '15-4':return 'При x ≈ '+fmt(v.x1,3)+' мм остаётся '+trim(v.target)+'% мощности и '+sig(10*sqrt(v.target))+'% амплитуды.';
    case '10-1':{
      const diameter=10+v.k*(.5-v.p);
      return 'При x = '+fmt(v.p)+' м диаметр равен '+fmt(diameter)+' мм, dR/dRцил = '+fmt((10/diameter)**2,3)+'.';
    }
    case '10-5':return 'Uл = '+fmt(v.U(v.I),1)+' В, I = '+fmt(v.I,3)+' А.';
    default:return '';
  }
}
function render(){
  const k=+param.value,v=state(taskId,progress,k,values);
  if(orbit)updateOrbit(v);
  if(reading&&guide.open)caption(reading,explainPoint(v));
  pace=v.pace??1;
  caption(byId('read'),v.read);
  if(tuning)caption(byId('law'),v.detail||'= '+v.law);
  if(loop){
    caption(byId('polarity'),v.signText);
    caption(byId('volts'),v.secondary);
  }
  const unit=spec.parameter[1];
  const val=trim(k,4)+(unit==='°'?'':' ')+unit;
  if(!loop&&!primary)caption(byId('value'),val);
  param.setAttribute('aria-valuetext',val);
  if(phase){
    range(phase,progress*4000);
    const t=v.clock;
    caption(byId('clock'),t);
    phase.setAttribute('aria-valuetext',t);
  }
  presets.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.preset===k));
  if(model){
    model.start();if(spec.view)space(model,v,cam);else flat(model,v);
  }
  graph.start();
  if(['09-2','09-4','10-1'].includes(taskId))archive(graph,v);else graphs(graph,v);
  graph.el.style.cursor=graph.maps.length?'ew-resize':'default';
}
function tickFrame(t){
  if(!run)return;
  if(!origin)origin=t;
  const ms=t-origin;
  if(ms>=1000/52){
    origin=t;
    const physicalRate=loop?+param.value/100:taskId==='14-4'?values.freq/5:pace;
    progress=(progress+min(100,ms)*physicalRate*rate/(1000*spec.duration))%1;
    render();
  }
  frame=requestAnimationFrame(tickFrame);
}
function play(on){
  if(!toggle)return;
  if(on&&toggle.disabled)return;
  cancelAnimationFrame(frame);origin=0;run=on;
  toggle.classList.toggle('stopped',!run);
  toggle.title=run?'Пауза':'Пуск';
  toggle.setAttribute('aria-label',toggle.title);
  if(run)frame=requestAnimationFrame(tickFrame);
}
function seek(p){play(false);progress=clamp(p);render()}
function change(n){if(primary)return updateField(primary,n);range(param,n);render()}
function balancePower(id){
  if(id==='offset')return;
  const {supply}=values,load=byId('load');
  if(id==='supply'){
    param.max=load.max=supply;
    updateField(spec.fields[1],min(supply,values.load),false,false);
  }
  if(id==='param')updateField(spec.fields[1],supply-values.param,false,false);
  else updateField(primary,supply-values.load,false,false);
}
function updateField(def,value,typing=false,draw=true){
  const [sym,unit,lo,hi,step,initial,title,id]=def,slider=byId(id),box=byId('val-'+id);
  range(slider,clamp(value,lo,hi));values[id]=+slider.value;
  slider.setAttribute('aria-valuetext',trim(values[id],5)+' '+unit);
  if(!typing)box.value=trim(values[id],5).replace('−','-');
  box.removeAttribute('aria-invalid');
  if(taskId==='15-5'&&draw)balancePower(id);
  if(loop&&id==='param'){
    toggle.disabled=values.param===0;
    if(toggle.disabled){play(false);toggle.title='Задайте частоту вращения выше нуля'}
    else toggle.title=run?'Пауза':'Пуск';
    toggle.setAttribute('aria-label',toggle.title);
  }
  if(draw)render();
}
function switchDirection(key,initial=false){
  const b=byId(key),field=key==='fieldDir';
  values[key]=initial?1:-values[key];
  // Map to the same physical pose on the reverse trajectory.
  if(!field&&!initial&&progress!==0)progress=1-progress;
  b.setAttribute('aria-pressed',values[key]===-1);
  caption(b.querySelector('b'),field?(values[key]>0?'⇊':'⇈'):(values[key]>0?'↺':'↻'));
  if(!initial)render();
}
if(tuning){
  for(const def of fields){
    const [sym,unit,lo,hi,step,initial,title,id]=def,slider=byId(id),box=byId('val-'+id);
    const parse=()=>box.value.trim()===''?NaN:Number(box.value.trim().replace(',','.').replace('−','-'));
    slider.oninput=()=>updateField(def,+slider.value);
    box.onfocus=()=>box.select();
    box.oninput=()=>{
      const n=parse();
      if(Number.isFinite(n)&&n>=lo&&n<=+slider.max){
        if(taskId==='15-5'&&id==='supply'&&n<values.load){box.removeAttribute('aria-invalid');return}
        updateField(def,n,true);
      }
      else box.setAttribute('aria-invalid','true');
    };
    box.onblur=()=>updateField(def,Number.isFinite(parse())?parse():values[id]);
    box.onkeydown=e=>{
      if(e.key==='Enter')box.blur();
      if(e.key==='Escape'){updateField(def,values[id]);box.blur()}
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();updateField(def,values[id]+(e.key==='ArrowUp'?step:-step));box.select();
      }
    };
  }
  for(const button of document.querySelectorAll('[data-edit]')){
    button.onclick=()=>{
      const key=button.dataset.edit;
      const box=byId('val-'+key);
      if(key==='phase')play(false);
      (box||byId(key)).focus();
      if(box)box.select();
    }
  }
  if(loop){
    for(const key of ['fieldDir','spin'])byId(key).onclick=()=>switchDirection(key);
    byId('axis').onchange=e=>{values.axis=e.target.value;render()};
    byId('observable').onchange=e=>{values.observable=e.target.value;render()};
  }
}
function reset(first=false){
  initialView();progress=first?spec.initial:0;
  if(tuning){
    if(direct)setMode('object');
    if(loop){
      values.axis=byId('axis').value='sides';
      values.observable=byId('observable').value='current';
      switchDirection('spin',true);switchDirection('fieldDir',true);
    }
    for(const def of spec.fields)updateField(def,def[5],false,false);
    if(taskId==='15-5')param.max=byId('load').max=values.supply;
  }
  if(taskId==='11-4')progress=spec.initial;
  rate=1;if(speed)caption(speed,'1×');
  layerButtons.forEach(b=>{
    const L=b.dataset.layer;cam.layers[L]=true;
    b.setAttribute('aria-pressed','true');b.style.setProperty('--color',cols[L]);
  });
  change(spec.parameter[5]);play(first&&!move.matches);
}
byId('reset').onclick=()=>reset(false);
if(!loop&&!primary)param.oninput=()=>change(+param.value);
for(const b of presets)b.onclick=()=>change(+b.dataset.preset);
if(phase)phase.oninput=()=>seek(phase.value/4000);
if(toggle){
  toggle.onclick=()=>play(!run);
  speed.onclick=()=>{rate=rate===1?.5:rate===.5?.25:rate===.25?2:1;caption(speed,trim(rate)+'×')};
  listen(document,'keydown',e=>{
    if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,a,input,select,summary')){
      e.preventDefault();play(!run);
    }
  });
  listen(move,'change',()=>{if(move.matches)play(false)});
  listen(document,'visibilitychange',()=>{origin=0});
}
for(const b of layerButtons)b.onclick=()=>{
  const layer=b.dataset.layer;
  cam.layers[layer]=!cam.layers[layer];
  b.setAttribute('aria-pressed',cam.layers[layer]);render();
};
const expand=byId('expand');
if(!document.fullscreenEnabled)expand.hidden=true;
expand.onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
listen(document,'fullscreenchange',()=>{
  expand.title=document.fullscreenElement?'Выйти из полноэкранного режима':'Во весь экран';expand.setAttribute('aria-label',expand.title);
});
if(spec.view){
  const el=model.el,pointers=new Map();
  let objectAngle=0;
  function startObject(){objectAngle=loop?progress*360*values.spin:+param.value}
  function turn(deg){
    if(loop){
      objectAngle+=deg;
      const cycles=objectAngle*values.spin/360;
      seek(cycles-Math.floor(cycles));
    }else{
      objectAngle=clamp(objectAngle+deg,0,180);
      change(objectAngle);
    }
  }
  function zoom(z){cam.zoom=clamp(cam.zoom*z,.52,2.6);render()}
  function rotate(dx,dy){cam.yaw+=dx;cam.pitch=clamp(cam.pitch+dy,-PI/2,PI/2);render()}
  byId('view').onclick=()=>{initialView();render()};
  byId('in').onclick=()=>zoom(1.2);byId('out').onclick=()=>zoom(1/1.2);
  el.addEventListener('wheel',e=>{e.preventDefault();zoom(exp(-.0016*e.deltaY))},{passive:false});
  el.onkeydown=e=>{
    const m={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
    if(m[e.key]){
      e.preventDefault();
      if(direct&&dragMode==='object'){startObject();turn((e.key==='ArrowRight'||e.key==='ArrowUp'?1:-1)*(e.shiftKey?15:1))}
      else rotate(...m[e.key]);
    }
    if(e.key==='+'||e.key==='=')zoom(1.18);
    if(e.key==='-')zoom(1/1.18);
    if(e.key==='Home'){e.preventDefault();initialView();render()}
  };
  const dist=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)};
  el.onpointerdown=e=>{
    if(e.button!==0)return;el.setPointerCapture(e.pointerId);
    if(direct&&dragMode==='object'&&!pointers.size){if(loop)play(false);startObject()}
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>pointers.delete(e.pointerId);
  el.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const d0=pointers.size===2?dist():0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(d0>0)zoom(dist()/d0);
    else if(pointers.size===1){
      const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
      if(direct&&dragMode==='object')turn((abs(dx)>=abs(dy)?dx:-dy)*(loop?360:220)/min(model.w,model.h));
      else rotate(dx*.011,dy*.011);
    }
  };
}
function probe(e){
  const rect=graph.el.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;
  const G=graph.maps.find(z=>z.top<=py&&py<=z.bottom);if(!G)return;
  const [type,num]=G.fn(clamp((px-G.left)/(G.right-G.left)));
  if(type==='time')seek(num);else change(num);
}
if(guide){
  guide.ontoggle=()=>{
    if(!guide.open)return;
    render();
    guide.scrollIntoView({block:'nearest'});
  };
  guide.onkeydown=e=>{
    if(e.key==='Escape'){guide.open=false;guide.querySelector('summary').focus()}
  };
}
graph.el.onpointerdown=e=>{if(graph.maps.length&&e.button===0){graph.el.setPointerCapture(e.pointerId);probe(e)}};
graph.el.onpointermove=e=>{if(graph.el.hasPointerCapture(e.pointerId))probe(e)};
const observer=new ResizeObserver(()=>{
  for(const pen of [model,graph])if(pen)pen.resize();
  render();
});
if(model)observer.observe(model.el);observer.observe(graph.el);
reset(true);
return ()=>{events.abort();observer.disconnect();cancelAnimationFrame(frame)};
}
if(document.body.dataset.task) setupDiagrams();
