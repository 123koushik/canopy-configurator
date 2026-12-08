// Product catalog metadata only. Prices live behind the pricing API.
export const MODELS=[
 {id:'5x5',label:'Compact 5 × 5',file:'Tent_5_5.glb',variantId:'gid://shopify/ProductVariant/1001'},
 {id:'6.5x6.5',label:'Standard 6.5 × 6.5',file:'Tent 6.5_6.5.glb',variantId:'gid://shopify/ProductVariant/1002'},
 {id:'8x8',label:'Large 8 × 8',file:'Tent_8_8.glb',variantId:'gid://shopify/ProductVariant/1003'}
] as const;
export const DEFAULT_MODEL='8x8';
export const modelUrl=(id:string)=>encodeURI('/models/glb/'+(MODELS.find(m=>m.id===id)??MODELS[2]).file);
export const FONTS=['Arial','Georgia','Impact','Courier New','Trebuchet MS'];
export const SWATCHES=['#f4f1e9','#ffffff','#17212b','#c8102e','#1f4eb4','#0b7a4b','#f2a900'];
