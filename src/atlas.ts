import type {Config,Layer,Panel} from './types';
/** One shared canvas = the fabric's UV atlas. It is the texture of the 3D mesh AND the pixel source of the 2D editor. */
export const ATLAS=2048;
export const atlas=document.createElement('canvas');atlas.width=atlas.height=ATLAS;
const imgs=new Map<string,HTMLImageElement>();
function img(src:string,cb:()=>void){let i=imgs.get(src);if(!i){i=new Image();i.onload=cb;i.src=src;imgs.set(src,i)}return i.complete&&i.naturalWidth?i:null}
export const panelRect=(p:Panel)=>({x:p.uv[0]*ATLAS,y:p.uv[1]*ATLAS,w:(p.uv[2]-p.uv[0])*ATLAS,h:(p.uv[3]-p.uv[1])*ATLAS});
type R=ReturnType<typeof panelRect>;
function drawLayer(c:CanvasRenderingContext2D,l:Layer,r:R,cb:()=>void){
 c.save();c.translate(r.x+l.x*r.w,r.y+l.y*r.h);c.rotate(l.rotation*Math.PI/180);
 if(l.type==='text'){c.font=`700 ${l.size*r.h}px "${l.font}"`;c.fillStyle=l.color;c.textAlign='center';c.textBaseline='middle';c.fillText(l.text,0,0)}
 else if(l.src){const i=img(l.src,cb);if(i){const h=l.scale*r.h,w=h*i.naturalWidth/i.naturalHeight;c.drawImage(i,-w/2,-h/2,w,h)}}
 c.restore();
}
export function redrawAtlas(cfg:Config,panels:Panel[],cb:()=>void){
 const c=atlas.getContext('2d')!;c.fillStyle=cfg.fabricColor;c.fillRect(0,0,ATLAS,ATLAS);
 for(const p of panels){
  const st=cfg.panels[p.id],r=panelRect(p);if(!st)continue;
  c.save();c.beginPath();p.hull.forEach(([u,v],i)=>i?c.lineTo(u*ATLAS,v*ATLAS):c.moveTo(u*ATLAS,v*ATLAS));c.closePath();c.clip();
  if(st.color){c.fillStyle=st.color;c.fillRect(r.x,r.y,r.w,r.h)}
  st.layers.forEach(l=>drawLayer(c,l,r,cb));c.restore();
 }
}
