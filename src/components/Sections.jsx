import {useState,useRef,useEffect} from 'react'
import {projects,skills,timeline,achievements,links} from '../content'
import {ls} from '../scroll'
import {TONE} from '../tones'
const R=p=>({'data-reveal':'',...p})
const SPEC=['#de7a73','#e59c5d','#e2cc73','#77c598','#7ca9e4','#928ddd','#b792d9']
const mix=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=f(a),y=f(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*k)).join(',')+')'}
// Words sit in a mask so they can rise into place one by one (see App.jsx).
const Split=({t,c})=>{const w=t.split(' ');return w.map((x,i,a)=><span key={i}><span className="w"><span className="wi" style={c?{color:mix(c[0],c[1],a.length>1?i/(a.length-1):0)}:undefined}>{x}</span></span>{i<a.length-1?' ':''}</span>)}
// Section label: dot + label + a line segment in the section's colour, then the plain section name on the right.
const Lab=({k,t,r})=><div {...R({className:'rule-head secl',style:{'--sc':TONE[k]}})}><span className="mono sl-t"><i className="sl-dot" aria-hidden="true"/>{t}</span><i className="sl-line" aria-hidden="true"/>{r&&<span className="mono sl-r">{r}</span>}</div>
const ext=u=>u.startsWith('mailto:')?{}:{target:'_blank',rel:'noopener noreferrer'}
const Links=({p})=>(p.github||p.demo)?<div className="plinks">{p.github&&<a href={p.github} {...ext(p.github)}>GitHub ↗</a>}{p.demo&&<a href={p.demo} {...ext(p.demo)}>Live demo ↗</a>}</div>:null
const domains=['Electronics and telecommunication','Embedded systems and hardware','EV technology and IoT','AI and data analytics','Software development','Business operations and leadership']

export function About(){return <section id="about" className="sec" style={{'--sc':TONE.about}}><div className="wrap">
  <Lab k="about" t="02 — The source" r="About"/>
  <h2 className="big-h"><Split t="A different way of seeing things."/></h2>
  <div className="ab">
    <p className="ab-l" {...R({})}>I study Electronics and Telecommunication Engineering, a field built on signals we cannot see, systems that communicate silently, and logic shaped into physical reality.</p>
    <p className="ab-p" {...R({})}>What draws me deeper is the space between discipline and imagination: where signal processing meets intelligent systems, and engineering becomes a way to explore what might be possible.</p></div>
  <ul className="interests">{domains.map((t,i)=><li key={t} style={{'--c':SPEC[i]}}><span className="lnk">{t}</span></li>)}</ul></div></section>}

export function Projects(){return <section id="projects" className="sec" style={{'--sc':TONE.projects}}><div className="wrap">
  <Lab k="projects" t="03 — Refraction" r="Projects"/>
  <h2 className="big-h"><Split t="Ideas into Applications."/></h2>
  <p className="sec-sub" {...R({})}>A collection of experiments, concepts and projects shaped by curiosity and engineering.</p>
  <ol className="plist">{projects.map((p,i)=><li className="prow" key={p.name} style={{'--c':SPEC[i%7]}} {...R({})}>
    <span className="mono num">{String(i+1).padStart(2,'0')}</span>
    <div className="pmain"><h3>{p.name}</h3></div>
    <div className="pdesc"><p>{p.desc}</p>{p.tech?.length>0&&<ul className="tags">{p.tech.map(t=><li key={t}><span className="lnk">{t}</span></li>)}</ul>}</div>
    <Links p={p}/></li>)}</ol>
  {links.github&&<a className="more" href={links.github} {...ext(links.github)} {...R({})}>More work on GitHub <b aria-hidden="true">↗</b></a>}
</div></section>}

// One waveform per category, each periodic in W so the drift animation loops seamlessly (see .wave in styles.css).
const W=240,Y=20
const sine=(f,ph=0,a=12,st=1)=>{const p=[];for(let x=0;x<=2*W;x+=st)p.push(`${x},${(Y+Math.sin(x/W*Math.PI*2*f+ph)*a).toFixed(1)}`);return p.join(' ')}
const steps=(bits,slot)=>{const p=[];let py=null;for(let x=0;x<2*W;x+=slot){const y=bits[Math.round(x/slot)%bits.length]?8:32;if(py!==null&&y!==py)p.push(`${x},${py}`);p.push(`${x},${y}`,`${x+slot},${y}`);py=y}return p.join(' ')}
const ask=()=>{const bits=[1,0,1,1,0,0,1,0],slot=W/8,p=[];for(let x=0;x<=2*W;x+=.5){const u=x/slot,i=Math.floor(u),t=Math.min(1,(u-i)/.3),e=t*t*(3-2*t),a=bits[(i+7)%8],b=bits[i%8],v=a+(b-a)*e;p.push(`${x},${(Y+Math.sin(x/W*Math.PI*2*14)*13*(.22+.78*v)).toFixed(1)}`)}return p.join(' ')}
const JIT=[3,-4,2,-2,5,-3,1,-5,4,-1,2,-3,-2,4,-3,1,-4,3,-1,5,-2,2,-5,3]
const SPEED={ask:24,clock:20,bits:22,data:26,smooth:26,blend:28}
function Wave({c,k}){let g
  if(k==='data')g=<><polyline points={sine(1,0,9,4)} fill="none" stroke={c} strokeWidth="1" opacity=".3" vectorEffect="non-scaling-stroke"/>{JIT.concat(JIT).map((j,i)=>{const x=i*10+5;return <path key={i} d={`M${x} ${(Y+Math.sin(x/W*Math.PI*2)*9+j).toFixed(1)}h0`} stroke={c} strokeWidth="4.5" strokeLinecap="round" opacity=".9" vectorEffect="non-scaling-stroke"/>})}</>
  else{const pts={ask:ask(),clock:steps([1,0],W/12),bits:steps([1,1,0,1,0,0,1,1,1,0,1,0],W/12),smooth:sine(2),blend:sine(2)}[k]||sine(2)
    g=<><polyline points={pts} fill="none" stroke={c} strokeWidth="6" strokeLinejoin="round" opacity=".16" vectorEffect="non-scaling-stroke"/><polyline points={pts} fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>{k==='blend'&&<polyline points={sine(3,1.2,9)} fill="none" stroke={c} strokeWidth="1.1" opacity=".5" vectorEffect="non-scaling-stroke"/>}</>}
  return <div className="wavebox" aria-hidden="true"><svg className="wave" viewBox={`0 0 ${2*W} 40`} preserveAspectRatio="none" style={{animationDuration:(SPEED[k]||26)+'s'}}><path d={`M0 ${Y}H${2*W}`} stroke="#fff" opacity=".1" vectorEffect="non-scaling-stroke"/>{g}</svg></div>}
export function Skills(){const [o,setO]=useState(0),t=useRef(0),refs=useRef([])
  const pick=i=>{clearTimeout(t.current);setO(i)},hover=i=>{clearTimeout(t.current);t.current=setTimeout(()=>setO(i),90)}
  useEffect(()=>()=>clearTimeout(t.current),[])
  const key=(e,i)=>{const n=skills.length,d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(e.key==='Home'||e.key==='End'){e.preventDefault();const j=e.key==='Home'?0:n-1;pick(j);refs.current[j]?.focus();return}
    if(!d)return;e.preventDefault();const j=(i+d+n)%n;pick(j);refs.current[j]?.focus()}
  const s=skills[o]
  return <section id="skills" className="sec" style={{'--sc':TONE.skills}}><div className="wrap">
  <div className="head"><Lab k="skills" t="04 — The spectrum" r="Skills"/><h2><Split t="Across Different Frequencies."/></h2><p className="sec-sub" {...R({})}>Different disciplines, connected by the way I approach problems.</p></div>
  <div className="skl" {...R({})} onMouseLeave={()=>clearTimeout(t.current)}>
    <div className="skl-tabs" role="tablist" aria-orientation="vertical">{skills.map((k,i)=><button key={k.title} ref={el=>refs.current[i]=el} role="tab" id={'sk'+i} aria-selected={o===i} aria-controls="skp" tabIndex={o===i?0:-1} className={'skt'+(o===i?' on':'')} style={{'--c':k.c}} onMouseEnter={()=>hover(i)} onClick={()=>pick(i)} onKeyDown={e=>key(e,i)}><b>{k.title}</b><span className="mono">Spectrum {String(i+1).padStart(2,'0')}</span></button>)}</div>
    <div className="skl-panel" id="skp" role="tabpanel" aria-labelledby={'sk'+o} key={o} style={{'--c':s.c}}><span className="mono">Spectrum {String(o+1).padStart(2,'0')}</span><h3>{s.title}</h3><ul className="chips">{s.items.map(x=><li key={x}><span className="lnk">{x}</span></li>)}</ul><Wave c={s.c} k={s.wave}/></div>
  </div></div></section>}

// Work reads as a timeline; leadership and education sit side by side beneath it.
const work=timeline.filter(r=>r.kind==='Work'),lead=timeline.filter(r=>r.kind==='Leadership'||r.kind==='Coordination'),edu=timeline.filter(r=>r.kind==='Education')
const Xi=({r})=><li className="xi" {...R({})}><div className="xi-w"><p className="org">{r.org}</p>{r.period&&<span className="mono">{r.period}</span>}</div><div><h3>{r.title}</h3>{r.note&&<p className="xn">{r.note}</p>}</div></li>
export function Experience(){return <section id="experience" className="sec" style={{'--sc':TONE.exp}}><div className="wrap">
  <div className="head"><Lab k="exp" t="05 — Application" r="Experience"/><h2><Split t="Things Along the Way."/></h2><p className="sec-sub" {...R({})}>Experiences that have shaped how I work, communicate and approach challenges.</p></div>
  <ol className="xt">{work.map(r=><Xi key={r.title} r={r}/>)}</ol>
  <div className="duo">
    <div><span className="mono" {...R({})}>Leadership and involvement</span><h3 className="sub-h"><Split t="Beyond the Technical."/></h3><ol className="xl">{lead.map(r=><Xi key={r.title} r={r}/>)}</ol></div>
    <div><span className="mono" {...R({})}>Education</span><h3 className="sub-h"><Split t="The Foundation."/></h3><ol className="xl">{edu.map(r=><Xi key={r.title} r={r}/>)}</ol></div></div>
  <div className="acv" id="achievements"><Lab k="ach" t="06 — Dispersion" r="Achievements and certifications"/><h3 className="sub-h"><Split t="Milestones Along the Spectrum."/></h3>
    <div className="acg">{achievements.map(g=><div key={g.h}><h4 className="mono" {...R({})}>{g.h}</h4><ul>{g.items.map(a=><li key={a.t} {...R({})}><span className="an">{a.t}</span>{a.o&&<span className="ao">{a.o}</span>}</li>)}</ul></div>)}</div></div>
</div></section>}

const mail=links.email.replace(/^mailto:/,'')
function Form(){const [s,setS]=useState('idle')
  const send=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));if(d.website)return
    if(!links.form){if(mail){location.href=`mailto:${mail}?subject=${encodeURIComponent('Portfolio message from '+d.name)}&body=${encodeURIComponent(d.message+'\n\n'+d.name+' ('+d.email+')')}`;return}setS('off');return}
    setS('sending')
    try{const r=await fetch(links.form,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:d.name,email:d.email,message:d.message,...(links.formKey?{access_key:links.formKey,subject:'Portfolio message from '+d.name,from_name:'Portfolio contact form',replyto:d.email}:{})})})
      const j=await r.json().catch(()=>({}));if(!r.ok||j.success===false)throw new Error();setS('sent');f.reset()}catch{setS('error')}}
  return <form className="cform" onSubmit={send} noValidate={false} {...R({})}>
    <h3 className="cf-h">Send a message</h3>
    <label><span className="mono">Name</span><input name="name" type="text" required autoComplete="name" maxLength={80}/></label>
    <label><span className="mono">Email</span><input name="email" type="email" required autoComplete="email" maxLength={120}/></label>
    <label className="grow"><span className="mono">Message</span><textarea name="message" rows={5} required maxLength={2000}/></label>
    <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
    <button className="send" type="submit" disabled={s==='sending'}>{s==='sending'?'Sending…':'Send message'}<b aria-hidden="true">→</b></button>
    <p className={'fstat '+s} role="status" aria-live="polite">{s==='sent'?'Thank you. Your message has been sent.':s==='error'?'Something went wrong. Please try again in a moment.':s==='off'?'Messaging is not connected yet. Please try again later.':''}</p>
  </form>}

export function Contact(){
  const nice=u=>{try{const x=new URL(u);return x.host.replace(/^www\./,'')+x.pathname.replace(/\/$/,'')}catch{return ''}}
  const L=[['Email',mail&&'mailto:'+mail,mail],['LinkedIn',links.linkedin,nice(links.linkedin)],['GitHub',links.github,nice(links.github)]].filter(x=>x[1])
  return <section id="contact" className="sec contact" style={{'--sc':TONE.contact}}><div className="wrap">
  <Lab k="contact" t="07 — Reconnection" r="Contact"/>
  <div className="cgrid">
    <div className="cintro"><h2 className="big-h"><Split t="Ready to build something amazing?"/></h2>
      <p className="cc-lead" {...R({})}>Let's connect.</p>
      <p className="cc-body" {...R({})}>I'm always interested in exploring new technologies, working on challenging problems and collaborating on ideas that bring different perspectives together. Whether it's a technical project, an opportunity or simply an interesting conversation, I'd love to hear from you.</p></div>
    {(L.length>0||links.resume)&&<ul className="cl cl-links">
      {L.map(([n,h,t])=><li key={n} {...R({})}><a href={h} {...ext(h)}><span className="cl-t"><span className="cl-n">{n}</span><small>{t}</small></span><b aria-hidden="true">↗</b></a></li>)}
      {links.resume&&<li {...R({})}><a href={links.resume} download="Rishita_Sagajkar_Resume.pdf"><span className="cl-t"><span className="cl-n">Resume</span><small>Download PDF</small></span><b aria-hidden="true">↓</b></a></li>}</ul>}
    <div className="cright"><Form/></div>
  </div></div></section>}
export const Footer=()=><footer className="foot"><div className="wrap"><span className="mono">© 2026 Rishita Sagajkar. All rights reserved.</span><span className="mono tg2">One source. Multiple possibilities.</span><a className="mono top" href="#home" onClick={e=>{if(ls.lenis){e.preventDefault();ls.lenis.scrollTo(0,{duration:1.7})}}}>Back to top ↑</a></div></footer>
