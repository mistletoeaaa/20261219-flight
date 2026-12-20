let width,height,focus,skyline
const tau=Math.PI*2
const rand=n=>Math.abs(Math.sin(n*17.321+23)*9273.91)%1
function shape(ink,...vertices){
  pen.beginPath()
  for(const v of vertices)pen.lineTo(v[0],v[1])
  pen.closePath()
  pen.fillStyle=ink
  pen.fill()
}
function circle(ink,x,y,r){
  pen.fillStyle=ink
  pen.beginPath()
  pen.arc(x,y,r,0,tau)
  pen.fill()
}
function fade(y0,y1,...stops){
  const paint=pen.createLinearGradient(0,y0,0,y1)
  stops.forEach((tone,i)=>paint.addColorStop(i/(stops.length-1),tone))
  return paint
}
function view(x,h,z){
  const k=focus/Math.max(2,z-ship.north+51)
  return [width/2+k*(x-ship.east),skyline+k*(ship.altitude+19-h),k]
}
function polarLight(){
  skyline=height*(.32+ship.slope*.19)
  focus=Math.min(height*.98,width*.91)
  pen.fillStyle=routeIndex?fade(0,skyline,"#11163e","#455899","#e489a8","#ffcf95"):
    fade(0,skyline,"#124779","#559bc0","#ffbba5","#ffe89d")
  pen.fillRect(0,0,width,skyline+1)
  const sunX=width*.685-ship.east*.21
  pen.shadowColor="#ffdc7a"
  pen.shadowBlur=48
  circle("#ffffde",sunX,skyline-height*.121,height*.062)
  pen.shadowBlur=0
  for(let n=0;n<45;n++){
    const x=rand(n)*width,y=skyline*(.2+.64*rand(n+50))
    shape("#fff1df40",[x-97,y],[x-9,y-2],[x+18,y-6],[x+70,y])
  }
  for(let layer=0;layer<3;layer++){
    const base=skyline+layer*8
    for(let j=-2;j<18;j++){
      const x=width*j/15-ship.east*.18
      const summit=base-height*(.04+.24*rand(41*layer+j))*(.3+1.4*Math.abs(j/15-.5))
      const span=width*(.06+.1*rand(j+4))
      shape(["#b599aa","#857fa0","#586d93"][layer],[x-span,base],[x,summit],[x+span,base])
      shape("#ffe9db",[x-span*.48,(base+summit)*.5],[x,summit],[x+span*.36,summit*.64+base*.36],[x,summit*.8+base*.2])
      shape("#36477166",[x,summit],[x+span,base],[x+span*.17,base])
    }
  }
  pen.fillStyle=fade(skyline,height,"#fff0b4","#81cee0","#439abe","#1d527e")
  pen.fillRect(0,skyline,width,height)
  for(let j=0;j<420;j++){
    const depth=(j*29.9-ship.north%1700+1700)%1700
    const [x,y,k]=view(620*rand(j)-310,0,depth+ship.north)
    if(y>height)continue
    const light=Math.abs(x-sunX)<.06*width
    shape(light?"#fff4c785":"#c0f9ff47",[x,y],[x+k*12,y-1],[x+k*25,y],[x+k*4,y+k])
  }
}
function fjordWall(n,sign){
  const z=n*175
  const edge=225+rand(n*sign)*105
  const [x,y,k]=view(edge*sign,0,z)
  if(y>height*2 || k<.13)return
  pen.save()
  pen.translate(x,y)
  pen.scale(k*sign,k)
  const peak=120+rand(n+sign*14)*270, ridge=107+rand(n+22)*126
  shape("#e5f9ff",[-20,2],[50,-24],[495,-36],[502,8],[120,16])
  shape("#7fbcd5",[-20,2],[113,6],[220,0],[120,16])
  shape("#375a80",[0,0],[30,-92],[ridge,-peak],[510,-90],[500,1])
  shape("#203f63",[0,0],[30,-92],[68,-116],[33,-5])
  shape("#6987a7",[33,-5],[68,-116],[ridge,-peak],[108,-23])
  shape("#233a60",[108,-23],[ridge,-peak],[ridge+132,-104],[ridge+50,-4])
  shape("#557197",[ridge,-peak],[445,-136],[ridge+132,-104])
  shape("#f4fcff",[30,-92],[ridge,-peak],[ridge+100,-peak*.73],[ridge+12,-peak*.81],[ridge-23,-peak*.59],[ridge-20,-peak*.76],[72,-114])
  shape("#a7c4de",[ridge,-peak],[ridge+151,-peak*.66],[ridge+66,-peak*.68],[ridge+92,-peak*.48],[ridge+28,-peak*.65])
  shape("#ffc1a5",[30,-92],[ridge,-peak],[ridge-30,-peak*.78],[78,-130])
  for(let j=0;j<29;j++){
    const u=rand(31*n+j)*195, v=-rand(j+55)*23-4
    const h=9+rand(n+j)*34
    shape("#123750",[u-8,v],[u,v-h],[u+8,v])
    shape("#468192",[u-7,v],[u,v-h],[u,v-5])
    shape("#f2fdff",[u-4,v-h*.46],[u,v-h],[u+4,v-h*.5],[u,v-h*.67])
  }
  if(n%5===1){
    pen.fillStyle="#f35735"
    pen.fillRect(7,-79,4,73)
    for(let j=0;j<3;j++){
      pen.fillStyle="white"
      pen.fillRect(7,-30-j*19,4,8)
    }
    shape("#ff5525",[11,-79],[52,-68],[11,-60])
    circle("#ffdf7e",9,-80,3)
  }
  pen.restore()
}
function airstrip(){
  const end=ship.runway
  function paint(x,w,a,b,ink,h=5){
    shape(ink,view(x,h,end+a),view(x+w,h,end+a),view(x+w,h,end+b),view(x,h,end+b))
  }
  paint(-93,186,-36,440,"#d8eff7",1)
  paint(-32,64,0,370,"#243a51")
  for(let a=0;a<360;a+=24){
    paint(-.9,1.8,a,a+13,"white")
    for(const direction of [-1,1]){
      paint(29*direction,1,a,a+24,"#ffd85a")
      const [x,y,k]=view(31*direction,6,end+a)
      circle("#ffeb88",x,y,.48*k)
    }
  }
  for(let j=-5;j<=5;j++)paint(j*4.5-1.2,2.4,5,24,"#fff")
  const [cx,cy,k]=view(55,5,end+247)
  pen.save()
  pen.translate(cx,cy)
  pen.scale(k,k)
  pen.fillStyle="#ff5838"
  pen.fillRect(-9,-50,18,50)
  pen.fillStyle="#e8fcfa"
  pen.fillRect(-9,-36,18,11)
  pen.fillRect(-15,-62,30,12)
  pen.fillStyle="#16425c"
  pen.fillRect(-14,-60,28,7)
  circle("#fff18a",0,-64,2)
  pen.restore()
}
function beaconArches(){
  for(let j=ship.course.length-1;j>=ship.gate;j--){
    const [x,y,k]=view(...ship.course[j])
    pen.save()
    pen.translate(x,y)
    pen.scale(k,k)
    pen.globalAlpha=j===ship.gate?1:.54
    for(let index=0;index<16;index++){
      const theta=tau*index/16+ship.clock*.09
      pen.beginPath()
      pen.arc(0,0,39,theta,theta+.38)
      pen.lineWidth=4.4
      pen.strokeStyle="#963628"
      pen.stroke()
      pen.beginPath()
      pen.arc(0,-.65,39,theta,theta+.38)
      pen.strokeStyle=index%4===0?"#fff9d6":"#ff881b"
      pen.lineWidth=3.1
      pen.stroke()
    }
    for(let j=0;j<4;j++){
      pen.rotate(tau/4)
      shape("#fffbed",[-3,-46],[3,-46],[0,-42])
    }
    pen.restore()
  }
}
function rescuePlane(){
  pen.save()
  pen.translate(width/2,skyline+19*focus/51)
  const size=focus/545
  pen.scale(size,size)
  pen.rotate(ship.roll)
  pen.transform(1,0,-ship.heading*.75,1,0,0)
  const navy="#142639",cream="#fff8d5",orange="#ff4c24",yellow="#ffbb23"
  for(const side of [-1,1]){
    pen.save()
    pen.scale(side,1)
    shape("#f1ffff55",[148,-2],[150,-2],[181,117],[179,110])
    shape(navy,[3,-24],[139,-17],[155,-9],[151,4],[31,19],[8,19])
    shape(yellow,[8,-27],[142,-18],[151,-7],[147,-1],[22,11])
    shape(orange,[105,-20],[143,-18],[154,-12],[151,-1],[107,4])
    shape(cream,[114,-19],[122,-19],[125,3],[117,3])
    shape(navy,[82,-21],[88,-21],[91,6],[85,6])
    shape("#be731b",[21,6],[80,2],[81,5],[21,10])
    circle(side>0?"#35ffd2":"#ff5546",151,-9,2.8)
    circle("#f8ffff35",53,-18,27)
    circle(navy,53,-12,14)
    circle(orange,53,-15,12)
    circle("#7c3023",53,-12,8)
    circle("#ffde72",53,-13,4)
    shape(navy,[43,-8],[62,-8],[59,10],[47,10])
    shape("#536c81",[45,-6],[60,-6],[58,4],[48,4])
    shape(navy,[20,3],[41,38],[39,40],[16,9])
    shape(navy,[29,36],[43,35],[45,42],[42,47],[29,46])
    shape(yellow,[29,35],[42,34],[43,40],[28,40])
    pen.restore()
  }
  circle(navy,0,-23,24)
  circle(yellow,0,-25,22)
  circle(navy,0,-27,18)
  circle("#2a7793",0,-28,14)
  shape("#95e2e9",[-13,-33],[-7,-40],[7,-40],[-12,-29])
  shape(navy,[-24,-17],[24,-17],[7,47],[-7,47])
  shape(orange,[-22,-17],[22,-17],[6,39],[-6,39])
  shape(cream,[-20,-9],[20,-9],[15,6],[-15,6])
  shape(navy,[-63,38],[0,23],[63,38],[58,46],[-58,46])
  shape(yellow,[-65,34],[0,19],[65,34],[58,41],[-58,41])
  shape("#a01e23",[-8,37],[-3,-23],[6,-17],[9,38],[0,49])
  shape(orange,[-7,33],[-5,-24],[0,-24],[1,44])
  circle("#fffcea",0,-24,2.5)
  pen.restore()
}
