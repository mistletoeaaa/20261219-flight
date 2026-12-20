const gold="#ffe490"
function caption(text,x,y,px,ink="white",side="center"){
  pen.font="bold "+px+"px Arial"
  pen.textAlign=side
  pen.fillStyle=ink
  pen.shadowColor="#09243b"
  pen.shadowBlur=5
  pen.fillText(text,x,y)
  pen.shadowBlur=0
}
function flightDeck(){
  const s=ship, narrow=width<720, center=width*.5
  const [x,h,z]=nextFix(),range=Math.max(0,Math.round((finalLeg()?s.runway:z)-s.north))
  const compass=narrow?86:35
  pen.fillStyle=fade(0,142,"#061c37bf","#061c3700")
  pen.fillRect(0,0,width,142)
  caption("ICEWING",width*.032,narrow?34:45,narrow?19:31,gold,"left")
  caption(routeIndex?"02   NIGHT RELAY":"01   NORTH PASS",width*.032,narrow?51:64,11,"white","left")
  caption(String((360+Math.round(s.heading*180/Math.PI))%360).padStart(3,"0")+"°",center,compass,21)
  for(let j=-11;j<=11;j++){
    pen.fillStyle=j?"#ffffffad":gold
    pen.fillRect(center+12*j,compass+7,2,j%3?4:10)
  }
  if(s.active&&!finalLeg()){
    const side=supply()[0]>s.east?"›":"‹"
    caption("+ "+s.saved+"   /   "+s.score+" pts    "+side,center,height*.79,14,"#a6fff9")
  }
  const marker=finalLeg()?"RUNWAY":"BEACON  "+(1+s.gate)+" / "+s.course.length
  caption(marker+"    ·    "+range+" m",center,compass+43,17,gold)
  const dx=Math.round(x-s.east)
  const cue=Math.abs(dx)<6?"ON COURSE":Math.abs(dx)+" m "+(dx>0?"RIGHT ›":"‹ LEFT")
  caption(cue+"   /   "+(finalLeg()?"6–8 m   /   30–52 m/s":"ALT "+h+" m"),center,compass+64,13)
  caption(Math.ceil(s.fuel)+"% FUEL",width*.97,narrow?70:100,13,"white","right")
  for(const right of [-1,1]){
    const u=center+width*.405*right, y=height*.51
    circle("#07274477",u,y-3,narrow?32:46)
    caption(right<0?"SPEED":"ALT",u,y-27,12,gold)
    caption(Math.round(right<0?s.speed:s.altitude),u,y+7,narrow?24:38)
    caption(right<0?"m/s":"m",u,y+29,13)
    for(let j=-8;j<=8;j++){
      pen.fillStyle=j?"#fffe":gold
      pen.fillRect(u-right*(narrow?28:50),y+9*j,-right*(j%4?5:12),2)
    }
  }
  const advice=(auto?"Steer to +  /  86 m/s for bonus":"Collect +   /   Avoid orange rim")
  const footer=narrow?height-105:height-78
  caption(s.result?(s.result==="Safe landing"?s.saved+" supplies   •   "+s.scars+" wing hits":Math.round(s.speed)+" m/s   /   "+Math.round(s.altitude)+" m"):s.expires>s.clock && (!finalLeg()||s.scrape)?s.caption:finalLeg()?approachCue():advice,center,footer,narrow?15:18,gold)
  if(!s.active){
    pen.fillStyle="#06223ccb"
    pen.fillRect(0,height-67,width,67)
    caption(s.result||(s.clock?"Paused":"Tap or press Enter to launch"),center,height-39,narrow?16:20)
    const help=narrow?"Drag to fly   •   − brake   •   + thrust":"WASD / drag to fly    •    Space brake    •    Shift power    •    M assist"
    caption(s.result?(s.result==="Safe landing"?s.score+" pts  /  Tap for next flight":"Tap to fly again"):help,center,height-15,13,gold)
  }else if(narrow)caption("Drag to steer",76,height-45,14)
  else caption("WASD    STEER         SPACE    BRAKE         SHIFT    POWER         P    PAUSE",center,height-29,12)
  if(drag){
    circle("#ffffff38",drag.x,drag.y,55)
    circle("#ffffffac",drag.x+55*drag.turn,drag.y-55*drag.lift,16)
  }
  const symbol=s.active?"Ⅱ":"▶"
  if(hold.textContent!==symbol)hold.textContent=symbol
  thrust.style.display=s.active?"flex":"none"
}
let previous=performance.now()
function animate(t){
  let dt=Math.min(.16,(t-previous)/1000)
  previous=t
  if(ship.active || ship.result)tickEffects(dt)
  const holdTime=Math.min(ship.freeze,dt)
  ship.freeze-=holdTime
  dt-=holdTime
  while(dt>0){
    airframe(Math.min(.01,dt))
    dt-=.01
  }
  if(width!==screenPlane.clientWidth||height!==screenPlane.clientHeight){
    width=screenPlane.clientWidth
    height=screenPlane.clientHeight
    const dpr=Math.min(2,devicePixelRatio)
    screenPlane.width=width*dpr
    screenPlane.height=height*dpr
    pen.setTransform(dpr,0,0,dpr,0,0)
  }
  cameraKick(t)
  polarLight()
  for(let n=Math.floor(ship.north/175)+20;n>=Math.floor(ship.north/175);n--){
    fjordWall(n,-1)
    fjordWall(n,1)
  }
  airstrip()
  beaconArches()
  bonusSignal()
  pen.save()
  if(ship.lastHit==="crash" && ship.result && !lowMotion){
    const a=Math.min(.8,1.4-ship.after)
    pen.translate(width/2,skyline+19*focus/51)
    pen.translate(0,a*a*focus*.16)
    pen.rotate(a*(ship.east<0?-.86:.86))
    pen.translate(-width/2,-skyline-19*focus/51)
  }
  rescuePlane()
  pen.restore()
  drawDebris()
  pen.restore()
  flightDeck()
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)


