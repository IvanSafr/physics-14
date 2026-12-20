const el=id=>document.getElementById(id)
const canvas=el('scene'),ctx=canvas.getContext('2d'),slider=el('value'),phase=el('phase'),play=el('play')
ctx.scale(2,2)
let p=0,speed=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=performance.now()
function show(){
 draw(ctx,canvas.dataset.task,p,+slider.value)
 el('reading').textContent=slider.value.replace('.',',')
 phase.value=Math.round(p*1000)
 play.textContent=playing?'Пауза':'Старт'
}
function tick(now){
 if(playing && !document.hidden && now-last>=1000/45){
  p=(p+Math.min(100,now-last)*speed/7680)%1
  last=now
  show()
 }
 requestAnimationFrame(tick)
}
play.onclick=()=>{playing=!playing;last=performance.now();show()}
el('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:speed===.25?2:1;el('speed').textContent=String(speed).replace('.',',')+'×'}
el('reset').onclick=()=>{slider.value=slider.defaultValue;speed=1;el('speed').textContent='1×';p=0;show()}
slider.oninput=show
phase.oninput=()=>{playing=false;p=phase.value/1000;show()}
show();requestAnimationFrame(tick)
