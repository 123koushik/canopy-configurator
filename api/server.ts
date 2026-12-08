import express from 'express';
import {existsSync} from 'node:fs';
const app=express();app.use(express.json({limit:'2mb'}));
// Mock catalog / pricing rules. Replace computePrice() with a call to the real pricing/CRM API.
const VARIANTS:Record<string,{variantId:string;price:number}>={'5x5':{variantId:'gid://shopify/ProductVariant/1001',price:299},'6.5x6.5':{variantId:'gid://shopify/ProductVariant/1002',price:399},'8x8':{variantId:'gid://shopify/ProductVariant/1003',price:499}};
const RULES={printedPanel:20,logo:35,text:15,customFabric:30,customFrame:25};
type Layer={type:string};type Cfg={modelId:string;fabricColor:string;frameColor:string;panels:Record<string,{color:string|null;layers:Layer[]}>};
export function computePrice(c:Cfg){
 const v=VARIANTS[c.modelId];if(!v)throw new Error('Unknown model');
 const ps=Object.values(c.panels??{}),printed=ps.filter(p=>p.color||p.layers.length).length;
 const logos=ps.reduce((n,p)=>n+p.layers.filter(l=>l.type==='image').length,0),texts=ps.reduce((n,p)=>n+p.layers.filter(l=>l.type==='text').length,0);
 const lines=[{label:`Base price (${c.modelId})`,amount:v.price}];
 if(printed)lines.push({label:`Printed sections × ${printed}`,amount:printed*RULES.printedPanel});
 if(logos)lines.push({label:`Logo setup × ${logos}`,amount:logos*RULES.logo});
 if(texts)lines.push({label:`Text elements × ${texts}`,amount:texts*RULES.text});
 if(c.fabricColor.toLowerCase()!=='#f4f1e9')lines.push({label:'Custom fabric color',amount:RULES.customFabric});
 if(c.frameColor.toLowerCase()!=='#c9ced4')lines.push({label:'Custom frame finish',amount:RULES.customFrame});
 return{currency:'USD',lines,total:lines.reduce((s,l)=>s+l.amount,0),source:'mock-pricing-service',variantId:v.variantId};
}
app.post('/api/pricing',(req,res)=>{try{res.json(computePrice(req.body.configuration))}catch(e){res.status(400).json({error:(e as Error).message})}});
app.post('/api/shopify/cart',(req,res)=>{
 const {configuration,price,variantId}=req.body??{};if(!configuration||typeof price!=='number'||!variantId)return res.status(400).json({error:'variantId, configuration and price are required'});
 try{const q=computePrice(configuration);if(q.total!==price||q.variantId!==variantId)return res.status(409).json({error:'Price/variant mismatch — recalculate'}); // never trust client price
  res.status(201).json({id:`mock_${Date.now()}`,status:'mock-created',items:[{variantId,quantity:1,price:q.total,properties:req.body.properties}]})}catch(e){res.status(400).json({error:(e as Error).message})}});
if(existsSync('dist')){app.use(express.static('dist'));}
app.listen(Number(process.env.PORT)||4100,()=>console.log('Mock pricing / Shopify API up'));
