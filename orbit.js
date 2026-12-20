const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],hero=$('.hero'),art=$('.art'),sky=$('#sky'),agent=$('#agent')
const {PI,sin,cos,pow,max,min,abs,exp}=Math,T=PI*2,clamp=(v,a=0,b=1)=>max(a,min(b,v))
let seed=1423
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const sparks=Array.from({length:3800},()=>[rand(),rand(),rand(),rand()])
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,compact=false,clock=0,x=0,y=0,mx=0,my=0,kick=0,over=0,active=false,scatter=0,frame=0
const c=agent.getContext('2d'),s=sky.getContext('2d')
function resize(){
 compact=innerWidth<=860
 const ratio=min(1.65,devicePixelRatio)
 sky.width=hero.clientWidth*ratio;sky.height=hero.clientHeight*ratio
 s.setTransform(ratio,0,0,ratio,0,0)
 const w=Math.round(min(1450,art.offsetWidth*1.6*max(1.3,ratio)))
 agent.width=w;agent.height=w*.875
 c.setTransform(w/1000,0,0,w/1000,w/2,w*.4375)
 scrollFX();paint()
}
function bloom(ctx,x,y,r,clr){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,clr);g.addColorStop(1,clr.slice(0,7)+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function star(ctx,X,Y,r,color){
 ctx.fillStyle=color
 ctx.beginPath();ctx.moveTo(X-r,Y)
 ctx.quadraticCurveTo(X,Y,X,Y-r*1.4);ctx.quadraticCurveTo(X,Y,X+r,Y)
 ctx.quadraticCurveTo(X,Y,X,Y+r*1.4);ctx.quadraticCurveTo(X,Y,X-r,Y);ctx.fill()
}
function contour(R,a,u,t){
 return R*(.78+u*.27)+sin(a*3+t*.92+u*4.2+mx*.63)*(23+kick*14)+cos(a*5-t*.72+u*5+my*.58)*12+sin(2*a-t+u*4)*10
}
// The avatar and the viewport share the same particles and orbital phase.
function scatterStars(target,cx,cy,scale,R,grad,flight,fade=1){
 const count=compact?1080:1750,total=compact?1900:3800
 const w=innerWidth,h=innerHeight
 const accent=flight?sin(PI*pow(flight,.63))**2:0
 const streak=accent*min(w,h)*.067
 target.lineCap='round'
 for(let i=0;i<(flight?total:count);i++){
  const [a,b,d,k]=sparks[i],z=T*a+clock*(.045+.055*d)
  // Keep the original halo. Sample the face and moving outline behind it.
  const grain=i>=count,eye=grain&&i%23===0
  const radius=Math.sqrt(b)
  const rad=grain?(i%2?contour(R,z,b,clock):R*radius):R*(.28+1.39*b)+kick*(80+285*d)
  const startX=eye?mx*28+(i%2?31:-31)+(b-.5)*13:cos(z)*rad
  const startY=eye?my*22-2+(k-.5)*39*(1+over*.12):sin(z)*rad
  const release=eye?.31+.066*b:grain?.21*(1-clamp(rad/R))+.094*d:.078*(1-d)
  const phase=clamp((flight-release)/(1-release))
  const drift=1-(1-phase)**(1.55+1.7*d)
  const reach=.085+.86*d*d+.21*b
  const dx=cos(z)*reach*w*.84-(.035+k*.115)*w
  const dy=sin(z)*reach*h*.78+(.1+.39*k)*h
  const X=cx+startX*scale+dx*drift
  const Y=cy+startY*scale+dy*drift
  const size=(grain?min(1,scale*2.2):0)*(1-drift)+(scale+drift*(1-scale)*.82)*(.55+d*1.65+kick*1.8)+drift*.97
  const light=clamp(fade*(.2+.65*k)*(.75+.24*sin(clock*1.9+i))*(eye?1.2:rad<112?.36:1)*(grain?clamp(flight/.085):1)*(1+.32*drift+.55*accent))
  if(streak>.3&&i%6===0&&d>.26&&phase>0){
   const len=min(drift*.68,streak*(.24+d*d)/max(1,Math.hypot(dx,dy)))
   target.strokeStyle=i%12===0?'#92ebff':'#ba99ff'
   for(let j=0;j<3;j++){
    target.globalAlpha=light*accent*(.52-.19*j)
    target.lineWidth=(.5+size*.42)*(1-j*.25)
    target.beginPath()
    target.moveTo(X-dx*len*j/3,Y-dy*len*j/3)
    target.lineTo(X-dx*len*(j+1)/3,Y-dy*len*(j+1)/3)
    target.stroke()
   }
  }
  target.globalAlpha=light
  if(i%53===0&&accent>.01&&phase>0)bloom(target,X,Y,size*5,i%2?'#805affaa':'#3eceff99')
  target.fillStyle=!eye&&i%3?grad:'#fff'
  if((!grain||phase>.05)&&(i%81===0||accent>.1&&i%53===0))star(target,X,Y,size*(3+accent),'#dbedff')
  else if(!flight)target.fillRect(X,Y,size,size)
  else {target.beginPath();target.arc(X,Y,size*.64,0,T);target.fill()}
 }
}
function paint(){
 const w=hero.clientWidth,h=hero.clientHeight,t=clock
 s.clearRect(0,0,w,h)
 for(let i=0;i<(compact?240:550);i++){
 const [a,b,d,k]=sparks[i],X=a*w+mx*d*17+sin(t*.21+i)*5,Y=(b*h+my*d*13+cos(t*.24+i)*6+h)%h
 s.globalAlpha=(.18+.34*d+.22*sin(k*17+t*.9))*(compact||a>.45?1:.55)
 s.fillStyle=i%3?'#e6e6ff':'#9b99ff'
 if(i%45===0)star(s,X,Y,3+d*3,'#d7e7ff');else s.fillRect(X,Y,.6+k*1.55,.6+k*1.55)
 }
 s.globalAlpha=1
 c.clearRect(-501,-439,1002,878);c.save()
 c.translate(mx*12,my*10+sin(t*1.1)*7)
 const R=168+sin(t*1.7)*4+over*9+kick*12+scatter*17
 c.globalCompositeOperation='lighter'
 const solid=clamp(1-scatter/.29)**2
 c.globalAlpha=solid
 bloom(c,-24,-36,355,'#4d31ff59');bloom(c,104,42,245,'#0a85ff38')
 bloom(c,-104,62,225,'#b724fe43')
 const grad=c.createLinearGradient(-160,94,140,-105)
 ;['#ea76ff','#9451ff','#6274ff','#43b7ff','#7cfff5'].forEach((col,i)=>grad.addColorStop(i/4,col))
 for(let i=0;i<3;i++){
 c.save();c.rotate([-.43,.28,-.19][i]+my*.09+.055*sin(t*.55+i))
 const a=310+i*38,b=85+i*15
 c.strokeStyle=grad;c.lineWidth=.85;c.globalAlpha=.25*solid;c.beginPath();c.ellipse(0,0,a,b,0,0,T);c.stroke()
 const z=t*(.34+i*.07)+i*2.15,X=a*cos(z),Y=b*sin(z)
 c.globalAlpha=.85*solid;bloom(c,X,Y,17,i?'#82aaffab':'#df79ffca')
 c.fillStyle='white';c.beginPath();c.arc(X,Y,3.1,0,T);c.fill();c.restore()
 }
 c.globalCompositeOperation='source-over'
 c.globalAlpha=solid
 const body=c.createRadialGradient(-12,-27,7,0,0,R)
 ;['#060a2a','#0e1341','#222461','#4845a9','#4954dc00'].forEach((col,i)=>body.addColorStop([0,.57,.78,.91,1][i],col))
 c.fillStyle=body;c.beginPath();c.arc(0,0,R,0,T);c.fill()
 c.globalCompositeOperation='lighter'
 c.lineJoin='round'
 const rings=compact?67:90
 for(let i=0;i<rings&&solid;i++){
 const u=i/rings
 c.beginPath()
 for(let j=0;j<=170;j++){
 const a=j*T/170
 const rad=contour(R,a,u,t)
 c.lineTo(cos(a)*rad,sin(a)*rad)
 }
 c.strokeStyle=grad;c.globalAlpha=(i%11===0?.52:.2)*clamp(1-scatter/.16);c.lineWidth=i%11===0?1.55:.85;c.stroke()
 }
 if(!scatter)scatterStars(c,0,0,1,R,grad,0)
 c.globalAlpha=1-clamp((scatter-.23)/.12)
 const blink=1-.94*(1-clamp(scatter*12))*exp(-pow((t%5.3-4.8)/.085,2)),eyeH=43*blink*(1+over*.12)
 for(const sign of [-1,1]){
 const X=mx*28+sign*31,Y=my*22-2
 bloom(c,X,Y,48,'#6771ffb0');c.shadowColor='#86e2ff';c.shadowBlur=18;c.fillStyle='#f4ffff'
 c.beginPath();c.roundRect(X-7,Y-eyeH/2,14,eyeH,7);c.fill();c.shadowBlur=0
 }
 c.restore()
}
function loop(now){
 if(!paused&&!install.open&&now-frame>=1000/34){
 clock+=min(.055,(now-frame)/1000);frame=now
 if(scrollY<hero.offsetHeight&&!document.hidden){
 mx+=(x-mx)*.11;my+=(y-my)*.11;over+=((active?1:0)-over)*.14;kick*=.914
 paint()
 floats.forEach((el,i)=>{el.style.setProperty('--dx',(i===1?22:-17)*mx+'px');el.style.setProperty('--dy',(i===1?14:-20)*my+'px')})
 }
 }
 requestAnimationFrame(loop)
}
const floats=all('.float'),pulse=$('#pulse'),motion=$('#motion')
hero.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();x=clamp((e.clientX-r.x-r.width/2)/(r.width*.65),-1,1);y=clamp((e.clientY-r.y-r.height/2)/(r.height*.65),-1,1)})
hero.onpointerleave=()=>{x=y=0}
pulse.onpointerenter=()=>active=true
pulse.onpointerleave=()=>active=false
pulse.onclick=()=>{kick=1.2;if(paused){kick=0;paint()}}
function motionState(){
 document.documentElement.classList.toggle('paused',paused)
 const label=paused?'Ativar animações':'Pausar animações'
 motion.title=label;motion.setAttribute('aria-label',label)
 if(paused){all('.float video').forEach(v=>v.pause());scatter=kick=0;paint()}
 scrollFX()
}
motion.onclick=()=>{paused=!paused;motionState()}
const audio=new Audio('lia.mp3'),sound=$('.sound')
for(let i=0;i<23;i++){
 const bar=document.createElement('b')
 bar.style.setProperty('--h',16+rand()*84+'%')
 bar.style.setProperty('--d',-rand()+'s')
 $('.bars').append(bar)
}
sound.onclick=()=>{if(audio.paused)audio.play().catch(()=>sound.setAttribute('aria-label','Áudio indisponível'));else audio.pause()}
audio.onplay=audio.onpause=()=>{sound.setAttribute('aria-pressed',String(!audio.paused));sound.setAttribute('aria-label',audio.paused?'Ouvir amostra de narração da Lia':'Pausar narração');kick=.5}
const player=$('#player'),film=$('#player video'),install=$('#install')
all('.watch').forEach(btn=>{
 if(btn.id==="startLesson")return;const v=btn.querySelector("video")
 if(v){
 btn.onpointerenter=()=>{if(!paused)v.play().catch(()=>{})}
 btn.onpointerleave=()=>v.pause()
 }
 btn.onclick=()=>{audio.pause();player.showModal();film.play().catch(()=>{})}
})
player.onclose=()=>film.pause()
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
all('.get').forEach(a=>a.onclick=e=>{e.preventDefault();openInstaller()})
const hash='2e224c217af8e41a94fa42ddf1dabef73507dbffaaf05a3f331fbccde40061fd'
$('#hash').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(hash);b.textContent='SHA-256 copiado ✓'}catch{b.textContent=hash}}
const nav=$('nav'),menu=$('#menu')
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){showMenu(false);menu.focus()}
})
function showMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=e=>{
 showMenu(!nav.classList.contains('open'))
 if(!e.detail&&nav.classList.contains('open'))nav.querySelector('a').focus()
}
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)})
$('a[href="#spotify"]').onclick=()=>{$('#spotify').open=true}
const tabs=all('.tabs button'),imgs=all('.screen img'),section=$('#recursos'),header=$('header'),links=all('nav a')
function select(i){
 tabs.forEach((btn,j)=>{btn.setAttribute('aria-pressed',String(i===j));imgs[j].hidden=i!==j})
}
let sectionIndex=-1
tabs.forEach((btn,i)=>btn.onclick=()=>{select(i)})
function scrollFX(){
 const pos=scrollY,h=innerHeight,progress=clamp(pos/hero.offsetHeight)
 header.classList.toggle('stuck',pos>36)
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=h*.42).at(-1)||links[0]
 links.forEach(link=>{
  link.classList.toggle('active',link===current)
  if(link===current)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
 // Compress the whole character first, then release its existing stars.
 const launch=compact?.17:.28
 const uHold=paused?0:clamp((progress-.025)/(launch-.025))
 const shrink=1-.56*uHold*uHold*(3-2*uHold)
 scatter=paused?0:clamp((progress-launch)/(.68-launch))
 const orbit=$('.orbit')
 const down=progress*h*(compact?.51:.48)
 orbit.style.transform=paused?'':'translateY('+down+'px) scale('+shrink+')'
 orbit.style.opacity=1-clamp((scatter-.3)/.08)
 if(!compact&&!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 $('.copy').style.transform='translateY('+progress*h*.21+'px)'
 $('.copy').style.opacity=1-clamp(progress*2.3)
 floats.forEach((f,i)=>{f.style.opacity=1-clamp(progress*2.4);f.style.scale=progress?1-progress*.32:''})
 const u=clamp(-section.getBoundingClientRect().top/(section.offsetHeight-h))
 const index=min(2,Math.floor(u*3))
 if(index!==sectionIndex){sectionIndex=index;select(index)}
 $('.screen').style.setProperty('--yaw',(u-.5)*13+'deg')
 }else{
 for(const el of [$('.copy'),...floats]){el.style.removeProperty('transform');el.style.removeProperty('opacity');el.style.removeProperty('scale')}
 }
}
if(window.self===window.top){
 addEventListener('scroll',scrollFX,{passive:true})
 addEventListener('resize',resize)
 resize();motionState();requestAnimationFrame(loop)
}



// As amostras usam os picos medidos nos arquivos finais do Orbit.
const waveforms={"caio0.mp3":[5.047375,[5,5,71,100,85,89,83,74,78,67,47,22,6,5,5,5,5,5,5,5,60,75,33,54,80,77,67,64,9,53,83,76,76,67,72,86,98,84,40,6,5,5,5,5,5,5,5,5,16,70,78,10,60,78,87,82,81,86,96,75,84,46,7,5,5,55,72,96,100,83,88,85,38,75,85,78,80,74,75,64,46,5,16,23,20,21,5,5,5,5,5,5]],"caio1.mp3":[4.489875,[5,5,5,5,61,100,89,49,100,54,15,78,86,93,94,52,31,57,87,90,89,85,88,61,52,78,42,15,87,66,35,76,81,29,23,5,5,55,83,69,33,82,88,68,33,46,56,67,51,29,13,5,5,5,5,5,5,5,58,91,28,34,90,75,18,76,99,89,52,10,27,88,43,5,35,77,73,70,45,36,51,47,28,5,5,5,5,5,5,5,5,5]],"clara0.mp3":[4.900375,[5,11,87,83,75,91,81,80,91,82,82,82,74,67,58,24,9,5,5,5,5,5,5,5,43,85,34,86,70,90,26,14,82,72,82,55,45,62,68,61,40,5,5,5,5,5,5,5,5,5,5,47,78,40,5,53,69,78,87,97,97,80,78,7,5,5,39,66,81,86,76,75,21,70,67,41,65,86,100,75,25,5,14,19,13,17,6,5,5,5,5,5]],"clara1.mp3":[4.6375,[5,5,5,61,93,36,55,87,53,14,20,9,68,74,25,5,50,46,44,70,78,95,56,30,6,5,5,5,5,5,5,5,17,36,7,6,7,29,87,90,81,59,70,42,6,5,5,6,6,31,100,87,5,38,65,9,5,5,54,56,26,53,58,58,49,29,75,82,73,7,24,59,54,49,61,62,62,63,63,61,75,79,87,89,86,62,41,15,5,5,5,5]],"davi0.mp3":[5.33675,[5,5,55,97,96,68,95,76,74,83,63,43,21,10,5,5,5,5,5,5,5,69,93,34,28,87,71,67,66,11,67,75,89,63,35,44,50,53,33,16,6,6,5,5,5,5,5,5,5,5,5,13,50,73,61,7,46,69,79,73,91,100,71,69,45,9,5,24,42,72,77,55,74,20,86,54,46,58,60,38,13,5,21,19,11,5,5,5,5,5,5,5]],"davi1.mp3":[4.796625,[5,5,5,5,8,80,39,9,55,72,92,61,36,18,18,57,60,57,54,22,6,5,5,5,19,41,47,40,71,74,68,37,41,77,75,40,8,11,31,52,30,16,9,8,5,5,5,5,5,5,5,5,37,67,39,5,54,100,68,16,11,71,50,61,46,49,53,45,26,11,5,5,5,5,5,6,71,56,59,53,62,57,23,66,58,32,13,8,5,5,5,5]],"lia0.mp3":[5.239,[5,45,87,85,88,83,66,65,60,57,48,39,19,5,5,5,5,5,5,14,92,83,31,93,100,97,73,56,29,64,77,69,70,73,68,66,60,53,23,5,5,5,5,5,5,5,5,5,5,80,79,48,48,76,89,97,90,87,88,81,60,71,17,6,5,61,83,91,86,71,70,58,60,80,90,93,84,76,63,45,5,24,23,45,39,6,5,5,5,5,5,5]],"lia1.mp3":[4.23075,[5,5,6,7,12,82,92,80,46,37,25,86,82,35,8,100,90,86,88,73,70,49,6,13,5,60,87,85,89,92,86,83,38,6,5,14,92,93,87,74,17,15,27,38,49,26,5,5,5,5,5,5,5,5,46,82,86,59,5,67,87,89,84,49,7,70,86,93,69,83,85,84,74,71,45,34,62,63,12,18,11,58,61,46,24,5,5,5,5,5,5,5]]}
const voices=[
 ['Lia','Suave','#c5a5ff','Fecha os olhos por um instante. Dá pra ouvir o mar daqui.'],
 ['Caio','Conversa','#71edff','Sabe aquela viagem que a gente sempre adia? Eu comprei as passagens.'],
 ['Clara','Expressiva','#ffa4e5','A gente conseguiu! Espera, eu preciso ligar pra minha mãe!'],
 ['Davi','Grave','#84adff','Por três dias, ninguém viu o sol. Na quarta manhã, tudo mudou.']
]
const lesson=$('#lesson'),startLesson=$('#startLesson'),choices=all('.playlist button')
const descriptions=[$('#lessonLine').textContent,
'Davi mostra como ajustar a duração da transição Íris entre dois clipes e conferir a passagem na linha do tempo.',
'Caio compara os filtros P&B, Gelo e Solar no mesmo pôr do sol. Repare nas mudanças de cor no monitor.',
'Da linha do tempo à cena final de Um ponto de luz, um curta editado no Orbit Cut.']
const sample=new Audio(),names=all('.cast button'),modes=all('.takes button'),head=$('#playhead'),control=$('#playLine'),deck=$('.voiceDeck')
const common=$('blockquote').textContent
let voice=0,style=0,current=0,barList=[],durationSample=0
function stopOthers(keep){
 for(const item of [lesson,film,audio,sample])if(item!==keep&&!item.paused)item.pause()
}
for(const item of [lesson,film,audio,sample])item.addEventListener('play',()=>stopOthers(item))
function runLesson(){
 lesson.controls=true;startLesson.hidden=true
 lesson.play().catch(e=>{if(e.name!=='AbortError'){startLesson.hidden=false;$('#lessonLine').textContent='Não foi possível reproduzir. Confira sua conexão e tente outra vez.'}})
}
startLesson.onclick=runLesson
lesson.controls=false
lesson.onended=()=>{startLesson.hidden=false;lesson.controls=false}
choices.forEach((btn,i)=>btn.onclick=()=>{
 const file=btn.dataset.file
 if(i!==current){
 lesson.pause()
 lesson.poster=btn.querySelector('img').src
 lesson.src=file+'.mp4'
 lesson.setAttribute('aria-label',btn.querySelector('span').lastChild.textContent)
 lesson.querySelector('track').src=file+'.vtt'
 lesson.load()
 choices.forEach((item,j)=>item.setAttribute('aria-pressed',String(i===j)))
 current=i
 }else lesson.currentTime=0
 $('#lessonLine').textContent=descriptions[i]
 runLesson()
})
const timeLabel=t=>'0:'+String(Math.floor(t)).padStart(2,'0')
function updateSample(){
 const u=clamp(sample.currentTime/durationSample)
 head.value=Math.round(1000*u)
 head.setAttribute('aria-valuetext',timeLabel(sample.currentTime)+' de '+timeLabel(durationSample))
 $('#voicetime').textContent=timeLabel(sample.currentTime||durationSample)
 barList.forEach((bar,i)=>bar.classList.toggle('lit',i<u*barList.length))
}
function sampleState(){
 const on=!sample.paused
 deck.classList.toggle('speaking',on)
 control.innerHTML=on?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14" stroke-width="4"/></svg>':'<svg aria-hidden="true"><use href="#play"/></svg>'
 control.setAttribute('aria-label',(on?'Pausar ':'Ouvir ')+voices[voice][0])
}
function playSample(){
 sample.play().catch(e=>{if(e.name!=='AbortError')$('#announce').textContent='Amostra indisponível. Tente outra vez.'})
}
function chooseVoice(index,scene,listen=true){
 sample.pause()
 voice=index;style=scene
 const [name,label,tone,line]=voices[index],file=names[index].dataset.voice+scene+'.mp3'
 const [length,values]=waveforms[file]
 durationSample=length
 sample.src=file
 sample.preload='metadata'
 deck.style.setProperty('--tone',tone)
 names.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
 modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(scene===i)))
 $('blockquote').textContent=scene?line:common
 $('#announce').textContent=name+' · '+label
 barList=values.map((v,i)=>{
 const bar=document.createElement('i')
 bar.style.height=v+'%'
 if(!paused&&listen)bar.animate([{transform:'scaleY(.1)'},{transform:'scaleY(1)'}],{duration:320,delay:i*2})
 return bar
 })
 $('.peaks').replaceChildren(...barList);sampleState();updateSample()
 if(listen)playSample()
}
sample.onplay=sample.onpause=sampleState
sample.ontimeupdate=sample.onloadedmetadata=updateSample
sample.onended=()=>{sample.currentTime=0;sampleState();updateSample()}
control.onclick=()=>sample.paused?playSample():sample.pause()
head.oninput=()=>{if(sample.readyState){sample.currentTime=head.value/1000*durationSample;updateSample()}}
names.forEach((b,i)=>{b.style.setProperty('--a',voices[i][2]);b.onclick=()=>chooseVoice(i,style)})
modes.forEach((b,i)=>b.onclick=()=>chooseVoice(voice,i))
chooseVoice(0,0,false)

// Projeção das partículas do instalador do Orbit, adaptada para canvas.
const field=$('#cloud'),g=field.getContext('2d'),colors=['#ff98f4','#c48cff','#9983ff','#70baff','#5bf7ff','#eeffff']
let orbFrame,origin=0,trigger=-5000,drift=0
function cloudFrame(now){
 if(!install.open)return
 const t=paused?1.2:(now-origin)/1000,flash=paused?0:max(0,1-(now-trigger)/1050),blast=sin(PI*flash)*flash
 const radius=1+.06*sin(t*3)-.28*max(0,flash-.63)*2.7
 g.setTransform(2,0,0,2,480,246);g.clearRect(-241,-124,482,250);g.globalCompositeOperation='lighter'
 bloom(g,0,0,120,'#8f4bff77');bloom(g,0,0,64,'#50ddff4c')
 if(blast>0)bloom(g,0,0,140,'#a88aff7c')
 for(let i=0;i<2900;i++){
 const band=i%20,u=Math.floor(i/20)/145,a=u*T+t*1.48+band*.285,b=band*.318+t*1.03
 const r=radius*(75+18*sin(3*a+t*2.2+band*.33)+11*cos(5*a-t*2.68+b)+11*(i%7)/6)+blast*(12+i*79%83)
 const curve=b+.66*sin(a*2+t*1.87),x=r*cos(a),y=r*sin(a)*cos(curve),z=r*sin(a)*sin(curve)
 const phi=drift+t*.14,xx=(x*cos(phi)-y*sin(phi))*(1+z*.0013),yy=(x*sin(phi)+y*cos(phi))*(1+z*.0013)
 const depth=clamp(.54+z/212),glint=clamp((sin(u*27+t*5+band)-.75)*4),size=.43+.6*depth+.66*glint
 const col=i%17===0||glint>.9?5:clamp(Math.floor(2.4+xx*.022+sin(b+t)*.8),0,4)
 g.fillStyle=colors[col];g.globalAlpha=.32+depth*.59
 g.beginPath();g.arc(xx,yy,size,0,T);g.fill()
 if(i%127===0&&depth>.45)bloom(g,xx,yy,8,colors[col]+'9a')
 }
 for(let i=0;i<100;i++){
 const a=t*.7+i*2.4,r=110+((i*61+t*40)%100),x=r*cos(a),y=.48*r*sin(a)
 g.fillStyle=colors[i%6];g.globalAlpha=(210-r)/130
 g.beginPath();g.arc(x,y,i%12?1.1:3.4,0,T);g.fill()
 }
 g.globalAlpha=1
 if(!paused)orbFrame=requestAnimationFrame(cloudFrame)
}
field.onpointermove=e=>{const r=field.getBoundingClientRect();drift=(e.clientX-r.left)/r.width-.5}
field.onclick=()=>{trigger=performance.now()}
function openInstaller(){
 stopOthers(null)
 $('#getTitle').textContent='Orbit para Windows'
 $('#exe').classList.remove('requested');$('#transfer').textContent=''
 $('#hash').textContent='Copiar SHA-256'
 $('#exe span').textContent='Baixar instalador'
 install.showModal();install.scrollTop=0
 cancelAnimationFrame(orbFrame)
 origin=performance.now();trigger=origin-480;cloudFrame(origin)
}
install.onclose=()=>cancelAnimationFrame(orbFrame)
$('#exe').onclick=()=>{
 trigger=performance.now()
 $('#exe').classList.add('requested');$('#getTitle').textContent='Download solicitado'
 $('#exe span').textContent='Baixar novamente'
 $('#transfer').textContent='Confira os downloads do navegador. Quando o arquivo terminar de baixar, abra o instalador do Orbit.'
}

