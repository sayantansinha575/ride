# Deploying Tatito Ride Frontend Prototype to InfinityFree

Your ready-to-upload static production folder is generated in **`build/`** (mirrored identically in **`dist/`**).

## Folder Contents (`build/`)
- `index.html` — Entry page
- `.htaccess` — Apache SPA rewrite rules (prevents 404 errors when refreshing `/admin`, `/captain`, `/bookings`, `/mobile/customer`, etc.)
- `assets/` — Compiled JS & CSS bundles
- `src/assets/images/` — Hero and vehicle images

## Step-by-Step InfinityFree Deployment
1. Open your **InfinityFree Client Area** -> **Control Panel / File Manager** (or connect via FTP using FileZilla).
2. Navigate into your domain's **`htdocs/`** directory (remove any default `index2.html` placeholder if present).
3. Upload **all contents inside `build/`** directly into `htdocs/`:
   - `htdocs/index.html`
   - `htdocs/.htaccess` *(Important: enable "Show Hidden Files" in your OS/FTP client so `.htaccess` is included)*
   - `htdocs/assets/...`
   - `htdocs/src/assets/images/...`
4. Visit your InfinityFree URL to verify the Customer Website, Captain Portal (`/captain`), Admin Console (`/admin`), and Mobile Previews (`/mobile/customer`, `/mobile/captain`).

## Client Testing Credentials
All data is frontend-only and persisted per browser in `localStorage`. Clients can also click **Reset Demo Data** anytime from the **Portals** menu or footer.

| Role | Email | Password | Portal Path |
| --- | --- | --- | --- |
| Customer | `customer@tatito.demo` | `demo123` | `/` & `/dashboard` |
| Captain | `captain@tatito.demo` | `demo123` | `/captain` |
| Admin | `admin@tatito.demo` | `demo123` | `/admin` |
