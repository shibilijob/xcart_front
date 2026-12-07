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

