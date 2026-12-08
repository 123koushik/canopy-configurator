import {create} from 'zustand';
import type {Config,Layer,Panel} from './types';
import {redrawAtlas} from './atlas';
import {DEFAULT_MODEL} from './catalog';
const initial=():Config=>({version:1,productId:'canopy-tent',modelId:DEFAULT_MODEL,fabricColor:'#f4f1e9',frameColor:'#c9ced4',panels:{}});
const uid=()=>Math.random().toString(36).slice(2,9);
interface Store{cfg:Config;panels:Panel[];panelId:string|null;layerId:string|null;rev:number;
 setPanels:(p:Panel[])=>void;patch:(p:Partial<Config>)=>void;selectPanel:(id:string)=>void;selectLayer:(id:string|null)=>void;
 setPanelColor:(c:string|null)=>void;addLayer:(t:'text'|'image',src?:string,name?:string)=>void;
 updateLayer:(id:string,p:Partial<Layer>)=>void;removeLayer:(id:string)=>void;touch:()=>void;reset:()=>void}
export const useConfig=create<Store>()((set,get)=>{
 const touch=()=>{const s=get();redrawAtlas(s.cfg,s.panels,touch);set({rev:s.rev+1})};
 const commit=(cfg:Config)=>{set({cfg});touch()};
 const edit=(fn:(l:Layer[])=>Layer[])=>{const s=get();if(!s.panelId)return;const p=s.cfg.panels[s.panelId]??{color:null,layers:[]};
  commit({...s.cfg,panels:{...s.cfg.panels,[s.panelId]:{...p,layers:fn(p.layers)}}})};
 return{cfg:initial(),panels:[],panelId:null,layerId:null,rev:0,touch,
  setPanels:panels=>{const s=get();set({panels,panelId:panels.some(p=>p.id===s.panelId)?s.panelId:panels[0]?.id??null,layerId:null});touch()},
  patch:p=>commit({...get().cfg,...p}),
  selectPanel:id=>set({panelId:id,layerId:null}),selectLayer:id=>set({layerId:id}),
  setPanelColor:color=>{const s=get();if(!s.panelId)return;const p=s.cfg.panels[s.panelId]??{color:null,layers:[]};commit({...s.cfg,panels:{...s.cfg.panels,[s.panelId]:{...p,color}}})},
  addLayer:(type,src,name)=>{const s=get();const roof=s.panels.find(p=>p.id===s.panelId)?.kind==='roof';const id=uid();
   edit(l=>[...l,{id,type,text:'YOUR BRAND',src:src??null,name:name??'',color:'#17212b',font:'Arial',size:roof?0.18:0.5,scale:roof?0.35:0.6,x:0.5,y:0.5,rotation:0}]);set({layerId:id})},
  updateLayer:(id,p)=>edit(l=>l.map(x=>x.id===id?{...x,...p}:x)),
  removeLayer:id=>{edit(l=>l.filter(x=>x.id!==id));set({layerId:null})},
  reset:()=>{commit(initial());set({layerId:null})}};
});
/** Config without heavy binary data: safe to send to pricing / cart (images referenced by name, uploaded separately). */
export const serialize=(c:Config)=>({...c,panels:Object.fromEntries(Object.entries(c.panels).map(([k,v])=>[k,{...v,layers:v.layers.map(l=>({...l,src:l.src?'[uploaded-image]':null}))}]))});
