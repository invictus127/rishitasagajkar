import {useEffect,useRef} from 'react'
const LIFE=420
// Fine pointers only: a small glowing white dot with a soft white trail that fades out behind it.
export default function Cursor(){
  const cv=useRef(),dot=useRef()
  useEffect(()=>{
    if(!matchMedia('(pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const c=cv.current,x=c.getContext('2d'),d=dot.current,pts=[],m={x:-100,y:-100},r={x:-100,y:-100};let raf=0
    const size=()=>{c.width=innerWidth;c.height=innerHeight};size()
    document.body.classList.add('has-cursor')
    const tick=()=>{const now=performance.now()
      r.x+=(m.x-r.x)*.35;r.y+=(m.y-r.y)*.35;d.style.transform=`translate(${r.x}px,${r.y}px)`
      pts.push({x:r.x,y:r.y,t:now});while(pts.length&&now-pts[0].t>LIFE)pts.shift()
      x.clearRect(0,0,c.width,c.height);x.lineCap='round';x.lineJoin='round'
      for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],age=1-(now-b.t)/LIFE
        x.strokeStyle=`rgba(255,255,255,${(age*age*.07).toFixed(3)})`;x.lineWidth=2+age*9;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()
        x.strokeStyle=`rgba(255,255,255,${(age*age*.75).toFixed(3)})`;x.lineWidth=.8+age*2.2;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}
      raf=pts.length>2||Math.hypot(m.x-r.x,m.y-r.y)>.5?requestAnimationFrame(tick):0}
    const move=e=>{m.x=e.clientX;m.y=e.clientY;d.classList.remove('out');d.classList.toggle('big',!!e.target.closest?.('a,button,input,textarea,.pv,.band'));if(!raf)raf=requestAnimationFrame(tick)}
    const dn=()=>d.classList.add('down'),up=()=>d.classList.remove('down'),out=e=>{if(!e.relatedTarget)d.classList.add('out')}
    addEventListener('pointermove',move,{passive:true});addEventListener('resize',size);addEventListener('pointerdown',dn);addEventListener('pointerup',up);document.addEventListener('pointerleave',out)
    return ()=>{cancelAnimationFrame(raf);removeEventListener('pointermove',move);removeEventListener('resize',size);removeEventListener('pointerdown',dn);removeEventListener('pointerup',up);document.removeEventListener('pointerleave',out);document.body.classList.remove('has-cursor')}
  },[])
  return <><canvas ref={cv} className="trail" aria-hidden="true"/><div ref={dot} className="cdot" aria-hidden="true"><i/></div></>
}
