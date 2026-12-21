import Progress from './components/Progress'
import {useEffect} from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Stars from './components/Stars'
import Cursor from './components/Cursor'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import {About,Projects,Skills,Experience,Contact,Footer} from './components/Sections'
import {sc,ls} from './scroll'
gsap.registerPlugin(ScrollTrigger)
const cl=x=>Math.min(1,Math.max(0,x))
const lead=t=>{const u=cl((t-(O-.07))/.07);return 1-u*u*(3-2*u)} // 1 while the name is on screen, 0 once the prism is centred
const setIntro=p=>{const t=p*T;document.documentElement.style.setProperty('--cue',cl(1-(t-(O-.06))/.03).toFixed(3));sc.intro=cl(t-O);sc.lead=lead(t)}
// Name comes first (timeline 0..O), then the dispersion runs from O onward.
// Panel windows [in,out] on the dispersion timeline: white first, then one per colour (matches the ray emphasis in PrismScene).
// Timeline units: the name takes 0..O, the dispersion O..1, then a short tail (X) during which About slides up over the pinned hero.
const O=.09,A=3.6,X=1/A,T=1+X // A = viewport heights of scroll spent on the dispersion (about 3 screens in total, roughly 5-6 seconds of scrolling)
const WIN=[[0,.20],...[0,1,2,3,4,5].map(i=>[.26+i*.115,.375+i*.115])]
// After the intro the prism stays behind the page as a quiet background. Each section gets its own position (x,y as screen fractions,
// z = pull-back), intensity (o) and highlighted colour band (b, 0 red … 5 violet).
const HERO={x:0,y:0,z:0,o:1,b:-1}
// colour appears only where it means something: the Skills section highlights one band, every other section stays white
const BG=[{x:.40,y:.02,z:.2,o:.34,b:-1},{x:-.46,y:.06,z:1.4,o:.2,b:-1},{x:.44,y:-.04,z:.8,o:.26,b:3},{x:-.46,y:.02,z:1.4,o:.2,b:-1},{x:0,y:.1,z:0,o:.4,b:-1}]
const IDS=['about','projects','skills','experience','contact']
export default function App(){
  useEffect(()=>{
    const root=document.documentElement,intro={end:0},still=matchMedia('(prefers-reduced-motion: reduce)').matches
    let sec=-1
    const pickSec=()=>{const m=scrollY+innerHeight*.55;let j=-1;IDS.forEach((id,i)=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top+scrollY<=m)j=i});sec=j}
    const onScroll=()=>{const h=innerHeight;sc.hero=cl((scrollY-intro.end)/(h*.6));sc.all=scrollY/Math.max(1,root.scrollHeight-h)
      root.style.setProperty('--p',sc.all.toFixed(4));root.classList.toggle('past-hero',sc.hero>.45);sc.live=scrollY<=intro.end+(intro.end?2:h);root.classList.toggle('stage-off',!sc.live)
      const s0=intro.end?intro.end-h:0,f=cl((scrollY-s0)/(h*1.5)),e=f*f*(3-2*f);sc.e=e;pickSec()}
    addEventListener('scroll',onScroll,{passive:true})
    // eases the background prism toward the current section's position and intensity
    const cur={x:0,y:0,z:0,o:1},stageEl={n:null,o:-1};let last=0,raf2=0
    const loop=t=>{raf2=requestAnimationFrame(loop);const g=sec<0?HERO:BG[sec],r=still?1:1-Math.exp(-Math.min(.05,(t-last)/1000||0)*2.4);last=t
      for(const k of ['x','y','z','o'])cur[k]+=(g[k]-cur[k])*r
      const e=sc.e||0;sc.bx=cur.x*e;sc.by=cur.y*e;sc.bz=cur.z*e;sc.bb=g.b
      const o=1-(1-cur.o)*e;stageEl.n=stageEl.n||document.querySelector('.stage')
      if(stageEl.n&&Math.abs(o-stageEl.o)>.002){stageEl.n.style.opacity=o.toFixed(3);stageEl.o=o}}
    raf2=requestAnimationFrame(loop)
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      sc.intro=0;sc.lead=1
      // inertial smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync
      const lenis=new Lenis({lerp:.075,wheelMultiplier:.85});ls.lenis=lenis
      lenis.on('scroll',ScrollTrigger.update)
      const tick=t=>lenis.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0)
      // the glass pill drops in
      gsap.fromTo('.nav',{y:-90,opacity:0,scale:.9},{y:0,opacity:1,scale:1,duration:1.5,ease:'expo.out',delay:.5,clearProps:'transform,opacity'})
      gsap.fromTo('.nav li',{y:-10,opacity:0},{y:0,opacity:1,duration:.9,ease:'power3.out',stagger:.06,delay:.9,clearProps:'transform,opacity'})
      const tl=gsap.timeline({defaults:{ease:'none'}})
      gsap.utils.toArray('.panel').forEach((el,i)=>{const [a,b]=WIN[i].map(x=>x+O)
        tl.fromTo(el,{opacity:0},{opacity:1,duration:.03},a)
          .fromTo(el.querySelector('.mk>span'),{yPercent:110},{yPercent:0,duration:.045,ease:'power2.out'},a)
          .fromTo(el.querySelectorAll('.mono,p'),{y:14,opacity:0},{y:0,opacity:1,duration:.045},a+.012)
          .to(el,{opacity:0,y:-12,duration:.015},b-.012)})
      gsap.set('.hero-copy .ln>span',{opacity:1})
      gsap.fromTo('.hero-copy .ch',{yPercent:115,rotate:6,opacity:0,filter:'blur(14px)'},{yPercent:0,rotate:0,opacity:1,filter:'blur(0px)',duration:1.9,ease:'expo.out',stagger:{each:.07,from:'start'},delay:.7,clearProps:'filter,transform'})
      gsap.fromTo('.hero-foot',{opacity:0,y:18},{opacity:1,y:0,duration:1.6,ease:'power3.out',delay:2.1,clearProps:'transform'})
      tl.to('.hero-copy',{opacity:0,y:-18,duration:.04},O-.06)
        .to({},{duration:.001},T)
      ScrollTrigger.create({trigger:'.intro',start:'top top',end:'+='+Math.round(A*T*100)+'%',pin:true,scrub:.8,animation:tl,
        onUpdate:s=>setIntro(s.progress),onRefresh:s=>{setIntro(s.progress);intro.end=s.end;onScroll()}})
      // text arrives in small staggered groups: labels, then headings, then paragraphs; cards, entries and list items follow one after another
      gsap.set('[data-reveal]',{opacity:0,y:22})
      ScrollTrigger.batch('[data-reveal]',{start:'top 94%',once:true,interval:.12,onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:.85,ease:'power3.out',stagger:.09,overwrite:true,clearProps:'transform,opacity'})})
      gsap.utils.toArray('.pv').forEach(el=>gsap.fromTo(el,{yPercent:2},{yPercent:-2,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}}))
      gsap.utils.toArray('.big-h,.head h2,.sub-h').forEach(el=>gsap.fromTo(el.querySelectorAll('.wi'),{yPercent:110,rotate:4,opacity:1},{yPercent:0,rotate:0,duration:.9,delay:.14,ease:'expo.out',stagger:.05,clearProps:'transform',scrollTrigger:{trigger:el,start:'top 88%',once:true}}))
      // tiles arrive as a short staggered wave
      gsap.set('.interests li',{opacity:0,y:22})
      ScrollTrigger.batch('.interests li',{start:'top 96%',once:true,onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:.7,ease:'power3.out',stagger:.05,overwrite:true,clearProps:'transform,opacity'})})
      return ()=>{gsap.ticker.remove(tick);lenis.destroy();ls.lenis=null}
    })
    mm.add('(prefers-reduced-motion: reduce)',()=>{sc.intro=1;sc.lead=1;intro.end=0;onScroll()})
    const mag=e=>{const t=e.target.closest?.('[data-mag]');document.querySelectorAll('[data-mag].m').forEach(x=>{if(x!==t){x.style.transform='';x.classList.remove('m')}})
      if(!t)return;const r=t.getBoundingClientRect();t.classList.add('m');t.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`}
    // light follows the pointer across glass surfaces
    const GL='.prow,.tli,.cform,.interests li,.resume,.send'
    const lit=e=>{const t=e.target.closest?.(GL);if(!t)return;const r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left).toFixed(0)+'px');t.style.setProperty('--my',(e.clientY-r.top).toFixed(0)+'px')}
    if(matchMedia('(pointer: fine)').matches){addEventListener('pointermove',mag,{passive:true});addEventListener('pointermove',lit,{passive:true})}
    addEventListener('load',ScrollTrigger.refresh);onScroll()
    return ()=>{cancelAnimationFrame(raf2);removeEventListener('scroll',onScroll);removeEventListener('pointermove',mag);removeEventListener('pointermove',lit);removeEventListener('load',ScrollTrigger.refresh);mm.revert()}
  },[])
  return <><div className="depth" aria-hidden="true"/><Stars/><Cursor/><Navigation/><Progress/><Hero/><main><About/><Projects/><Skills/><Experience/><Contact/></main><Footer/></>
}
