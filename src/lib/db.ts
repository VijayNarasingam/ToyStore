import "./dns-fallback";
import { neon } from "@neondatabase/serverless";
import { PRODUCTS } from "./products";

type SqlClient = ReturnType<typeof neon>;

interface DbGlobals {
  __toyboxSql?: SqlClient;
  __toyboxSchema?: Promise<void>;
}

const globals = globalThis as unknown as DbGlobals;

function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local.");
  }
  return url;
}

export function db(): SqlClient {
  if (!globals.__toyboxSql) {
    globals.__toyboxSql = neon(databaseUrl());
  }
  return globals.__toyboxSql;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    name text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'customer'`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash text PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id)`,
  `CREATE TABLE IF NOT EXISTS cart_items (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id text NOT NULL,
    quantity integer NOT NULL CHECK (quantity > 0),
    position integer NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
  )`,
  `CREATE TABLE IF NOT EXISTS wishlist_items (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id text PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    phone text NOT NULL,
    address text NOT NULL,
    city text NOT NULL,
    state text NOT NULL,
    pincode text NOT NULL,
    payment_method text NOT NULL,
    subtotal integer NOT NULL,
    discount integer NOT NULL,
    shipping integer NOT NULL,
    total integer NOT NULL,
    item_count integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'cod_pending'`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'placed'`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_number text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS cancel_reason text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_returned boolean NOT NULL DEFAULT false`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()`,
  `CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders (user_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id bigserial PRIMARY KEY,
    order_id text NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id text NOT NULL,
    name text NOT NULL,
    price integer NOT NULL,
    quantity integer NOT NULL,
    line_total integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items (order_id)`,
  `CREATE TABLE IF NOT EXISTS order_status_history (
    id bigserial PRIMARY KEY,
    order_id text NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status text NOT NULL,
    note text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS order_status_history_order_id_idx ON order_status_history (order_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS product_stock (
    product_id text PRIMARY KEY,
    stock integer NOT NULL CHECK (stock >= 0),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS password_reset_tokens (
    token_hash text PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS password_reset_tokens_user_id_idx ON password_reset_tokens (user_id)`,
  `CREATE TABLE IF NOT EXISTS admin_audit_log (
    id bigserial PRIMARY KEY,
    actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
    actor_email text NOT NULL,
    action text NOT NULL,
    target_type text NOT NULL,
    target_id text NOT NULL,
    details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS admin_audit_log_created_at_idx ON admin_audit_log (created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key text PRIMARY KEY,
    count integer NOT NULL,
    reset_at timestamptz NOT NULL
  )`,
];

const SEED_STOCK_JSON = JSON.stringify(
  PRODUCTS.map((product) => ({
    productId: product.id,
    stock: product.stock,
  })),
);

/** Creates the tables on first use. Safe to call on every request. */
export async function ensureSchema(): Promise<void> {
  if (!globals.__toyboxSchema) {
    globals.__toyboxSchema = (async () => {
      const sql = db();
      for (const statement of SCHEMA_STATEMENTS) {
        await sql.query(statement);
      }
      // Seed stock only for missing products, so real stock counts are kept.
      await sql.query(
        `INSERT INTO product_stock (product_id, stock)
         SELECT t.item->>'productId', (t.item->>'stock')::int
         FROM jsonb_array_elements($1::jsonb) AS t(item)
         ON CONFLICT (product_id) DO NOTHING`,
        [SEED_STOCK_JSON],
      );
    })().catch((error) => {
      globals.__toyboxSchema = undefined;
      throw error;
    });
  }
  return globals.__toyboxSchema;
}
