# ToyStore production upgrade — audit and TODO

Audit date: 2026-12-28. Scope: the ToyBox / ToyStore Next.js app in this repo.

The app was a front-end demo. The bag and wishlist lived only in React state,
checkout showed a confirmation from component state, and there were no
accounts, no server data, and no rate limits.

Status legend: `[x]` = done and checked, `[ ]` = still open.

## Login

- [x] There are no signup, login, or logout pages and no auth API routes.
- [x] Passwords have no hashing (there are no passwords at all). Add bcrypt
      hashing with a minimum password length.
- [x] There is no server session store. Add a sessions table in Neon, store
      only a SHA-256 hash of a random session token, and expire sessions.
- [x] There is no session cookie. Set an `httpOnly`, `secure`, `sameSite=lax`
      cookie and clear it on logout.
- [x] Login errors must stay generic ("Invalid email or password") and a
      missing account must still run a password check, so timing and messages
      do not leak which emails exist.
- [x] A logged-in user has no visible account state in the header and no way
      to log out.

## Multi-user data

- [x] The bag is kept only in React state, so it is lost on page reload and
      is not tied to any user. Save it in Postgres per user id.
- [x] The wishlist is kept only in React state, so it is lost on page reload
      and is not tied to any user. Save it in Postgres per user id.
- [x] Checkout orders are only held in component state and disappear on
      reload. Save orders and order items in Postgres per user id.
- [x] There is no server-side ownership check because there are no data APIs.
      Every API route must read the user id from the session only, never from
      the request body or query, and scope every query by that id.
- [x] Guest bag and wishlist are lost when the guest logs in. Keep a guest bag
      in memory and merge it into the user's saved bag and wishlist on login.
- [x] Checkout has no identity. Require login before placing an order and
      show the saved order confirmation returned by the server.
- [x] Add an account page that lists only the logged-in user's orders.

## Rate limits

- [x] No rate limit on login. Limit per email and per IP.
- [x] No rate limit on signup. Limit per IP.
- [x] No rate limit on write endpoints (cart, wishlist, orders). Limit per
      user and per IP.
- [x] No 429 response with a clear message and `Retry-After` header.
- [x] Limits are not documented. Document them in the README and in
      `src/lib/rate-limit.ts`.

## Lazy loading

- [x] `ProductImage` uses a raw `<img>` with no responsive `srcset` and no
      `sizes`. Move to `next/image` with correct `sizes` per use.
- [x] The hero image uses a raw `<img>` instead of `next/image`. Move it to
      `next/image` with `priority` (it is the LCP image).
- [x] `ProductModal` and `CartDrawer` are imported statically, so their code
      ships in the initial JS bundle. Load them with `next/dynamic` when they
      open.
- [x] The large `ProductArt` SVG fallback is bundled with every card. Load it
      with `next/dynamic` only when an image fails.
- [x] Below-the-fold CSS background images (featured, shop, offers,
      testimonials, footer) download at first paint. Load them only when
      their section nears the viewport.
- [x] Product cards below the fold are already revealed with
      `IntersectionObserver` (`Reveal`), and product images use native lazy
      loading. Keep both.

## Security

- [x] No password hashing or session cookie flags (covered under Login).
- [x] The session token must not be stored in plain text in the database;
      store its SHA-256 hash.
- [x] API routes must never accept a client-sent user id. Ignore unknown body
      fields and always use the session user.
- [x] Validate every request body with zod and recalculate cart and order
      totals on the server from the catalog, never from client prices.
- [x] Use parameterized SQL only, so request data cannot change queries.
- [x] `.env.local` must exist with `DATABASE_URL` and be gitignored. Confirm
      `git check-ignore .env.local` passes and no secret is tracked.
- [x] `next` redirect target on login must be a local path only, to block
      open redirects.
- [x] Logout must delete the session row on the server, not only clear the
      cookie.
- [x] Session cookie uses `sameSite=lax`, which blocks cross-site POST/PUT/
      DELETE requests from sending the cookie (basic CSRF protection).
- [x] Server errors must return a generic 500 message and not leak database
      errors or stack traces.
