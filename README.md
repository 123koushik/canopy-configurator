# Canopy Studio — Interactive Product Configurator
React + TypeScript + React-Three-Fiber. Node 20+.

```bash
npm install && npm run dev     # web :5173, mock API :4100 (proxied under /api)
npm run build && npm start     # production: API also serves ./dist
```

## Architecture
| Module | Role |
|---|---|
| `src/types.ts` | `Config` = serializable source of truth (model, colors, per-panel layers). Product-agnostic. |
| `src/panels.ts` | Detects UV islands of the `fabric_Mat` mesh at load time → roof slopes + valances, classified by normals (no per-model hard-coding; works for all 3 GLBs). |
| `src/atlas.ts` | Draws config → one UV-atlas canvas. That canvas is **the 3D texture and the 2D editor's pixel source**, so sync is by construction. |
| `src/Scene.tsx` / `Editor2D.tsx` | 3D preview (R3F) and 2D editor (crop of the atlas; drag/inspector edit the same store). |
| `src/store.ts` | Zustand store; every edit → new config → atlas redraw → texture update. |
| `src/services.ts` | `fetchQuote` / `addToCart` — the only API touchpoints. |
| `api/server.ts` | Mock pricing (variant + per-section + logo + text + finishes) and mock Shopify cart; cart re-prices server-side (never trusts client price). |
| `src/pdf.ts` | Production summary PDF: spec, 3D snapshot, price lines, per-panel print previews. |

Reuse for another product: provide a GLB whose customizable surface is a material name, a catalog entry, and pricing rules.

## Shopify
Variants map to Shopify variant IDs (`catalog.ts`). Cart payload carries `_configuration` (JSON), `_pdf` and `_price` as hidden line-item properties (underscore = hidden at checkout). Embedded: the app `postMessage`s `configurator:add-to-cart` to the host, which calls `/cart/add.js` (see `public/embed-demo.html`). Production: replace the mock routes with Storefront Cart API / a Shopify Function (validate price), upload the PDF + logos to storage and store URLs in order metafields.

## Iframe
`<iframe src="https://HOST/?embed=1" style="width:100%;height:820px;border:0">`

## Known limitations / next steps
Roof slopes are clipped to their UV hull and positioned in the island's bounding box (text orientation on roof panels may need the rotation slider). GLBs are ~10 MB each — compress with gltf-transform (meshopt + texture resize). Pricing/cart are mocked. Uploaded images stay in-browser (base64) until a storage service is added.
