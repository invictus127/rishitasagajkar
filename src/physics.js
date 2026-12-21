// 2D ray trace of white light through an equilateral glass prism.
// Dispersion: Cauchy n(λ)=A+B/λ² (λ in µm). B is ~3.5× real BK7 so the spread reads clearly on screen.
export const SPECTRUM=[
  {name:'Red',nm:650,c:'#de7a73'},{name:'Orange',nm:600,c:'#e59c5d'},{name:'Yellow',nm:580,c:'#e2cc73'},
  {name:'Green',nm:530,c:'#77c598'},{name:'Blue',nm:470,c:'#7ca9e4'},{name:'Indigo',nm:445,c:'#928ddd'},{name:'Violet',nm:410,c:'#b792d9'}]
export const nOf=nm=>{const l=nm/1000;return 1.49+0.016/(l*l)}
export const S=2.6,H=S*Math.sqrt(3)/2
export const BASE=[[-S/2,-H/2],[S/2,-H/2],[0,H/2]] // counter-clockwise
const A=20*Math.PI/180
const hx=-S/2+0.4*S/2,hy=-H/2+0.4*H
export const BEAM={d:[Math.cos(A),Math.sin(A)],o:[-12,hy-Math.tan(A)*(hx+12)]}
export const pose=(t,k=0)=>({roll:Math.sin(t*.35)*.035+k*.05,fy:Math.sin(t*.5)*.07})
export const verts=({roll,fy})=>{const c=Math.cos(roll),s=Math.sin(roll);return BASE.map(([x,y])=>[x*c-y*s,x*s+y*c+fy])}
const hit=(o,d,V)=>{let best=null
  for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3],e=[b[0]-a[0],b[1]-a[1]],w=[a[0]-o[0],a[1]-o[1]]
    const den=d[0]*e[1]-d[1]*e[0];if(Math.abs(den)<1e-9)continue
    const t=(w[0]*e[1]-w[1]*e[0])/den,u=(w[0]*d[1]-w[1]*d[0])/den
    if(t>1e-4&&u>=0&&u<=1&&(!best||t<best.t)){const l=Math.hypot(...e);best={t,p:[o[0]+t*d[0],o[1]+t*d[1]],n:[e[1]/l,-e[0]/l]}}}
  return best}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
export const reflect=(d,N)=>{const k=2*dot(d,N);return [d[0]-k*N[0],d[1]-k*N[1]]}
// Snell's law in vector form; returns null on total internal reflection
const refract=(d,N,n1,n2)=>{if(dot(d,N)>0)N=[-N[0],-N[1]]
  const eta=n1/n2,c=-dot(d,N),k=1-eta*eta*(1-c*c);if(k<0)return null
  const f=eta*c-Math.sqrt(k);return [eta*d[0]+f*N[0],eta*d[1]+f*N[1]]}
export function trace(V,o,d,nm,k=1){
  const n=nOf(550)+(nOf(nm)-nOf(550))*k,pts=[];let p=o,dir=d,inside=false,exit=-1,first=null
  for(let i=0;i<4;i++){const h=hit(p,dir,V);if(!h)break
    pts.push(h.p);if(!first)first=h.n
    const r=refract(dir,h.n,inside?n:1,inside?1:n)
    if(!r){dir=reflect(dir,h.n)}else{dir=r;inside=!inside;if(!inside){exit=pts.length-1;p=h.p;break}}
    p=h.p}
  const l=pts[pts.length-1]||o;pts.push([l[0]+dir[0]*16,l[1]+dir[1]*16])
  return {pts,exit:exit<0?pts.length-2:exit,first}
}

export const beamAt=deg=>{const a=deg*Math.PI/180;return {d:[Math.cos(a),Math.sin(a)],o:[-12,hy-Math.tan(a)*(hx+12)]}}
