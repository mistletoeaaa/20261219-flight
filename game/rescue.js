const gold="#ffda80"
function caption(text,x,y,px,ink="white",side="center"){
  pen.font="bold "+px+"px Arial"
  pen.textAlign=side
  pen.fillStyle=ink
  pen.shadowColor="#071b36"
  pen.shadowBlur=5
  pen.fillText(text,x,y)
  pen.shadowBlur=0
}
function flightDeck(){
  const s=ship, narrow=width<720, center=width*.5
  const [x,h,z]=nextFix(), landing=finalLeg()
  const range=Math.max(0,Math.round((landing?s.runway:z)-s.north))
  const title=landing?"RUNWAY":"BEACON  "+(s.gate+1)+" / "+s.course.length
  const heading=String(Math.round(s.heading*180/Math.PI+360)%360).padStart(3,"0")
  pen.fillStyle=fade(0,narrow?135:118,"#041833da","#081e3a00")
  pen.fillRect(0,0,width,140)
  pen.fillStyle=fade(height-185,height,"#061a3400","#03162fe0")
  pen.fillRect(0,height-185,width,185)
  const line=narrow?85:48
  caption(title+"    •    "+range+" m",center,line,narrow?16:21,gold)
  const delta=Math.round(x-s.east)
  const guide=Math.abs(delta)>7?(delta>0?"RIGHT  ":"LEFT  ")+Math.abs(delta)+" m     ":""
  caption(guide+(landing?"6–8 m   /   30–52 m/s":"ALT  "+h+" m"),center,line+22,14)
  caption("ICEWING",width*.034,narrow?36:48,narrow?18:24,"white","left")
  if(s.fuel<25)caption("FUEL  "+Math.ceil(s.fuel)+"%",width*.034,narrow?55:72,12,gold,"left")
  const touch=matchMedia("(pointer: coarse)").matches
  if(s.active){
    const y=height-(touch?112:31)
    const spacing=Math.min(width*.32,184)
    for(const i of [-1,0,1]){
      const u=center+i*spacing
      const value=i===0?heading+"°":i<0?Math.round(s.speed)+" m/s":Math.round(s.altitude)+" m"
      const warn=landing&&(i<0?(s.speed>52||s.speed<30):i>0&&s.altitude>8&&range<35)
      caption(["SPEED","HDG","ALT"][i+1],u,y-25,11,"#c1e4f1")
      caption(value,u,y,narrow?19:24,warn?gold:"white")
    }
    const note=s.expires>s.clock && (!landing||s.scrape)?s.caption:landing?approachCue():s.clock<4?"Collect +   /   86 m/s for bonus":""
    if(note)caption(note,touch&&narrow?width*.31:center,touch?height-49:height-85,narrow?12:17,gold)
  }else{
    caption(s.result||(s.clock?"Paused":"Tap or press Enter to launch"),center,height-46,narrow?17:23)
    const help=narrow?"Drag to fly   •   − brake   •   + thrust":"WASD / drag to fly    •    Space brake    •    Shift power    •    M assist"
    caption(s.result?(s.result==="Safe landing"?s.score+" pts  /  Tap for next flight":"Tap to fly again"):help,center,height-19,13,gold)
  }
  if(drag){
    circle("#ffffff38",drag.x,drag.y,55)
    circle("#ffffffac",drag.x+55*drag.turn,drag.y-55*drag.lift,16)
  }
  const symbol=s.active?"Ⅱ":"▶"
  if(hold.textContent!==symbol)hold.textContent=symbol
  thrust.style.display=s.active&&touch?"flex":"none"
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
  if(ship.runway-ship.north<1050)airstrip()
  beaconArches()
  bonusSignal()
  pen.save()
  if(ship.lastHit==="crash" && ship.result && !lowMotion){
    const a=Math.min(.8,1.4-ship.after)
    pen.translate(width/2,height*.716)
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
