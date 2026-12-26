# GreenBasket — Client

Next.js 15 (App Router) storefront for the GreenBasket grocery marketplace.
Talks to the Express API in `../Server` via Better Auth (cookie sessions).

## Run

```bash
npm install
npm run dev          # http://localhost:3000
```

The API server must also be running (defaults to `http://localhost:5000`):

```bash
cd ../Server && npm run dev
```

## Environment (`.env`)

| Variable              | Default                 | Purpose                          |
| --------------------- | ----------------------- | -------------------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | REST API base URL             |
| `NEXT_PUBLIC_AUTH_URL`| `http://localhost:5000` | Better Auth base URL             |
| `NEXT_PUBLIC_SITE_URL`| `http://localhost:3000` | Public site URL                  |

## Scripts

| Script            | What it does              |
| ----------------- | ------------------------- |
| `npm run dev`     | Dev server                |
| `npm run build`   | Production build          |
| `npm start`       | Serve the production build|
| `npm run typecheck` | `tsc --noEmit`          |

## Routes

- `/` home, `/shop` (search/sort/pagination), `/products/[id]`
- `/cart`, `/checkout` (Cash on Delivery or Stripe redirect)
- `/login`, `/register`, `/forgot-password`, `/reset-password`
- `/dashboard/customer` (+ `orders`, `profile`), `/dashboard/manager`
  (+ `products`, `orders`), `/dashboard/admin` (+ `managers`, `transactions`)
