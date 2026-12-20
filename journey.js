// A posição da página determina a forma do campo, inclusive ao rolar de volta.
;(()=>{
 if(window.self!==window.top)return
 const sky=document.createElement('canvas'),ctx=sky.getContext('2d')
 sky.id='trail';sky.setAttribute('aria-hidden','true');hero.after(sky)
 const root=document.documentElement,logo=$('#baixar img'),screen=$('.screen'),voiceTitle=$('#vozes h2')
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
 const mix=(a,b,k)=>a+(b-a)*k
 // Keep each word intact at line breaks and the gradient phrase on one surface.
 function titleParts(el){
  const node=el.firstChild
  if(node.nodeType!==Node.TEXT_NODE)return []
  const frag=document.createDocumentFragment()
  for(const word of node.data.split(/( +)/)){
   if(!word.trim()){frag.append(word);continue}
   const wrap=document.createElement('em')
   for(const ch of word){
    const glyph=document.createElement('i')
    glyph.textContent=ch
    wrap.append(glyph)
   }
   frag.append(wrap)
  }
  node.replaceWith(frag)
  return [...el.querySelectorAll('em i')]
 }
 const groups=[
  ['.eyebrow',0],['main h2',0],['.appear>p',0],['.tabs button',-1],['.screen',1],
  ['.stage',-1],['.playlist button',1],['.cast button',-1],['.studio',1],
  ['.faq details',0],['#baixar img',0],['#baixar .get',0],['#baixar .more',0]
 ].flatMap(([sel,dir])=>all(sel).map((el,i)=>({
  el,dir,letters:el.matches('h2')?titleParts(el):null,
  panel:el.matches('.screen,.stage'),row:el.matches('button,details'),
  voice:el.matches('.cast button'),order:i,delay:el.matches('button,details')?i*.032:0
 })))
 // Pointer light follows the local surface, independently of scroll transforms.
 const fine=matchMedia('(any-hover:hover) and (any-pointer:fine)')
 // Same cursor falloff as the app, measured against the resting baseline.
 const marks=all('.brand').map(brand=>{
  const word=brand.querySelector('.wordmark')
  brand.setAttribute('aria-label','Orbit início')
  word.setAttribute('aria-hidden','true')
  const letters=Array.from(word.textContent,(ch,i)=>{
   const span=document.createElement('span')
   span.textContent=ch
   span.style.setProperty('--i',i)
   return span
  })
  word.replaceChildren(...letters)
  function release(){
   letters.forEach(ch=>ch.style.removeProperty('--lift'))
   brand.style.removeProperty('--tilt')
  }
  brand.addEventListener('pointermove',e=>{
   if(paused||!fine.matches||e.pointerType==='touch')return
   const rect=brand.getBoundingClientRect()
   const distances=letters.map(ch=>{
    const box=ch.getBoundingClientRect()
    return e.clientX-box.left-box.width/2
   })
   brand.style.setProperty('--tilt',((e.clientX-rect.left)/rect.width*64-38)+'deg')
   letters.forEach((ch,i)=>ch.style.setProperty('--lift',(-exp(-(distances[i]**2)/450)*3.8)+'px'))
  })
  for(const event of ['pointerleave','pointercancel'])brand.addEventListener(event,release)
  return release
 })
 const cards=all('header nav a,header .glass,#menu,.playlist button,.cast button,.tabs button,.screen,.float,.faq summary')
 function reset(el){
  el.classList.remove('lit')
  for(const prop of ['--px','--py','--rx','--ry'])el.style.removeProperty(prop)
 }
 cards.forEach(el=>{
  el.classList.add('surface')
  el.addEventListener('pointermove',e=>{
   if(paused||!fine.matches||e.pointerType==='touch')return
   const rect=el.getBoundingClientRect()
   const u=clamp((e.clientX-rect.left)/rect.width),v=clamp((e.clientY-rect.top)/rect.height)
   el.style.setProperty('--px',u*100+'%')
   el.style.setProperty('--py',v*100+'%')
   el.style.setProperty('--rx',(0.5-v)*6+'deg')
   el.style.setProperty('--ry',(u-.5)*5+'deg')
   el.classList.add('lit')
  })
  for(const event of ['pointerleave','pointercancel'])el.addEventListener(event,()=>reset(el))
 })
 const dots=Array.from({length:1450},(_,i)=>[rand(),rand(),rand(),rand(),i%6])
 let source,copyTop
 let w,h,raf=0,last=0,exit=0,focus=0,end=0,vy=0,ly=0,L=0
 function measure(){
  w=root.clientWidth;h=innerHeight
  const d=min(devicePixelRatio,1.5)
  sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  update()
 }
 function update(){
  raf=0
  if(paused){
   cards.filter(el=>el.classList.contains("lit")).forEach(reset)
   marks.forEach(release=>release())
   groups.forEach(({el,letters})=>{
    for(const key of ['--reveal','--edge','--fold','--turn','translate','scale','opacity','rotate'])el.style.removeProperty(key)
    letters?.forEach(ch=>ch.style.removeProperty('--rise'))
   })
   screen.style.removeProperty('--yaw')
   return
  }
  const p=scrollY/hero.offsetHeight
  source=agent.getBoundingClientRect()
  if(compact)copyTop=$('.copy').getBoundingClientRect().top
  exit=ease((p-.09)/.82)
  const vr=$('#vozes').getBoundingClientRect(),lr=$('#baixar').getBoundingClientRect()
  vy=vr.top+voiceTitle.offsetTop-46;ly=lr.top+logo.offsetTop+logo.offsetHeight/2
  focus=ease((h-vy)/(.55*h))*ease((vy+.45*h)/(.46*h))
  end=ease((h-ly)/(.55*h))
  L=clamp(scrollY/max(1,root.scrollHeight-h))
  // Read offsets independent of the transforms applied below.
  const tops=groups.map(({el})=>{
   let y=-scrollY
   for(let n=el;n;n=n.offsetParent)y+=n.offsetTop
   return y
  })

  const bounds=section.getBoundingClientRect(),u=clamp(-bounds.top/max(1,section.offsetHeight-h))
  tabs.forEach((tab,i)=>tab.style.setProperty('--chapter',clamp(u*3-i)))
  groups.forEach(({el,dir,delay,letters,panel,row,voice,order},i)=>{
   const span=panel?.48:letters?.39:row?.32:.26
   const entered=el.matches(':focus-within')?1:clamp(((h-tops[i])/h-delay)/(span*(compact?.8:1)))
   const k=(1-entered)**2
   const leave=el===screen&&!compact?ease((bounds.bottom/h-.25)/.7):1
   if(letters){
    const tail=1-ease((entered-.26)/.74)
    el.style.setProperty('--reveal',tail)
    letters.forEach((ch,j)=>{
     const lag=.38*j/letters.length
     ch.style.setProperty('--rise',1-ease((entered-lag)/.54))
    })
    return
   }
   el.style.opacity=entered===1?'':ease(entered*1.65)
   const fan=voice?(order-1.5)*.67:dir
   const x=fan*k*(compact?19:panel?96:81)
   const y=k*(panel?95:row?52:34)
   el.style.translate=k?x+'px '+y+'px':''
   el.style.scale=k||leave<1?1-k*(panel?.24:voice?.23:.08)-(1-leave)*.1:''
   el.style.rotate=k&&fan?fan*k*(voice?16:panel?4:6)+'deg':''
   if(panel){
    el.style.setProperty('--edge',ease(entered*1.28)*135-16+'%')
    el.style.setProperty('--fold',k*19+'deg')
   }
   if(row)el.style.setProperty('--turn',k*(voice?-125:dir*15)+'deg')
  })
  if(exit||last){draw(performance.now());if(!exit)last=0}
 }
 function draw(now){
  last=now
  ctx.clearRect(0,0,w,h)
  if(!exit||paused)return
  const t=now*.00068,b=ease((exit-.34)/.66)
  ctx.globalCompositeOperation='lighter'
  if(exit<1&&source){
   const scale=source.width/1000
   const cx=source.left+source.width/2+mx*12*scale
   const cy=source.top+source.height/2+(my*10+sin(clock*1.1)*7)*scale
   const grad=ctx.createLinearGradient(cx-160*scale,cy+94*scale,cx+140*scale,cy-105*scale)
   ;['#ea76ff','#9451ff','#6274ff','#43b7ff','#7cfff5'].forEach((color,i)=>grad.addColorStop(i/4,color))
   scatterStars(ctx,cx,cy,scale,168+sin(clock*1.7)*4+over*9+kick*12+scatter*17,grad,scatter,1-ease((exit-.57)/.43))
   if(compact){
    // Let the burst pass behind the mobile headline without washing out the type.
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    ctx.globalAlpha=1
    const veil=ctx.createLinearGradient(0,copyTop-38,0,copyTop+60)
    veil.addColorStop(0,'transparent')
    veil.addColorStop(1,'rgba(0,0,0,.84)')
    ctx.fillStyle=veil
    ctx.fillRect(0,0,w,h)
    ctx.restore()
   }
  }
  if(!b){ctx.globalAlpha=1;return}
  const amplitude=sample.paused?0:(parseFloat(barList[Math.floor(sample.currentTime/durationSample*barList.length)]?.style.height)||0)/100
  const n=compact?670:dots.length
  for(let i=0;i<n;i++){
   const [u,v,r,d,j]=dots[i],z=u*T,theta=z+exit*3+t*.32
   const f=z*1.28+L*21+t*.42
   const wave=h*(.51+.34*sin(f)+.09*cos(f*2.4)+(r-.5)*(.08+.27*v))
   let px=u*w,py=wave
   const line=vy+sin(z*3+t*2)*18+sin(z*15+t*4)*(8+amplitude*47)+(r-.5)*v*64
   py=mix(py,line,focus)
   const orbit=theta+t*.35,R=min(w*.42,320)*(.52+.48*v)
   px=mix(px,w*.5+R*cos(orbit),end)
   py=mix(py,ly+R*(.24*sin(orbit)-.16*cos(orbit))+(d-.5)*29,end)
   const bright=1-abs(2*u-1)
   ctx.globalAlpha=b*(.28+r*.7)*(.42-.31*bright+.36*focus+.35*end)
   ctx.fillStyle=colors[j]
   const size=.62+d*1.65
   if(i%77===0)star(ctx,px,py,size*2,colors[j])
   else ctx.fillRect(px,py,size,size)
  }
  ctx.globalAlpha=1
 }
 function tick(now){
  if(!paused&&exit&&!install.open&&!player.open&&!document.hidden&&now-last>40)draw(now)
  requestAnimationFrame(tick)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update)}
 addEventListener('focusin',schedule)
 addEventListener('focusout',schedule)
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',measure)
 motion.addEventListener('click',schedule)
 new ResizeObserver(schedule).observe($('main'))
 measure();requestAnimationFrame(tick)
})()


