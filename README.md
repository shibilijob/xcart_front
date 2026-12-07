# Xcart — E-Commerce Frontend

React + Vite storefront and admin portal for **Xcart**, featuring lazy-loaded routes, HTTP-only cookie authentication with automatic access/refresh token renewal, protected cart and checkout, order tracking, and an admin management dashboard.

## Tech Stack

- **React 19** & **Vite 8**
- **React Router DOM 7** (`React.lazy` + `Suspense` route-level code splitting)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Axios** (configured with `withCredentials: true` and `401` token refresh interceptor)
- **Lucide React** (icons)

## Features

- **Storefront (`Home`)**: Hero banner, live navbar search, dynamic category filtering (`Electronics`, `Clothing`, `Home & Kitchen`, `Books`), price sorting, and lazy-loaded product images.
- **Product Details (`Product`)**: Multi-image gallery with `LazyImage` skeletons, stock status, quantity selector, `Add to Cart`, and related products.
- **Authentication (`Login`, `Register`)**: HTTP-only cookie-based access (`15m`) and refresh (`7d`) JWT flow via `/api/auth/*`, with automatic silent refresh in `axiosInstance.js` and post-login redirect back to requested routes.
- **Protected Cart & Checkout (`Cart`)**: Guarded by `ProtectedRoute` (requires sign-in), database-synced cart operations, shipping address & payment method (`COD`, `UPI`, `Card`) checkout (`POST /api/orders`).
- **My Account & Orders (`Account`)**: User profile overview, order statistics, full order history (`GET /api/orders/my`), and cancellation for `Pending`/`Processing` orders.
- **Admin Portal (`Admin`)**: Dedicated admin login (`POST /api/admin/login`); when signed in as an admin, renders only the Admin Dashboard for managing products (add, edit, delete), orders (status updates), and users (block/unblock).

## Routes

| Path | Component | Access | Description |
| --- | --- | --- | --- |
| `/` | `Home` | Public | Product catalog with search, category filter, and sort |
| `/product/:id` | `Product` | Public | Product details and related items |
| `/login` | `Login` | Public | Customer sign in |
| `/register` | `Register` | Public | Customer registration |
| `/cart` | `Cart` | Protected | Shopping cart and order checkout |
| `/account` | `Account` | Signed-in UI | Profile summary and order history |
| `/orders` | `Account` | Signed-in UI | Account & orders view |
| `/admin` | `Admin` | Admin | Admin login and dashboard (isolates routes when signed in as admin) |

## Project Structure

```text
front/
├── public/
├── src/
│   ├── api/
│   │   └── axiosInstance.js       # Axios client + 401 refresh interceptor
│   ├── components/
│   │   ├── commen/
│   │   │   ├── Footer.jsx
│   │   │   ├── Loader.jsx         # Suspense fallback spinner
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx # Redirects unauthenticated users to /login
│   │   └── product/
│   │       ├── LazyImage.jsx      # Native lazy loading + skeleton + fallback
│   │       └── ProductCard.jsx
│   ├── context/
│   │   ├── appContext.js          # AppContext and useApp() hook
│   │   └── AppProvider.jsx        # Global user, search, and cart state
│   ├── pages/
│   │   ├── Account.jsx
│   │   ├── Admin.jsx
│   │   ├── Cart.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Product.jsx
│   │   └── Register.jsx
│   ├── App.jsx                    # Route definitions & admin-only route isolation
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Configuration

By default, API requests target `http://localhost:5000/api` (see `src/api/axiosInstance.js`). To override it, create a `.env` file in `front/`:

```env
VITE_API_URL=http://localhost:5000/api
```

> Make sure the backend server is running on port `5000` with `CORS` `credentials: true` and `CLIENT_URL=http://localhost:5173`.

## Getting Started

```bash
cd front
npm install
npm run dev
```

The development server runs at `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production build locally |
