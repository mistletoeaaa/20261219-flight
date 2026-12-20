const lowMotion=matchMedia("(prefers-reduced-motion: reduce)").matches
function fieldKit(s){
  s.chain=0
  s.saved=0
  s.debris=[]
  s.kick=0
  s.after=0
  s.freeze=0
  s.scars=0
  s.lastHit=""
  s.scrape=0
}
fieldKit(ship)
function supply(){
  const [x,h,z]=nextFix()
  return [x+(ship.gate%2?-21:21),h+(ship.gate%3===1?10:0),z]
}
function playImpact(hard){
  if(!sound)return
  const start=sound.currentTime
  const buffer=sound.createBuffer(1,Math.ceil(sound.sampleRate*.63),sound.sampleRate)
  const samples=buffer.getChannelData(0)
  let low=0
  for(let j=0;j<samples.length;j++){
    const t=j/sound.sampleRate
    const white=Math.random()*2-1
    low+=.14*(white-low)
    samples[j]=low*Math.exp(-6*t)+white*Math.exp(-38*t)*.44+
      Math.sin(6.283*(38*t+11*(1-Math.exp(-17*t))))*.55*Math.exp(-9*t)
  }
  const noise=sound.createBufferSource(),volume=sound.createGain()
  noise.buffer=buffer
  volume.gain.value=hard?.63:.34
  noise.connect(volume).connect(sound.destination)
  noise.start(start)
}
function impact(kind,side=0){
  const s=ship,hard=kind==="crash",scrape=kind==="rim"
  s.lastHit=kind
  s.kick=hard?.65:scrape?.36:.18
  s.freeze=hard?.095:scrape?.05:0
  s.after=hard?1.4:.6
  if(scrape||hard){
    s.chain=0
    playImpact(hard)
    if(!lowMotion && navigator.vibrate)navigator.vibrate(hard?[65,35,100]:35)
  }else ping(180,.17)
  for(let j=0;j<(hard?94:scrape?44:24);j++){
    const a=Math.random()*Math.PI*2,v=.1+Math.random()*(hard?.71:.45)
    s.debris.push({x:side*.22,y:.02,vx:Math.cos(a)*v+side*.2,
      vy:Math.sin(a)*v-.23,age:0,life:.25+Math.random()*.69,
      scale:.002+Math.random()*.009,angle:a,ink:scrape||hard&&j%3===0?
      (j%2?"#ff9239":"#fff3a1"):(j%2?"#c2efff":"#fff")})
  }
}
function tickEffects(dt){
  const s=ship
  s.kick=Math.max(0,s.kick-dt)
  s.after=Math.max(0,s.after-dt)
  s.scrape=Math.max(0,s.scrape-dt)
  for(const p of s.debris){
    p.age+=dt
    p.vy+=dt*1.55
    p.x+=dt*p.vx
    p.y+=dt*p.vy
    p.angle+=dt*11
  }
  s.debris=s.debris.filter(p=>p.age<p.life)
}
function cameraKick(t){
  const s=ship
  pen.save()
  if(lowMotion||!s.kick)return
  const force=s.kick*s.kick
  pen.translate(width/2+force*28*Math.sin(.095*t),height/2+force*21*Math.cos(.072*t))
  pen.rotate(force*.043*Math.sin(.056*t))
  pen.scale(1+force*.17,1+force*.17)
  pen.translate(-width/2,-height/2)
}
function drawDebris(){
  const s=ship
  pen.save()
  if(s.kick && s.lastHit!=="touch"){
    pen.globalAlpha=s.kick*.52
    pen.fillStyle="#ff6625"
    pen.fillRect(0,0,width,height)
  }
  pen.translate(width/2,skyline+19*focus/51)
  for(const p of s.debris){
    pen.save()
    pen.globalAlpha=Math.max(0,1-p.age/p.life)
    pen.translate(p.x*focus,p.y*focus)
    pen.rotate(p.angle)
    const k=focus*p.scale
    shape(p.ink,[-2*k,0],[k,-k],[2*k,k])
    pen.restore()
  }
  pen.restore()
}
function bonusSignal(){
  if(finalLeg())return
  const [x,y,k]=view(...supply())
  const radius=Math.max(7,Math.min(62,k*9))
  pen.save()
  pen.translate(x,y)
  pen.scale(radius,radius)
  pen.shadowColor="#48ffff"
  pen.shadowBlur=12
  circle("#064a59",0,0,1)
  pen.shadowBlur=0
  pen.strokeStyle="#6dfff4"
  pen.lineWidth=.13
  pen.beginPath()
  pen.arc(0,0,1,0,Math.PI*2)
  pen.stroke()
  pen.fillStyle="#92fff6"
  pen.fillRect(-.64,-.16,1.28,.32)
  pen.fillRect(-.16,-.64,.32,1.28)
  pen.restore()
}
function handleCrossing(){
  const s=ship,[x,y,z]=nextFix()
  const error=Math.hypot(s.east-x,s.altitude-y)
  if(error>46){
    s.chain=0
    traverseGate()
    return
  }
  if(error>32){
    impact("rim",Math.sign(x-s.east))
    s.scrape=.55
    s.scars++
    s.fuel=Math.max(0,s.fuel-8)
    s.speed=Math.max(34,s.speed*.76)
    s.roll+=Math.sign(s.east-x)*.42
    s.gate++
    radio("Wing clipped  /  −8 fuel")
    return
  }
  const [bx,by]=supply()
  const collected=Math.hypot(s.east-bx,s.altitude-by)<10
  const rush=s.speed>=86
  if(!collected&&!rush){
    s.chain=0
    traverseGate()
    return
  }
  s.chain++
  s.saved+=Number(collected)
  const bonus=(collected?550:0)+(rush?260:0)+125*(s.chain-1)
  s.score+=bonus
  const old=s.score-bonus
  traverseGate()
  radio((collected?"Supply secured":"Speed bonus")+" ×"+s.chain+"  +"+(s.score-old))
  ping(980,.48)
}
for(const [button,action] of [[retry,newSortie],[aid,assistance],[hold,pauseFlight]]){
  button.onpointerdown=e=>{
    if(e.pointerType==="touch"){
      e.preventDefault()
      action()
    }
  }
  button.onclick=e=>{
    if(e.pointerType!=="touch"&&!e.sourceCapabilities?.firesTouchEvents)action()
  }
}
