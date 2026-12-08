import {useEffect,useRef} from 'react';
import {atlas,panelRect} from './atlas';
import {useConfig} from './store';
/** 2D editor: shows the selected panel cropped from the SAME atlas canvas the 3D mesh uses; drag to position layers. */
export default function Editor2D(){
 const {panels,panelId,layerId,cfg,rev,selectLayer,updateLayer}=useConfig();
 const ref=useRef<HTMLCanvasElement>(null),drag=useRef(false);
 const panel=panels.find(p=>p.id===panelId);
 useEffect(()=>{const cv=ref.current;if(!cv||!panel)return;const r=panelRect(panel),w=640;cv.width=w;cv.height=Math.max(60,Math.round(w*r.h/r.w));
  const c=cv.getContext('2d')!;c.drawImage(atlas,r.x,r.y,r.w,r.h,0,0,cv.width,cv.height);
  const l=cfg.panels[panel.id]?.layers.find(x=>x.id===layerId);
  if(l){c.strokeStyle='#2563eb';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.arc(l.x*cv.width,l.y*cv.height,14,0,7);c.stroke()}
 },[rev,panel,layerId,cfg]);
 const pt=(e:React.PointerEvent)=>{const b=ref.current!.getBoundingClientRect();return {x:Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)),y:Math.min(1,Math.max(0,(e.clientY-b.top)/b.height))}};
 const down=(e:React.PointerEvent)=>{if(!panel)return;const p=pt(e),ls=cfg.panels[panel.id]?.layers??[];
  const hit=[...ls].reverse().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  if(hit&&Math.hypot(hit.x-p.x,(hit.y-p.y)*0.5)<0.2){selectLayer(hit.id);drag.current=true;(e.target as Element).setPointerCapture(e.pointerId)}};
 const move=(e:React.PointerEvent)=>{if(drag.current&&layerId)updateLayer(layerId,pt(e))};
 return <canvas ref={ref} className="editor2d" onPointerDown={down} onPointerMove={move} onPointerUp={()=>{drag.current=false}}/>;
}
