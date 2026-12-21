import {lazy,Suspense} from 'react'
import {TONE} from '../tones'
const PrismScene=lazy(()=>import('./PrismScene'))
const webgl=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch{return false}})()
const Fallback=()=><svg className="fallback" viewBox="0 0 800 500" role="img" aria-label="White light splitting into a spectrum through a glass prism">
  <polygon points="340,330 460,330 400,170" fill="none" stroke="#eaeae7" strokeOpacity=".6"/><line x1="0" y1="300" x2="385" y2="255" stroke="#fff" strokeWidth="2"/>
  {['#de7a73','#e59c5d','#e2cc73','#77c598','#7ca9e4','#928ddd','#b792d9'].map((c,i)=><line key={c} x1="420" y1="255" x2="800" y2={290+i*14} stroke={c} strokeWidth="2" opacity=".85"/>)}</svg>
// Colour-by-colour reveal of the profile, driven by scroll (see App.jsx timeline).
const P=[['White','Curiosity','Where it all begins. White light holds every colour at once.','#ffffff',''],
 ['Red','Electronics and Hardware','Circuit design, digital electronics, semiconductor technology and the physical side of things.','#de7a73','650 nm'],
 ['Orange','Communication and Connectivity','Electronics and Telecommunication: how signals travel and how systems talk to each other.','#e59c5d','600 nm'],
 ['Yellow','AI and Data Analytics','Machine learning, data analysis and Power BI.','#e2cc73','580 nm'],
 ['Green','Embedded Systems and IoT','Embedded systems and the connected devices built on them.','#77c598','530 nm'],
 ['Blue','Software and Development','Python, C and C++, and the basics of Java.','#7ca9e4','470 nm'],
 ['Violet','Creativity and Innovation','UI/UX design, Canva, creative writing and product thinking.','#b792d9','410 nm']]
export default function Hero(){
  return <>
  <div className="stage" aria-hidden="true">{webgl?<Suspense fallback={null}><PrismScene/></Suspense>:<Fallback/>}</div>
  <section id="home" className="hero intro" aria-label="Introduction">
    <div className="panels">{P.map(([n,t,d,c,nm])=><div className="panel" key={n} style={{'--c':c}}><span className="mono"><i/>{n}{nm&&` · ${nm}`}</span><h2><span className="mk"><span>{t}</span></span></h2><p>{d}</p></div>)}</div>
    <div className="wrap hero-copy">
      <div className="home-lab secl" style={{'--sc':TONE.home}} aria-hidden="true"><span className="mono sl-t"><i className="sl-dot"/>01 — Introduction</span></div>
      <h1 aria-label="Rishita Sagajkar">{["RISHITA","SAGAJKAR"].map(w=><span className="ln" aria-hidden="true" key={w}><span>{[...w].map((c,i)=><span className="ch" key={i}>{c}</span>)}</span></span>)}</h1>
      <div className="hero-foot"><p className="tag">Engineer by discipline.<br/>Creative by instinct.</p>
        <p className="sub"><span className="mono">Electronics &amp; Telecommunication Engineering</span><br/>Exploring the spectrum of ideas, technology and possibilities.</p></div>
    </div>
    <div className="cue mono" aria-hidden="true">Scroll to explore<i/></div>
  </section></>
}
