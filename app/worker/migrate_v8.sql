-- v8: Pro bought on the Shopify store. One row per paid order, so a repeated webhook never adds time twice.
CREATE TABLE IF NOT EXISTS shop_orders (
  order_id TEXT PRIMARY KEY,
  email TEXT,
  user_id INTEGER,              -- NULL until an account with this email claims it
  days INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  claimed_at INTEGER
);
CREATE INDEX IF NOT EXISTS shop_orders_email ON shop_orders(email, user_id);
