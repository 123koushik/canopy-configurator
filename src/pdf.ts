import {jsPDF} from 'jspdf';
import type {Config,Panel,PriceQuote} from './types';
import {atlas,panelRect} from './atlas';
import {MODELS} from './catalog';
export function buildPdf(o:{cfg:Config;quote:PriceQuote|null;panels:Panel[];snapshot:string|null;ref:string}){
 const {cfg,quote,panels}=o,d=new jsPDF({unit:'mm',format:'a4'});let y=18;
 const line=(t:string,s=10,b=false)=>{d.setFont('helvetica',b?'bold':'normal');d.setFontSize(s);d.text(t,14,y);y+=s*0.5+1.5};
 line('Production Summary',18,true);line(`Order ref: ${o.ref}   |   ${new Date().toISOString().slice(0,10)}`,9);y+=3;
 line(`Model: ${MODELS.find(m=>m.id===cfg.modelId)?.label}`,11,true);line(`Fabric color: ${cfg.fabricColor}    Frame color: ${cfg.frameColor}`);y+=2;
 if(o.snapshot){d.addImage(o.snapshot,'JPEG',14,y,120,75);y+=80}
 line('Customization',12,true);
 panels.forEach(p=>{const s=cfg.panels[p.id];if(!s||(!s.color&&!s.layers.length))return;
  line(`${p.label}${s.color?` — fill ${s.color}`:''}`,10,true);
  s.layers.forEach(l=>line(`   ${l.type==='text'?`Text "${l.text}" ${l.font} ${l.color}`:`Image ${l.name}`}  pos(${l.x.toFixed(2)}, ${l.y.toFixed(2)}) rot ${l.rotation}°`,9))});
 y+=3;line('Pricing',12,true);quote?.lines.forEach(l=>line(`   ${l.label}: $${l.amount.toFixed(2)}`));if(quote)line(`Total: $${quote.total.toFixed(2)} ${quote.currency}`,11,true);
 d.addPage();y=18;line('Panel previews (print-ready layout)',14,true);y+=2;
 panels.forEach((p,i)=>{const r=panelRect(p),c=document.createElement('canvas');c.width=r.w/2;c.height=r.h/2;
  c.getContext('2d')!.drawImage(atlas,r.x,r.y,r.w,r.h,0,0,c.width,c.height);
  const w=88,h=Math.min(w*r.h/r.w,60),col=i%2,row=Math.floor(i/2)%4;if(i&&i%8===0){d.addPage();y=18}
  const px=14+col*92,py=y+row*66;d.setFontSize(8);d.text(p.label,px,py);d.addImage(c.toDataURL('image/jpeg',0.85),'JPEG',px,py+2,w,h)});
 d.setProperties({title:`Production summary ${o.ref}`,subject:o.ref,keywords:'shopify,order-attachment'});
 return d;
}
