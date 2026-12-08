import * as THREE from 'three';
import type {Panel} from './types';
type P=[number,number];
function hull(pts:P[]):P[]{ // monotone chain
 const s=[...pts].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(s.length<3)return s;
 const cr=(o:P,a:P,b:P)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo:P[]=[],up:P[]=[];
 for(const p of s){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(const p of [...s].reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 return lo.slice(0,-1).concat(up.slice(0,-1));
}
/** Model-agnostic: splits the outer fabric (material "fabric_Mat") into UV islands and classifies them
 *  (roof slope vs valance, and side) from normals. Tiny hem strips are ignored. Works for any tent GLB. */
export function detectPanels(root:THREE.Object3D):Panel[]{
 const out:Panel[]=[];const seen=new Map<string,number>();
 root.traverse(o=>{
  const m=o as THREE.Mesh;if(!m.isMesh||(m.material as THREE.Material).name!=='fabric_Mat')return;
  const g=m.geometry,idx=g.index,pos=g.attributes.position,uv=g.attributes.uv,nor=g.attributes.normal;if(!idx||!uv)return;
  const par=new Int32Array(pos.count);for(let i=0;i<par.length;i++)par[i]=i;
  const find=(x:number):number=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
  const uni=(a:number,b:number)=>{const ra=find(a),rb=find(b);if(ra!==rb)par[ra]=rb};
  const used=new Set<number>();
  for(let i=0;i<idx.count;i+=3){const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);uni(a,b);uni(b,c);used.add(a);used.add(b);used.add(c)}
  const isl=new Map<number,number[]>();
  used.forEach(v=>{const r=find(v);const l=isl.get(r);l?l.push(v):isl.set(r,[v])});
  isl.forEach(vs=>{
   let y0=Infinity,y1=-Infinity,nx=0,nz=0,ny=0,u0=1,v0=1,u1=0,v1=0;const pts:P[]=[];
   for(const v of vs){const y=pos.getY(v);y0=Math.min(y0,y);y1=Math.max(y1,y);nx+=nor.getX(v);ny+=nor.getY(v);nz+=nor.getZ(v);
    const u=uv.getX(v),w=uv.getY(v);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,w);v1=Math.max(v1,w);pts.push([u,w])}
   if(y1-y0<0.05)return; // hem strip
   const kind=ny/vs.length>0.25?'roof':'valance';
   const side=Math.abs(nz)>Math.abs(nx)?(nz>0?'front':'back'):(nx>0?'right':'left');
   const base=`${kind}-${side}`;const n=seen.get(base)??0;seen.set(base,n+1);
   out.push({id:n?`${base}-${n+1}`:base,label:`${kind==='roof'?'Roof':'Valance'} ${side}${n?' '+(n+1):''}`,kind,side,uv:[u0,v0,u1,v1],hull:hull(pts)});
  });
 });
 return out.sort((a,b)=>a.kind===b.kind?a.id.localeCompare(b.id):a.kind==='valance'?-1:1);
}
