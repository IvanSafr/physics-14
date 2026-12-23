'use strict';
function setupDiagrams(){
const events=new AbortController();
const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
const byId=id=>document.getElementById(id);
const taskId=document.body.dataset.task, spec=tasks[taskId];
const graph=new Pen(byId('graph')), model=byId('model')?new Pen(byId('model')):null;
const phase=byId('phase'), param=byId('param'), toggle=byId('toggle'), speed=byId('speed');
const layerButtons=[...document.querySelectorAll('[data-layer]')];
const presets=[...document.querySelectorAll('[data-preset]')];
const cam={layers:{}};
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
function render(){
  const k=+param.value,v=state(taskId,progress,k);
  caption(byId('read'),v.read);
  const unit=spec.parameter[1];
  const val=trim(k,4)+(unit==='°'?'':' ')+unit;
  caption(byId('value'),val);
  param.setAttribute('aria-valuetext',val);
  if(phase){
    range(phase,progress*4000);
    const t=taskId==='11-4'?fmt(1+k*progress):v.clock;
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
    progress=(progress+min(100,ms)*rate/(1000*spec.duration))%1;
    render();
  }
  frame=requestAnimationFrame(tickFrame);
}
function play(on){
  if(!toggle)return;
  cancelAnimationFrame(frame);origin=0;run=on;
  toggle.classList.toggle('stopped',!run);
  toggle.title=run?'Пауза':'Пуск';
  toggle.setAttribute('aria-label',toggle.title);
  if(run)frame=requestAnimationFrame(tickFrame);
}
function seek(p){play(false);progress=clamp(p);render()}
function change(n){range(param,n);render()}
function reset(first=false){
  initialView();progress=first?spec.initial:0;
  if(taskId==='11-4')progress=spec.initial;
  rate=1;if(speed)caption(speed,'1×');
  layerButtons.forEach(b=>{
    const L=b.dataset.layer;cam.layers[L]=true;
    b.setAttribute('aria-pressed','true');b.style.setProperty('--color',cols[L]);
  });
  change(spec.parameter[5]);play(first&&!move.matches);
}
byId('reset').onclick=()=>reset(false);
param.oninput=()=>change(+param.value);
for(const b of presets)b.onclick=()=>change(+b.dataset.preset);
if(phase)phase.oninput=()=>seek(phase.value/4000);
if(toggle){
  toggle.onclick=()=>play(!run);
  speed.onclick=()=>{rate=rate===1?.5:rate===.5?.25:rate===.25?2:1;caption(speed,trim(rate)+'×')};
  listen(document,'keydown',e=>{
    if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,a,input')){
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
  function zoom(z){cam.zoom=clamp(cam.zoom*z,.52,2.6);render()}
  function rotate(dx,dy){cam.yaw+=dx;cam.pitch=clamp(cam.pitch+dy,-PI/2,PI/2);render()}
  byId('view').onclick=()=>{initialView();render()};
  byId('in').onclick=()=>zoom(1.2);byId('out').onclick=()=>zoom(1/1.2);
  el.addEventListener('wheel',e=>{e.preventDefault();zoom(exp(-.0016*e.deltaY))},{passive:false});
  el.onkeydown=e=>{
    const m={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
    if(m[e.key]){e.preventDefault();rotate(...m[e.key])}
    if(e.key==='+'||e.key==='=')zoom(1.18);
    if(e.key==='-')zoom(1/1.18);
    if(e.key==='Home'){e.preventDefault();initialView();render()}
  };
  const dist=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)};
  el.onpointerdown=e=>{
    if(e.button!==0)return;el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>pointers.delete(e.pointerId);
  el.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const d0=pointers.size===2?dist():0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(d0>0)zoom(dist()/d0);
    else if(pointers.size===1)rotate((e.clientX-prev.x)*.011,(e.clientY-prev.y)*.011);
  };
}
function probe(e){
  const rect=graph.el.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;
  const G=graph.maps.find(z=>z.top<=py&&py<=z.bottom);if(!G)return;
  const [type,num]=G.fn(clamp((px-G.left)/(G.right-G.left)));
  if(type==='time')seek(num);else change(num);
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
