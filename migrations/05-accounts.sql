CREATE TABLE IF NOT EXISTS customers(id uuid PRIMARY KEY, email text UNIQUE NOT NULL, name text NOT NULL, phone text NOT NULL, password_hash text NOT NULL);
CREATE TABLE IF NOT EXISTS customer_sessions(token_hash text PRIMARY KEY, customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id uuid REFERENCES customers(id);
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS customer_id uuid REFERENCES customers(id);
CREATE INDEX IF NOT EXISTS orders_customer_idx ON orders(customer_id);
CREATE INDEX IF NOT EXISTS reservations_customer_idx ON reservations(customer_id);
CREATE OR REPLACE FUNCTION reserve_epidius_customer(c uuid,k uuid,n text,p text,s timestamptz,g integer) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE t integer; result bigint;
BEGIN
 PERFORM pg_advisory_xact_lock(831024);
 SELECT id INTO result FROM reservations WHERE request_key=k AND customer_id=c;
 IF FOUND THEN RETURN result; END IF;
 SELECT d.id INTO t FROM dining_tables d WHERE d.capacity>=g AND NOT EXISTS (SELECT 1 FROM reservations r WHERE r.table_id=d.id AND r.status IN ('pending','confirmed') AND r.starts_at<s+interval '2 hours' AND r.starts_at+interval '2 hours'>s) ORDER BY d.capacity,d.id LIMIT 1;
 IF t IS NULL THEN RETURN NULL; END IF;
 INSERT INTO reservations(request_key,customer_name,phone,starts_at,guests,table_id,customer_id) VALUES(k,n,p,s,g,t,c) RETURNING id INTO result;
 RETURN result;
END $$;
