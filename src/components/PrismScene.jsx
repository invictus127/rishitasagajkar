import * as THREE from 'three'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef} from 'react'
import {BASE,beamAt,pose,verts,trace,reflect} from '../physics'
import {sc} from '../scroll'
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const mobile=innerWidth<760
const m={x:0,y:0,lead:1}
const VS=`attribute float a;attribute float side;varying float vA;varying float vS;void main(){vA=a;vS=side;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const FS=`uniform vec3 c;varying float vA;varying float vS;void main(){float s=1.-abs(vS);gl_FragColor=vec4(c,pow(s,1.5)*vA);\n#include <colorspace_fragment>\n}`
const mat=(c,vs,fs)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(c)}},vertexShader:vs,fragmentShader:fs})

function ribbon(n,color){
  const g=new THREE.BufferGeometry(),side=new Float32Array(n*2),idx=[]
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3))
  g.setAttribute('a',new THREE.BufferAttribute(new Float32Array(n*2),1))
  for(let i=0;i<n;i++){side[2*i]=-1;side[2*i+1]=1;if(i<n-1){const k=2*i;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
  g.setAttribute('side',new THREE.BufferAttribute(side,1));g.setIndex(idx)
  const m=new THREE.Mesh(g,mat(color,VS,FS));m.frustumCulled=false;m.renderOrder=10;return m
}
function setRibbon(m,pts,w,al){
  const P=m.geometry.attributes.position,A=m.geometry.attributes.a,n=pts.length
  for(let i=0;i<n;i++){const p0=pts[Math.max(i-1,0)],p1=pts[Math.min(i+1,n-1)]
    const dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w[i]/2,ny=dx/l*w[i]/2
    P.setXYZ(2*i,pts[i][0]-nx,pts[i][1]-ny,0);P.setXYZ(2*i+1,pts[i][0]+nx,pts[i][1]+ny,0);A.setX(2*i,al[i]);A.setX(2*i+1,al[i])}
  P.needsUpdate=A.needsUpdate=true
}
const FLARE=`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const FLARE_F=`uniform vec3 c;varying vec2 u;void main(){vec2 q=u-.5;float g=exp(-dot(q,q)*90.)*.8+exp(-abs(q.y)*70.)*exp(-abs(q.x)*5.)*.5;gl_FragColor=vec4(c,g);\n#include <colorspace_fragment>\n}`

// Scroll-driven dispersion. sc.intro (0..1) controls: beam approach, entry, inside-glass travel, and the dispersion strength k.
// k scales the wavelength-dependent part of the refractive index, so at k=0 every ray shares one path (white) and the
// colours separate physically as k grows.
const N=mobile?14:24,AS=Math.min(1,20/N)
const NMS=Array.from({length:N},(_,k)=>700-300*k/(N-1))
const wl=nm=>{let r=0,g=0,b=0
  if(nm<440){r=(440-nm)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=(510-nm)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=(645-nm)/65}else r=1
  const l=.3*r+.59*g+.11*b;r=(l+(r-l)*.78)*.95;g=(l+(g-l)*.78)*.95;b=(l+(b-l)*.78)*.95 // softer, muted spectral tones
  return new THREE.Color().setRGB(r,g,b,THREE.SRGBColorSpace)}
const SPECC=NMS.map(wl),WHITE=new THREE.Color('#ffffff')
const BANDS=[[620,701],[590,620],[565,590],[495,565],[430,495],[0,430]]
const ease=x=>x*x*(3-2*x),cl=x=>Math.min(1,Math.max(0,x))
const bandAt=p=>p<.26||p>.95?-1:Math.min(5,Math.floor((p-.26)/.115))
const plen=P=>{let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L}
const clip=(P,len)=>{const out=[P[0]];let acc=0
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(acc+l>=len){const t=l?(len-acc)/l:0;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);break}
    out.push(b);acc+=l}
  return out}
const LI=mobile?2.6:4.2
const st={p:0,load:reduce?1:0,w:new Float32Array(N).fill(1)}
function Rays(){
  const o=useMemo(()=>{const flare=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.8),mat('#ffffff',FLARE,FLARE_F));flare.renderOrder=11
    return {halo:ribbon(2,'#ffffff'),core:ribbon(2,'#ffffff'),refl:ribbon(2,'#ffffff'),col:NMS.map(nm=>ribbon(5,wl(nm))),flare}},[])
  useFrame(({clock},dt)=>{
    st.p=reduce?sc.intro:st.p+(sc.intro-st.p)*(1-Math.exp(-dt*4.5))
    const p=st.p,t=reduce?0:clock.elapsedTime
    if(!reduce)st.load=Math.min(1,Math.max(0,(t-.9)/2.6))
    const f1=ease(st.load),burst=reduce?0:Math.exp(-Math.max(0,t-3.4)*2.2)*(st.load>=1?1:0),f2=ease(cl((p-.08)/.08)),f3=ease(cl((p-.12)/.2))
    const kk=f3*(1+.6*cl((p-.3)/.4)),mx=cl(kk*1.6),b=beamAt(20+4*Math.sin(sc.all*Math.PI*4)*sc.hero)
    const V=verts(pose(t,m.x+sc.all*.5*sc.hero)),T=NMS.map(nm=>trace(V,b.o,b.d,nm,kk))
    if(!T[0].first)return
    const h=T[0].pts[0],S=[h[0]-b.d[0]*LI,h[1]-b.d[1]*LI],E=[S[0]+b.d[0]*LI*f1,S[1]+b.d[1]*LI*f1]
    setRibbon(o.halo,[S,E],[.22,.22],[.05,.16]);setRibbon(o.core,[S,E],[.045,.045],[.15,1])
    const arrived=f1>.985
    o.refl.visible=arrived;if(arrived){const r=reflect(b.d,T[0].first);setRibbon(o.refl,[h,[h[0]+r[0]*5,h[1]+r[1]*5]],[.03,.03],[.2,0])}
    o.flare.visible=arrived;o.flare.position.set(h[0],h[1],0);o.flare.scale.setScalar((.2+.8*ease(cl((p-.05)/.05)))*(1+1.6*burst))
    const band=p>.985?sc.bb:bandAt(p) // after the intro each section highlights its own colour
    T.forEach((tr,i)=>{const mesh=o.col[i];mesh.visible=f2>.001;if(!mesh.visible)return
      const L=plen(tr.pts),Li=Math.hypot(tr.pts[1][0]-tr.pts[0][0],tr.pts[1][1]-tr.pts[0][1])
      const want=band<0?1:(NMS[i]>=BANDS[band][0]&&NMS[i]<BANDS[band][1]?1.6:.45);st.w[i]+=(want-st.w[i])*.12
      mesh.material.uniforms.c.value.copy(WHITE).lerp(SPECC[i],mx)
      const pts=clip(tr.pts,Math.max(f2*Li+f3*(L-Li),1e-4));while(pts.length<5)pts.push(pts[pts.length-1])
      const ex=tr.pts[tr.exit],w=[],al=[]
      pts.forEach((q,j)=>{const d=Math.hypot(q[0]-ex[0],q[1]-ex[1]),out=j>tr.exit||(j===tr.exit&&f3>0)
        w.push(.03+(.3/N)*(out?d:0)*Math.max(kk,.3));al.push(AS*st.w[i]*(out?.85-.75*Math.min(d/16,1):.16))})
      setRibbon(mesh,pts,w,al)})
  })
  return <group>{[o.halo,o.core,o.refl,...o.col,o.flare].map((m,i)=><primitive key={i} object={m}/>)}</group>
}
// Glass: Fresnel rim, polished bevel highlights, soft internal reflection streaks and two environment glints.
const GVS=`varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=position;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`
const GFS=`varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec3 n=normalize(vN);bool back=!gl_FrontFacing;if(back)n=-n;vec3 v=normalize(vV);
float f=pow(1.-abs(dot(n,v)),2.2);
float side=1.-abs(n.z);float bev=smoothstep(.08,.45,side)*(1.-smoothstep(.8,.98,side));
vec3 L1=normalize(vec3(-.5,.7,.6)),L2=normalize(vec3(.7,.2,.5));
float s1=pow(max(dot(reflect(-L1,n),v),0.),40.),s2=pow(max(dot(reflect(-L2,n),v),0.),70.);
float streak=pow(.5+.5*sin(vP.x*3.2+vP.y*4.6+1.3),16.)*(.35+f)*(back?.5:1.);
float env=smoothstep(-1.2,1.2,vP.y)*(1.-side);
vec3 sp=.5+.5*cos(6.2832*(f*.9+n.x*.25+vec3(0.,.33,.67)));
vec3 col=mix(vec3(.74,.85,1.),sp,.35*f)+s1*.55+s2*.35+vec3(.82,.9,1.)*(bev*.8+streak*.35)+vec3(.5,.62,.8)*env*.12;
float a=.025+f*.32+s1*.4+s2*.3+bev*.5+streak*.16+env*.05;
gl_FragColor=vec4(col,a);\n#include <colorspace_fragment>\n}`
const GLOWF=`uniform vec3 c;varying vec2 u;void main(){vec2 q=(u-.5)*2.*vec2(1.,2.6);gl_FragColor=vec4(c,exp(-dot(q,q)*4.)*.2);\n#include <colorspace_fragment>\n}`
// Soft pool of light under the floating prism
function Floor(){const o=useMemo(()=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(6.5,2.4),mat('#cfd8e6',FLARE,GLOWF));g.position.set(0,-1.95,-.2);g.renderOrder=6;return g},[]);return <primitive object={o}/>}
function Prism(){
  const g=useRef()
  const geo=useMemo(()=>{const sh=new THREE.Shape();BASE.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath()
    const e=new THREE.ExtrudeGeometry(sh,{depth:1.3,bevelEnabled:true,bevelSize:.035,bevelOffset:-.035,bevelThickness:.035,bevelSegments:3});e.translate(0,0,-.65);return e},[])
  const edges=useMemo(()=>new THREE.EdgesGeometry(geo,35),[geo])
  const gm=useMemo(()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:GVS,fragmentShader:GFS}),[])
  useFrame(({clock})=>{const p=pose(reduce?0:clock.elapsedTime,m.x+sc.all*.5*sc.hero);g.current.rotation.z=p.roll;g.current.position.y=p.fy;const lo=reduce?1:Math.min(1,Math.max(0,(clock.elapsedTime-.2)/2.2)),e=lo*lo*(3-2*lo);g.current.scale.setScalar(.82+.18*e)})
  return <group ref={g}><mesh geometry={geo} renderOrder={7}><meshBasicMaterial color="#0b141f" transparent opacity={.06} depthWrite={false}/></mesh><mesh geometry={geo} material={gm} renderOrder={8}/>
    <lineSegments geometry={edges} renderOrder={9}><lineBasicMaterial color="#ffffff" transparent opacity={.7}/></lineSegments></group>
}
function Particles(){
  const r=useRef(),N=mobile?40:100
  const pos=useMemo(()=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++){a[3*i]=(Math.random()-.5)*14;a[3*i+1]=(Math.random()-.5)*7;a[3*i+2]=(Math.random()-.5)*6-1};return a},[N])
  useFrame((_,dt)=>{if(!reduce)r.current.rotation.y+=dt*.01})
  return <points ref={r}><bufferGeometry><bufferAttribute attach="attributes-position" count={N} array={pos} itemSize={3}/></bufferGeometry>
    <pointsMaterial size={.02} color="#9aa7b4" transparent opacity={.3} depthWrite={false}/></points>
}
// While the name is on screen the prism sits to the right of it (sc.lead=1) and glides to centre as the dispersion begins.
function Rig(){useFrame(({camera,clock,pointer},dt)=>{const t=reduce?0:clock.elapsedTime,asp=camera.aspect
  m.x+=(pointer.x-m.x)*.05;m.y+=(pointer.y-m.y)*.05
  m.lead=reduce?sc.lead:m.lead+(sc.lead-m.lead)*(1-Math.exp(-dt*7))
  // Frame the prism for any aspect ratio: pull back on narrow screens; beside the name on wide ones, below it on tall ones.
  const z=Math.min(15,Math.max(6.6,4.4/(.63*asp))),side=Math.min(1.5,Math.max(0,2.08*asp-1.7)),down=asp<1.3?.22*.63*z:0
  const bx=(asp<1.1?.8*(1-m.lead):0)-side*m.lead,by=down*m.lead
  // background mode: slide the whole prism to where this section wants it (screen fractions) and pull it back a little
  const cz=z+sc.hero*2.2+sc.bz,hh=cz*Math.tan(.3054),ox=-sc.bx*hh*asp,oy=-sc.by*hh
  camera.position.set(bx+ox+Math.sin(t*.12)*.5+m.x,.2+m.y*.4+by+oy,cz);camera.lookAt(bx+ox,by+oy,0)})}
// While the intro is on screen render every frame; afterwards keep the prism alive behind the page at ~30 fps and low resolution.
function Gate(){const {setFrameloop,invalidate,setDpr}=useThree()
  useEffect(()=>{let mode='';const hi=Math.min(devicePixelRatio||1,mobile?1.25:1.5)
    const id=setInterval(()=>{const want=sc.live?'always':'demand'
      if(want!==mode){mode=want;setFrameloop(want);setDpr(want==='always'?hi:1)}
      if(want==='demand'&&!document.hidden)invalidate()},34)
    return ()=>clearInterval(id)},[setFrameloop,invalidate,setDpr])
  return null}
export default function PrismScene(){
  return <Canvas dpr={[1,mobile?1.25:1.5]} eventSource={document.getElementById('root')} eventPrefix="client" camera={{position:[0,.2,8],fov:35}} gl={{antialias:true,alpha:true}}>
    <Particles/><Floor/><Prism/><Rays/><Rig/><Gate/>
  </Canvas>
}
