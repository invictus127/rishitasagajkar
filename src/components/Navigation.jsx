import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ls} from '../scroll'
const links=[['Home','home'],['About','about'],['Projects','projects'],['Skills','skills'],['Experience','experience'],['Contact','contact']]
export default function Navigation(){
  const [a,setA]=useState('home'),[sc,setSc]=useState(false),ul=useRef(),ind=useRef()
  useEffect(()=>{
    // Active item comes from scroll position, not IntersectionObserver: the hero stays pinned while About slides over it,
    // so Home never re-fires an "enter" event on the way back up. The last section whose top has passed mid-screen wins; none = Home.
    const pick=()=>{const m=innerHeight*.5,end=scrollY+innerHeight>=document.documentElement.scrollHeight-4;let cur='home'
      links.forEach(([,id])=>{if(id==='home')return;const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=m)cur=id})
      if(end)cur=links[links.length-1][1];setA(cur)}
    const on=()=>{setSc(scrollY>24);pick()};on();addEventListener('scroll',on,{passive:true});addEventListener('resize',pick)
    // the pin spacer is added after first paint and changes section positions without any scroll event, so re-check whenever the page height changes
    const ro=new ResizeObserver(pick);ro.observe(document.body);addEventListener('load',pick)
    return ()=>{ro.disconnect();removeEventListener('scroll',on);removeEventListener('resize',pick);removeEventListener('load',pick)}
  },[])
  // a glass highlight slides to whichever section is in view
  const place=()=>{const el=ul.current?.querySelector('[aria-current]'),i=ind.current;if(!el||!i)return
    i.style.width=el.offsetWidth+'px';i.style.transform=`translateX(${el.offsetLeft}px)`;i.style.opacity=1}
  useLayoutEffect(place,[a])
  useEffect(()=>{addEventListener('resize',place);document.fonts?.ready.then(place);return ()=>removeEventListener('resize',place)},[])
  const go=(e,id)=>{const l=ls.lenis;if(!l)return;e.preventDefault();l.scrollTo(id==='home'?0:document.getElementById(id),{duration:1.7,offset:id==='home'?0:-32})}
  return <header className={'nav'+(sc?' scrolled':'')}><a className="mark" data-mag="" href="#home" onClick={e=>go(e,'home')}><b>Frequency of Light</b><span aria-hidden="true"> — </span><span>Rishita Sagajkar</span></a>
    <nav aria-label="Primary"><ul ref={ul}><i className="nav-ind" ref={ind} aria-hidden="true"/>{links.map(([l,id])=><li key={id}><a href={'#'+id} aria-current={a===id?'true':undefined} onClick={e=>go(e,id)}>{l}</a></li>)}</ul></nav></header>
}
