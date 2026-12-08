export interface Layer{id:string;type:'text'|'image';text:string;src:string|null;name:string;color:string;font:string;size:number;scale:number;x:number;y:number;rotation:number}
export interface PanelState{color:string|null;layers:Layer[]}
/** Serializable source of truth: both the 2D editor and the 3D preview render from this. */
export interface Config{version:1;productId:string;modelId:string;fabricColor:string;frameColor:string;panels:Record<string,PanelState>}
/** A UV island of the fabric mesh = one independently customizable section. uv=[u0,v0,u1,v1]; hull = convex clip polygon in UV space. */
export interface Panel{id:string;label:string;kind:'roof'|'valance';side:'front'|'back'|'left'|'right';uv:[number,number,number,number];hull:[number,number][]}
export interface PriceQuote{currency:string;lines:{label:string;amount:number}[];total:number;source:string}
