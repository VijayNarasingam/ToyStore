# ToyBox

ToyBox is a playful, responsive toy store web app. It is built from scratch for the **ToyStore** repo with Next.js, React, TypeScript, and Tailwind CSS. All toys and artwork are original.

## What is inside

- **Home page:** hero banner, trust badges, six category cards, featured toys, bundle and delivery offers, ranked bestsellers, and testimonials.
- **Catalog:** 15 toys across Educational, Outdoor, Puzzles, Plush, RC & ride-ons, and Board games. Each toy has a name, INR price, age range, rating, description, stock count, and a custom SVG illustration.
- **Search, filter, and sort:** search by name, description, category, or age range; filter by category or saved toys; sort by price or rating.
- **Product details:** a responsive dialog with full details, stock status, quantity stepper, wishlist button, and add-to-bag button.
- **Bag and checkout:** add, remove, and change quantities. See the subtotal, bundle saving, delivery, and total. Checkout validates name, phone number, and address, then shows an order confirmation.
- **Offers that work:**
  - Orders of ₹999 or more ship free. Smaller orders pay a flat ₹79.
  - Orders of ₹1,500 or more get 10% off the toys automatically.
  - Each toy is limited to 10 per order, or its stock count if lower.
- **Wishlist:** save toys with the heart button and open them from the Saved filter in the catalog.
- **Accessible and mobile friendly:** keyboard-friendly controls, focus styles, labels on icon buttons, native dialogs, live status messages, and reduced-motion support.
- **Accounts:** sign up, log in and log out. Passwords are hashed with bcrypt and sessions live in Neon Postgres behind an `httpOnly`, `secure`, `sameSite=lax` cookie.
- **Per-user data:** the bag, wishlist and orders are saved in Neon for the logged-in user. Guests can browse and keep a temporary bag; it merges into the account on login.
- **Demo checkout:** orders are saved to the logged-in user's account, but no real payment is taken and nothing ships.

## Tech stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4 plus custom CSS for the visual style
- Lucide icons
- Self-hosted Bricolage Grotesque, DM Sans, and Space Mono fonts
- Vitest for unit tests

## Run it

You need Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Other commands

```bash
npm run lint    # ESLint
npm test        # Vitest unit tests for the cart logic
npm run build   # Production build
npm start       # Serve the production build
```

## Accounts and data

- Signup, login, logout and account pages: `/signup`, `/login`, `/logout`, `/account`.
- Auth API: `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Data API (all require the session cookie, never a client-sent user id):
  - `GET` / `PUT` / `DELETE /api/cart`
  - `GET` / `PUT /api/wishlist`
  - `GET` / `POST /api/orders`
- The database tables are created on first use (`src/lib/db.ts`): `users`, `sessions`, `cart_items`, `wishlist_items`, `orders`, `order_items`, `rate_limits`.
- Set `DATABASE_URL` in `.env.local` (gitignored).

## Rate limits

Limits use a Postgres counter table with a fixed window. Over the limit, the API returns HTTP `429` with `{ "error": "Too many requests. Please try again in …" }` and a `Retry-After` header.

| Action | Scope | Limit |
| --- | --- | --- |
| Login | per email | 8 attempts / 15 minutes (failed attempts count; success resets) |
| Login | per IP | 20 attempts / 15 minutes |
| Signup | per IP | 5 accounts / 1 hour |
| Cart, wishlist, order writes | per user | 60 requests / 1 minute |
| Cart, wishlist, order writes | per IP | 120 requests / 1 minute |

## Tests

`npm test` runs the existing cart and checkout tests plus integration tests against Neon (they create temporary `test-*@example.test` users and delete them afterwards):

- `src/lib/auth.test.ts`: password hashing, signup, login, logout, session cookie flags, hashed session tokens.
- `src/lib/data-isolation.test.ts`: user A cannot read or change user B's cart, wishlist or orders; guests get 401.
- `src/lib/rate-limit.test.ts`: login, signup and write limits return 429.
- `src/lib/cart-persistence.test.ts`: cart and wishlist survive a page reload and a new login.

`src/lib/cart.test.ts` covers the pure cart logic in `src/lib/cart.ts`:

- adding and merging items
- stock and per-order limits
- quantity changes and removal
- item counting
- shipping fees, the free-shipping threshold, the 10% bundle discount, rounding, and unknown product lines

## Project structure

```text
src/
  app/
    globals.css        page styles, theme tokens, animations, dialogs
    layout.tsx         metadata, fonts, root layout
    page.tsx           home page entry
  components/
    Header.tsx         promo bar, sticky header, mobile menu
    Hero.tsx           headline, calls to action, custom hero illustration
    Sections.tsx       trust bar, categories, featured, offers, bestsellers, testimonials, footer
    Shop.tsx           catalog with search, filters, and sort
    ProductCard.tsx    toy card with wishlist and quick add
    ProductArt.tsx     custom SVG illustrations for all 15 toys
    ProductModal.tsx   product detail dialog with quantity
    CartDrawer.tsx     bag, checkout form, and order confirmation
    StoreApp.tsx       page state: bag, wishlist, filters, dialogs
  lib/
    products.ts        toy catalog, categories, INR formatting
    cart.ts            pure cart and pricing functions
    cart.test.ts       cart unit tests
```

## Notes

- The store is called **ToyBox** in the interface. It is the demo store for the ToyStore project.
- The checkout is a front-end demo only. It stores the order summary in local component state and clears the bag after confirmation.
- No copyrighted toy brands, logos, or images are used.
