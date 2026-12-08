import {useEffect,useState} from 'react';
import Scene,{snapshot} from './Scene';
import Editor2D from './Editor2D';
import {useConfig} from './store';
import {FONTS,MODELS,SWATCHES} from './catalog';
import {addToCart,fetchQuote} from './services';
import {buildPdf} from './pdf';
import type {PriceQuote} from './types';
const embedded=new URLSearchParams(location.search).has('embed');
export default function App(){
 const s=useConfig(),{cfg,panels,panelId,layerId}=s;
 const [quote,setQuote]=useState<PriceQuote|null>(null),[err,setErr]=useState(''),[msg,setMsg]=useState('');
 useEffect(()=>{let live=true;const t=setTimeout(()=>{fetchQuote(cfg).then(q=>{if(live){setQuote(q);setErr('')}}).catch(e=>live&&(setQuote(null),setErr(e.message)))},250);return()=>{live=false;clearTimeout(t)}},[cfg]);
 const layers=panelId?cfg.panels[panelId]?.layers??[]:[],layer=layers.find(l=>l.id===layerId);
 const upload=(f?:File)=>{if(!f)return;if(f.size>4e6)return setMsg('Image too large (max 4 MB)');const r=new FileReader();r.onload=()=>s.addLayer('image',String(r.result),f.name);r.readAsDataURL(f)};
 const ref=()=>'CFG-'+Date.now().toString(36).toUpperCase();
 const pdf=()=>buildPdf({cfg,quote,panels,snapshot:snapshot.take(),ref:ref()}).save('production-summary.pdf');
 const cart=async()=>{if(!quote)return;try{const c=await addToCart(cfg,quote);setMsg(`Added to cart (${c.id})`)}catch(e){setMsg((e as Error).message)}};
 const json=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(cfg,null,2)],{type:'application/json'}));a.download='configuration.json';a.click()};
 return <div className={'app'+(embedded?' embed':'')}>
  <div className="viewer"><Scene/>{!embedded&&<h1>Canopy Studio</h1>}</div>
  <aside>
   <section><h2>Product</h2><div className="row">{MODELS.map(m=><button key={m.id} className={cfg.modelId===m.id?'on':''} onClick={()=>s.patch({modelId:m.id})}>{m.label}</button>)}</div>
    <label>Fabric <input type="color" value={cfg.fabricColor} onChange={e=>s.patch({fabricColor:e.target.value})}/></label>
    <label>Frame <input type="color" value={cfg.frameColor} onChange={e=>s.patch({frameColor:e.target.value})}/></label></section>
   <section><h2>Section</h2><div className="row">{panels.map(p=><button key={p.id} className={p.id===panelId?'on':''} onClick={()=>s.selectPanel(p.id)}>{p.label}{(cfg.panels[p.id]?.layers.length??0)>0&&' •'}</button>)}</div>
    <div className="row sw">{SWATCHES.map(c=><i key={c} style={{background:c}} onClick={()=>s.setPanelColor(c)}/>)}<button onClick={()=>s.setPanelColor(null)}>Clear fill</button></div>
    <Editor2D/><p className="hint">Drag a layer in the 2D view — the 3D preview updates live.</p>
    <div className="row"><button onClick={()=>s.addLayer('text')}>+ Text</button><label className="btn">+ Logo / image<input hidden type="file" accept="image/*" onChange={e=>{upload(e.target.files?.[0]);e.target.value=''}}/></label></div>
    <div className="row">{layers.map(l=><button key={l.id} className={l.id===layerId?'on':''} onClick={()=>s.selectLayer(l.id)}>{l.type==='text'?l.text.slice(0,12):l.name.slice(0,12)}</button>)}</div>
    {layer&&<div className="props">
     {layer.type==='text'&&<><input value={layer.text} onChange={e=>s.updateLayer(layer.id,{text:e.target.value})}/>
      <div className="row"><input type="color" value={layer.color} onChange={e=>s.updateLayer(layer.id,{color:e.target.value})}/>
      <select value={layer.font} onChange={e=>s.updateLayer(layer.id,{font:e.target.value})}>{FONTS.map(f=><option key={f}>{f}</option>)}</select></div></>}
     <label>{layer.type==='text'?'Size':'Scale'}<input type="range" min="0.05" max="1" step="0.01" value={layer.type==='text'?layer.size:layer.scale} onChange={e=>s.updateLayer(layer.id,layer.type==='text'?{size:+e.target.value}:{scale:+e.target.value})}/></label>
     <label>X<input type="range" min="0" max="1" step="0.01" value={layer.x} onChange={e=>s.updateLayer(layer.id,{x:+e.target.value})}/></label>
     <label>Y<input type="range" min="0" max="1" step="0.01" value={layer.y} onChange={e=>s.updateLayer(layer.id,{y:+e.target.value})}/></label>
     <label>Rotate<input type="range" min="-180" max="180" value={layer.rotation} onChange={e=>s.updateLayer(layer.id,{rotation:+e.target.value})}/></label>
     <button onClick={()=>s.removeLayer(layer.id)}>Delete layer</button></div>}</section>
   <section className="price"><h2>Price</h2>
    {quote?<>{quote.lines.map(l=><div key={l.label} className="line"><span>{l.label}</span><span>${l.amount.toFixed(2)}</span></div>)}<div className="line total"><span>Total</span><span>${quote.total.toFixed(2)}</span></div></>:<p>{err||'Calculating…'}</p>}
    <button className="primary" disabled={!quote} onClick={cart}>Add to cart</button>
    <div className="row"><button onClick={pdf}>Production PDF</button><button onClick={json}>Export JSON</button><button onClick={s.reset}>Reset</button></div>{msg&&<p className="hint">{msg}</p>}</section>
  </aside></div>;
}
