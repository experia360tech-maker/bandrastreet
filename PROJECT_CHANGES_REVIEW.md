# Bandra Street Frontend Changes — Review Notes

This note records the frontend changes made during the category navigation, homepage, loading-state, and cache work. It is for review and is not a deployment or backend change.

**Prepared:** 31 December 2026

## Current state

- The frontend changes listed below are on `main` through commit `9dfba97` (`Add category loading skeletons`).
- The last checked Vercel production deployment was Ready at `https://fauiexcart.com`.
- This review note is a new local file. It has not been committed or pushed.
- No backend source files were changed.

## 1. Public API response cache

File: `src/api/client.ts`

- Added a frontend in-memory cache for successful public JSON `GET` responses.
- Entries expire after 30 seconds, and the cache keeps at most 100 entries.
- The response is copied on cache write and read so a UI consumer cannot mutate the stored response.
- Requests that include an auth token and blob requests bypass the cache.
- Any non-GET API request clears the cache.
- The cache is held in JavaScript memory, so a page reload clears it. It is not a backend, browser disk, or service-worker cache.

## 2. Department data and Sale filtering

File: `src/storefront/catalog.ts`

- Added the shared department list and endpoint slugs: Women (`women`), Men (`men`), Kids (`kids`), Footwear (`footwear`), and Accessories (`fashion-accessories`).
- Added a helper that loads a department's products from `/products?category=...`.
- Added Sale product selection using those five feeds. A product qualifies when `compare_at_price > price`; duplicates are removed by product ID and the most discounted items are sorted first.
- Sale currently reads the first 50 products from each department. Since there is no Sale API, discounted items beyond those first pages can be missed.

## 3. Header and category navigation

Files: `src/storefront/nav.tsx`, `src/storefront/Storefront.tsx`, `src/storefront/store.css`

- Replaced the old desktop “Shop All / All Categories” header structure with: New Arrivals, Women, Men, Kids, Footwear, Accessories, Sale.
- Top-level department links use the requested slugs. Parent categories and their nested children come from `/categories`.
- Desktop department dropdowns show available nested subcategories recursively.
- The mobile hamburger menu shows the parent departments only. It also retains links to New Arrivals, Sale, All Categories, and Company.
- Added a `/sale` frontend route and a dedicated Sale page.

## 4. Homepage

File: `src/storefront/pages/Home.tsx`

- Added image cards for the five requested departments. The image comes from the category response when available, with a product image fallback.
- Loads eight products per department for the homepage and shows one department at a time through tabs.
- Added a compact “Sale picks” callout when the department feeds contain discounted products.
- Shows four latest-arrival products and four products for the selected department, with links to their full listings.
- Shortened the campaign hero and reduced section spacing to keep the homepage scroll shorter.
- The existing recommendation and recently viewed sections remain available for signed-in customers when those endpoints return items.

## 5. Product and category loading skeletons

Files: `src/storefront/cards.tsx`, `src/storefront/pages/Home.tsx`, `src/storefront/pages/Shop.tsx`, `src/storefront/pages/Sale.tsx`, `src/storefront/Storefront.tsx`, `src/storefront/store.css`

- Added animated product-card placeholders for homepage arrivals, department tabs, shop results, and Sale.
- Added category-card placeholders. The homepage uses a horizontal strip; the Categories page uses its card-grid shape.
- Skeletons expose loading status text to assistive technology and stop animating when reduced motion is preferred.

## 6. Local API configuration finding

- The existing local `.env` points to an old ngrok backend URL. When checked, it returned HTTP 404 for categories.
- The configured Bandra Street backend returned HTTP 200 for `/categories` and `/latest-arrivals`; each of the five department product feeds also returned products.
- `.env` was not edited. The local Vite server used this environment override during review:

  ```bash
  VITE_API_URL=https://availability-powerless-koala.abasthan.app npm run dev -- --host 127.0.0.1
  ```

- If the old `.env` value is used on the next dev-server start, local API requests may again go to the stale ngrok URL.

## Verification and review limits

- `npm run build` succeeded after the navigation, homepage, product skeleton, and category skeleton updates.
- `git diff --check` succeeded for those updates.
- No automated test suite was run.
- The frontend bundle build still reports Vite's existing warning that the minified JavaScript chunk is larger than 500 kB.
- No new browser screenshots or responsive-device screenshots were captured as part of this work.

## Relevant commits on `main`

| Commit | Change |
| --- | --- |
| `6e88897` | Add short-lived frontend API cache |
| `40b2f30` | Refresh storefront department navigation, homepage sections, and Sale page |
| `4ac28ef` | Show parent departments in mobile menu |
| `c8c7421` | Add product loading skeletons |
| `9dfba97` | Add category loading skeletons |
