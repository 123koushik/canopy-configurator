import type {Config,PriceQuote} from './types';
import {MODELS} from './catalog';
import {serialize} from './store';
const post=async<T,>(url:string,body:unknown):Promise<T>=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error??`Request failed (${r.status})`);return r.json()};
/** Pricing comes from the API only. Swap /api/pricing for a real pricing/CRM service without touching the UI. */
export const fetchQuote=(cfg:Config)=>post<PriceQuote>('/api/pricing',{configuration:serialize(cfg)});
export async function addToCart(cfg:Config,quote:PriceQuote,pdfRef?:string){
 const variantId=(MODELS.find(m=>m.id===cfg.modelId)??MODELS[0]).variantId;
 const payload={variantId,quantity:1,price:quote.total,configuration:serialize(cfg),properties:{_configuration:JSON.stringify(serialize(cfg)),_pdf:pdfRef??'',_price:String(quote.total)}};
 const cart=await post<{id:string}>('/api/shopify/cart',payload);
 // Embedded in a Shopify page via iframe: hand the line item to the host, which calls /cart/add.js.
 if(window.parent!==window)window.parent.postMessage({type:'configurator:add-to-cart',payload},'*');
 return cart;
}
