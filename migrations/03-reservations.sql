CREATE TABLE IF NOT EXISTS dining_tables (id integer PRIMARY KEY, capacity integer NOT NULL CHECK(capacity BETWEEN 1 AND 20));
-- Example configuration: change to match the actual restaurant.
INSERT INTO dining_tables VALUES (1,2),(2,2),(3,4),(4,4),(5,4),(6,6),(7,6),(8,8) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS reservations (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 request_key uuid UNIQUE NOT NULL, customer_name text NOT NULL, phone text NOT NULL,
 starts_at timestamptz NOT NULL, guests integer NOT NULL CHECK(guests BETWEEN 1 AND 8),
 table_id integer NOT NULL REFERENCES dining_tables(id),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','completed','rejected'))
);
CREATE OR REPLACE FUNCTION reserve_epidius(k uuid,n text,p text,s timestamptz,g integer) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE t integer; result bigint;
BEGIN
 PERFORM pg_advisory_xact_lock(831024);
 SELECT id INTO result FROM reservations WHERE request_key=k;
 IF FOUND THEN RETURN result; END IF;
 SELECT d.id INTO t FROM dining_tables d WHERE d.capacity>=g AND NOT EXISTS (SELECT 1 FROM reservations r WHERE r.table_id=d.id AND r.status IN ('pending','confirmed') AND r.starts_at<s+interval '2 hours' AND r.starts_at+interval '2 hours'>s) ORDER BY d.capacity,d.id LIMIT 1;
 IF t IS NULL THEN RETURN NULL; END IF;
 INSERT INTO reservations(request_key,customer_name,phone,starts_at,guests,table_id) VALUES(k,n,p,s,g,t) RETURNING id INTO result;
 RETURN result;
END $$;
