import {useEffect,useState,useRef} from 'react'
import {ls} from '../scroll'
const S=[['home','Introduction'],['about','About'],['projects','Projects'],['skills','Skills'],['experience','Experience'],['achievements','Achievements'],['contact','Contact']]
// Spectrum rail: fills section by section and jumps on click.
export default function Progress(){
  const [on,setOn]=useState(0),ref=useRef(null)
  useEffect(()=>{let raf=0
    const run=()=>{raf=0;const y=scrollY,end=document.documentElement.scrollHeight-innerHeight
      const tops=S.map(([id],i)=>{const e=document.getElementById(id);return !i||!e?0:Math.min(end,e.getBoundingClientRect().top+y-innerHeight*.35)})
      let i=0;while(i<S.length-1&&y>=tops[i+1]-1)i++
      const f=i<S.length-1?Math.min(1,Math.max(0,(y-tops[i])/(tops[i+1]-tops[i]||1))):0
      ref.current?.style.setProperty('--f',((i+f)/(S.length-1)).toFixed(4));document.documentElement.style.setProperty('--depth',(y/(end||1)).toFixed(4));setOn(i)}
    const q=()=>{raf=raf||requestAnimationFrame(run)}
    addEventListener('scroll',q,{passive:true});addEventListener('resize',q);const ro=new ResizeObserver(q);ro.observe(document.body);q()
    return()=>{cancelAnimationFrame(raf);ro.disconnect();removeEventListener('scroll',q);removeEventListener('resize',q)}},[])
  const go=id=>{const t=id==='home'?0:document.getElementById(id);if(ls.lenis)ls.lenis.scrollTo(t,{duration:1.4});else t?t.scrollIntoView():scrollTo(0,0)}
  return <nav className="rail" ref={ref} aria-label="Page progress"><i aria-hidden="true"/>{S.map(([id,n],i)=><button key={id} className={i===on?'on':i<on?'done':''} aria-current={i===on?'step':undefined} aria-label={n} onClick={()=>go(id)}><span>{String(i+1).padStart(2,'0')} — {n}</span><b/></button>)}</nav>}
