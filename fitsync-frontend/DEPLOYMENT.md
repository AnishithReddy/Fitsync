# FitSync Frontend Production Deployment

## 1) Configure Production Environment
Update `src/environments/environment.ts` with real production values:
- `appUrl`: public URL of the frontend
- `api.gateway`: gateway URL
- Optional service URLs (if routed directly)

Recommended production API setup:
- Route all frontend traffic to API Gateway only
- Keep service URLs aligned to gateway for consistent auth and CORS behavior

## 2) Build Optimized Production Bundle
```bash
npm install
npm run build:prod
```

Build output:
- Browser bundle: `dist/fitsync-frontend/browser`
- Server bundle (SSR): `dist/fitsync-frontend/server`

## 3) Run SSR Build Locally (Production Mode)
```bash
npm run serve:ssr
```
Default runtime target is Node server output from Angular SSR.

## 4) Deploy Options

### Option A: SSR Deployment (Recommended for SEO)
1. Deploy `dist/fitsync-frontend` folder.
2. Run Node process:
```bash
node dist/fitsync-frontend/server/server.mjs
```
3. Put behind reverse proxy (Nginx/Apache/Cloud load balancer).
4. Enable gzip/brotli at proxy level.

### Option B: Static Hosting
If SSR is not required in your environment, host `dist/fitsync-frontend/browser` on CDN/static host and configure fallback to `index.html` for Angular routes.

## 5) Reverse Proxy Baseline
- Cache hashed static assets aggressively (`Cache-Control: public, max-age=31536000, immutable`)
- Do not cache `index.html` aggressively
- Forward `/api/*` to `gateway-service` if same domain strategy is used

## 6) SEO Baseline Included
- Dynamic title + description updates by route
- Open Graph tags baseline
- Canonical URL updates
- `robots.txt`, `sitemap.xml`, `site.webmanifest`
- `favicon.ico` from `public/`

## 7) Final Production Checklist
- [ ] Replace placeholder domain values in `environment.ts`
- [ ] Verify gateway CORS policy for deployed frontend origin
- [ ] Verify route guards after deployment
- [ ] Verify 404 fallback routing at proxy/static host
- [ ] Run Lighthouse and fix any domain-specific SEO/performance issues
