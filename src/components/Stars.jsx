import {useEffect,useRef} from 'react'
import {sc} from '../scroll'
const TAU=Math.PI*2
const TINT=['255,255,255','255,236,214','198,214,255']
// A live night sky. Three things move: the whole star field turns slowly about a pole (and a little more as you scroll),
// each star twinkles on its own rhythm, and shooting stars fall across the sky every few seconds.
export default function Stars(){
  const r=useRef()
  useEffect(()=>{
    const c=r.current,x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches
    let w=0,h=0,px=0,py=0,R=0,S=[],M=[],raf=0,last=0,nextM=.9,mx=0,my=0,cx=0,cy=0,seed=11,rt=0,now=0
    const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    const build=()=>{
      w=innerWidth;h=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.75)
      c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);x.setTransform(dpr,0,0,dpr,0,0)
      // the field is a disc around the pole, so it keeps covering the screen as it turns
      px=w*.72;py=h*.16;R=Math.hypot(Math.max(px,w-px),Math.max(py,h-py))+h*.12
      const n=Math.min(2200,Math.round(Math.PI*R*R/7600));S=[];seed=11
      for(let i=0;i<n;i++){const z=.12+rnd()*rnd()*.88,k=rnd(),big=rnd()>.975
        S.push({d:Math.sqrt(rnd())*R,a:rnd()*TAU,z,s:.32+z*1.05+(big?.55:0),al:.24+z*.66,ph:rnd()*TAU,f:.5+rnd()*2.6,am:.25+rnd()*.5,
          t:k>.84?TINT[k>.92?1:2]:TINT[0],fl:z>.78&&rnd()>.5})}
      draw(now)}
    const spawn=(late=0)=>{const big=Math.random()<.2,a=(26+Math.random()*24)*Math.PI/180,top=Math.random()<.62
      M.push({x:top?w*(.25+Math.random()*.85):w+20,y:top?-20:h*Math.random()*.45,dx:-Math.cos(a),dy:Math.sin(a),
        len:(big?250:130)+Math.random()*120,sp:(big?1250:850)+Math.random()*450,dist:(big?950:540)+Math.random()*420,t:-late,w:big?2.1:1.3})}
    function draw(time,dt=0){
      x.clearRect(0,0,w,h)
      const ang=time*.0022+(sc.all||0)*.6
      cx+=(mx-cx)*.05;cy+=(my-cy)*.05
      for(let i=0;i<S.length;i++){const s=S[i],aa=s.a+ang*(.35+s.z*.65),X=px+Math.cos(aa)*s.d+cx*s.z*16,Y=py+Math.sin(aa)*s.d+cy*s.z*10
        if(X<-8||X>w+8||Y<-8||Y>h+8)continue
        const a=s.al*(still?1:1-s.am*(.5+.5*Math.sin(time*s.f+s.ph)))
        x.fillStyle='rgb('+s.t+')';x.globalAlpha=a;x.beginPath();x.arc(X,Y,s.s,0,TAU);x.fill()
        if(s.fl){x.globalAlpha=a*.14;x.beginPath();x.arc(X,Y,s.s*4.4,0,TAU);x.fill()
          x.globalAlpha=a*.5;x.fillRect(X-s.s*5.5,Y-.4,s.s*11,.8);x.fillRect(X-.4,Y-s.s*5.5,.8,s.s*11)}}
      x.globalAlpha=1
      if(still)return
      nextM-=dt;if(nextM<=0&&M.length<4){spawn();if(Math.random()<.22)spawn(140+Math.random()*260);nextM=1.7+Math.random()*3.9}
      x.lineCap='round'
      for(let i=M.length-1;i>=0;i--){const m=M[i];m.t+=dt*m.sp;if(m.t>=m.dist){M.splice(i,1);continue}if(m.t<0)continue
        const p=m.t/m.dist,al=Math.min(1,p*9)*(1-Math.max(0,(p-.55)/.45)),hx=m.x+m.dx*m.t,hy=m.y+m.dy*m.t,L=Math.min(m.len,m.t),tx=hx-m.dx*L,ty=hy-m.dy*L
        const g=x.createLinearGradient(hx,hy,tx,ty);g.addColorStop(0,`rgba(255,255,255,${al})`);g.addColorStop(.3,`rgba(196,216,255,${al*.5})`);g.addColorStop(1,'rgba(120,150,255,0)')
        x.strokeStyle=g;x.lineWidth=m.w;x.beginPath();x.moveTo(hx,hy);x.lineTo(tx,ty);x.stroke()
        x.fillStyle=`rgba(255,255,255,${al})`;x.beginPath();x.arc(hx,hy,m.w*.9,0,TAU);x.fill()
        x.fillStyle=`rgba(190,210,255,${al*.18})`;x.beginPath();x.arc(hx,hy,m.w*4.5,0,TAU);x.fill()}}
    const frame=t=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;now=t/1000;draw(now,dt)}
    const move=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}
    const rs=()=>{clearTimeout(rt);rt=setTimeout(build,150)}
    build();addEventListener('resize',rs)
    if(!still){raf=requestAnimationFrame(frame);addEventListener('pointermove',move,{passive:true})}
    return ()=>{cancelAnimationFrame(raf);clearTimeout(rt);removeEventListener('resize',rs);removeEventListener('pointermove',move)}
  },[])
  return <><div className="sky" aria-hidden="true"/><canvas ref={r} className="stars" aria-hidden="true"/></>
}
