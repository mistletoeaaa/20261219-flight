const screenPlane = document.querySelector("canvas")
const pen = screenPlane.getContext("2d")
const legs = [
  [[0,112,410],[94,144,870],[-62,94,1480],[0,62,1960]],
  [[-36,84,400],[108,124,920],[-85,138,1510],[-122,66,1950],[0,63,2450]]
]
const limit = (value,range=1) => Math.min(range,Math.max(-range,value))
const controls = new Set()
let routeIndex=0, auto=true, ship, drag, sound
function newSortie(){
  const course = legs[routeIndex]
  ship = {
    course, runway:course.at(-1)[2]+490, gate:0, speed:72,
    east:0, altitude:112, north:0, heading:0, slope:0, roll:0,
    active:false, result:"", clock:0, fuel:100, score:0, retries:0,
    caption:"", expires:0, delivered:0
  }
  controls.clear()
  drag=null
  if(typeof fieldKit==="function")fieldKit(ship)
}
newSortie()
function ping(hz,length=.3){
  if(!sound)return
  const channel=sound.createGain(),wave=sound.createOscillator()
  wave.frequency.value=hz
  channel.gain.setValueAtTime(.08,sound.currentTime)
  channel.gain.exponentialRampToValueAtTime(.00001,sound.currentTime+length)
  wave.connect(channel).connect(sound.destination)
  wave.start()
  wave.stop(sound.currentTime+length)
}
function launch(){
  if(ship.result && ship.after>.88)return
  if(ship.result){
    if(ship.result==="Safe landing")routeIndex=1-routeIndex
    newSortie()
  }
  if(!sound && window.AudioContext)sound=new AudioContext()
  ship.active=true
}
function pauseFlight(){
  if(ship.active)ship.active=false
  else launch()
}
function assistance(){
  auto=!auto
  aid.textContent=auto?"ASSIST · M":"MANUAL · M"
}
aid.onclick=assistance
retry.onclick=newSortie
hold.onclick=pauseFlight
window.onkeydown=event=>{
  const code=event.code
  if(event.repeat)return
  if(code==="KeyM")return assistance()
  if(code==="KeyR")return newSortie()
  if(["Escape","KeyP"].includes(code))return pauseFlight()
  if(!/^(Arrow(Up|Down|Right|Left)|Key[WASD]|Space|ShiftLeft|ShiftRight|Enter)$/.test(code))return
  event.preventDefault()
  launch()
  controls.add(code)
}
window.onkeyup=e=>controls.delete(e.code)
window.onblur=()=>{
  ship.active=false
  controls.clear()
  drag=null
}
for(const button of [brake,power]){
  button.onpointerdown=e=>{
    button.setPointerCapture(e.pointerId)
    launch()
    controls.add(button.id)
  }
  button.onlostpointercapture=()=>controls.delete(button.id)
}
screenPlane.onpointerdown=e=>{
  launch()
  screenPlane.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn:0,lift:0}
}
screenPlane.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  drag.turn=limit((e.clientX-drag.x)/55)
  drag.lift=limit((drag.y-e.clientY)/55)
}
screenPlane.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
function nextFix(){
  return ship.course[ship.gate]||[0,6,ship.runway+65]
}
function finalLeg(){return ship.gate===ship.course.length}
function radio(text){
  ship.caption=text
  ship.expires=ship.clock+1.55
}
function finish(reason){
  ship.result=reason
  ship.active=false
  if(reason==="Safe landing"){impact("touch");ping(880,.8)}
  else if(!["Out of fuel","Runway missed"].includes(reason))impact("crash",Math.sign(ship.east)*.6)
  else ping(140,.6)
}
function traverseGate(){
  const s=ship,[x,h,z]=nextFix()
  const offset=Math.hypot(x-s.east,h-s.altitude)
  if(offset>39){
    s.north=z-340
    s.east=x
    s.altitude=h
    s.heading=s.roll=s.slope=0
    s.speed=66
    s.retries++
    radio("Missed beacon · lined up again")
    ping(175)
    return
  }
  const points=Math.round(400-offset*6)
  s.score+=points
  s.gate++
  radio((offset<9?"Perfect line":"Beacon cleared")+"  +"+points)
  ping(440+s.gate*75)
}
function airframe(dt){
  const s=ship
  if(!s.active)return
  const [x,h,z]=nextFix(), distance=Math.max(z-s.north,48)
  const pressed=(...codes)=>Number(codes.some(k=>controls.has(k)))
  const turn=pressed("ArrowRight","KeyD")-pressed("ArrowLeft","KeyA")||drag?.turn||0
  const lift=pressed("ArrowUp","KeyW")-pressed("ArrowDown","KeyS")||drag?.lift||0
  const bearing=turn*.57||(auto?limit((x-s.east)*1.3/distance,.5):0)
  const climb=lift*.39||(auto?limit((h-s.altitude)*1.18/distance,.35):0)
  s.heading+=(bearing-s.heading)*dt*4.5
  s.roll+=(bearing*.63+(bearing-s.heading)*1.2-s.roll)*dt*6
  s.slope+=(climb-s.slope)*dt*5.5
  const boost=pressed("ShiftLeft","ShiftRight","power")
  const slow=pressed("Space","brake")
  const dragForce=finalLeg()?0:Math.abs(s.roll)*3.6+s.slope*12
  s.speed=Math.min(116,Math.max(23,s.speed+dt*(slow?-26:boost?19:-dragForce)))
  s.north+=Math.cos(s.heading)*s.speed*dt
  s.east+=Math.sin(s.heading)*s.speed*dt
  s.altitude=Math.min(275,s.altitude+dt*(s.slope*s.speed-(s.speed<30?7:0)))
  s.clock+=dt
  s.fuel-=dt*(.73+.00018*s.speed**2+boost*.85)
  if(s.fuel<=0)return finish("Out of fuel")
  if(s.altitude<2)return finish("Ice strike · pull up earlier")
  if(Math.abs(s.east)>212)return finish("Outside the pass")
  if(!finalLeg() && s.north>=z)handleCrossing()
  if(finalLeg() && s.north>=s.runway){
    if(s.north>s.runway+355)return finish("Runway missed")
    if(s.altitude>8)return
    if(Math.abs(s.east)>30)return finish("Off centerline")
    if(s.speed>52)return finish("Too fast · brake to 42 m/s")
    if(s.speed<30)return finish("Stall · add power")
    if(s.slope*s.speed < -10)return finish("Hard landing · level earlier")
    s.score+=Math.round(s.fuel*6)
    s.altitude=7
    finish("Safe landing")
  }
}
function approachCue(){
  if(ship.speed<30)return "Stall risk · Shift / +"
  if(ship.speed>52)return "Brake to 42 m/s · Space / −"
  if(Math.abs(ship.east)>30)return ship.east>0?"Move left to centerline":"Move right to centerline"
  if(auto)return "Hold speed · auto descent"
  const ideal=6+Math.max(0,ship.runway-ship.north)*.108
  if(ship.altitude>ideal+4)return "Above glide path · descend"
  if(ship.altitude<ideal-4)return "Below glide path · climb"
  if(ship.altitude<10)return "Level off · release pitch"
  return "On glide path · descend gently"
}

