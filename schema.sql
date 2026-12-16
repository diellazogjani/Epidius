CREATE TABLE IF NOT EXISTS orders (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 customer_name text NOT NULL, phone text NOT NULL, address text NOT NULL,
 items jsonb NOT NULL, total numeric(10,2) NOT NULL,
 status text NOT NULL DEFAULT 'ne_pritje' CHECK(status IN ('ne_pritje','konfirmuar','derguar')),
 created_at timestamptz NOT NULL DEFAULT now()
);

-- Safe migration for existing orders.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS request_key uuid UNIQUE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_token uuid UNIQUE;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK(status IN ('ne_pritje','konfirmuar','ne_pergatitje','gati','derguar','perfunduar','refuzuar'));
CREATE TABLE IF NOT EXISTS unavailable_products (id text PRIMARY KEY);
