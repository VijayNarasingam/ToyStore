# ToyBox owner admin guide

This guide is for the ToyBox owner. It explains how to log in and manage orders.

## Environment variables

Add these names to `.env.local` (never commit this file):

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string (already set) |
| `OWNER_EMAIL` | Email for the owner account |
| `OWNER_PASSWORD` | Password for the owner account |

The owner account is created or updated automatically on the next login after
these two values are set. No manual SQL is needed.

## Log in

1. Open `/login` (for example `http://localhost:3000/login`).
2. Enter the `OWNER_EMAIL` and `OWNER_PASSWORD` values.
3. The owner goes to `/admin`. Customers stay on the shop pages.

A customer who opens `/admin` sees a 403 page. A guest goes to the login page.
Every admin API route checks the owner role on the server too.

## Admin pages

| Page | What you can do |
| --- | --- |
| `/admin` | Dashboard: today's orders, today's sales, orders waiting to be accepted, recent activity |
| `/admin/orders` | All orders, filter by status or payment method |
| `/admin/orders/[id]` | Order detail: accept, reject with a reason, move status, tracking number |
| `/admin/stock` | See and edit the stock of each toy |
| `/admin/customers` | List of customer accounts with order count and total spent |
| `/admin/audit` | Audit log of owner actions |

## Accept and manage an order

1. Open `/admin/orders`.
2. Find an order with status **Placed**. Click **Open**.
3. Click **Accept order**. The status becomes **Accepted**.
4. Use **Change status** to move the order through **Packed**, **Shipped**,
   **Out for delivery** and **Delivered**.
5. Add a **Tracking number** after you ship. The customer sees it on `/account`.
6. To reject a placed order, enter a reason and click **Reject order**. The order
   becomes **Cancelled**, the stock goes back, and the customer sees the reason.

Allowed status moves:

- Placed → Accepted / Cancelled
- Accepted → Packed / Cancelled
- Packed → Shipped / Cancelled
- Shipped → Out for delivery / Returned
- Out for delivery → Delivered / Returned
- Delivered → Returned

Stock goes back once when an order becomes **Cancelled** or **Returned**.

## Customer side

- Customers can cancel only while the order is **Placed**, from `/account`.
- `/account` shows the status badge, the timeline and the tracking number.

## Security notes

- The admin area has no link in the customer header.
- Every owner action is written to the `admin_audit_log` table.
- `OWNER_PASSWORD` is checked on login. Change it in `.env.local` and log in
  again to update the stored hash.
