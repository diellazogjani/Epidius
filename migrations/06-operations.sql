CREATE TABLE IF NOT EXISTS customer_favorites(customer_id uuid REFERENCES customers(id) ON DELETE CASCADE, product_id text NOT NULL, PRIMARY KEY(customer_id,product_id));
CREATE TABLE IF NOT EXISTS login_limits(email text PRIMARY KEY, attempts integer NOT NULL, until_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS password_resets(token_hash text PRIMARY KEY, customer_id uuid REFERENCES customers(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
ALTER TABLE dining_tables ADD COLUMN IF NOT EXISTS manual_occupied boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS reservation_notifications(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, reservation_id bigint REFERENCES reservations(id) ON DELETE CASCADE, status text NOT NULL, created_at timestamptz DEFAULT now(), UNIQUE(reservation_id,status));
CREATE OR REPLACE FUNCTION epidius_reservation_notice() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF OLD.status IS DISTINCT FROM NEW.status THEN INSERT INTO reservation_notifications(reservation_id,status) VALUES(NEW.id,NEW.status) ON CONFLICT DO NOTHING; END IF; RETURN NEW; END $$;
DROP TRIGGER IF EXISTS epidius_reservation_notice_trigger ON reservations;
CREATE TRIGGER epidius_reservation_notice_trigger AFTER UPDATE OF status ON reservations FOR EACH ROW EXECUTE FUNCTION epidius_reservation_notice();

CREATE OR REPLACE FUNCTION reserve_epidius_customer(c uuid,k uuid,n text,p text,s timestamptz,g integer) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE t integer; result bigint;
BEGIN
 PERFORM pg_advisory_xact_lock(831024);
 SELECT id INTO result FROM reservations WHERE request_key=k AND customer_id=c;
 IF FOUND THEN RETURN result; END IF;
 SELECT d.id INTO t FROM dining_tables d WHERE d.capacity>=g AND (NOT d.manual_occupied OR s>now()+interval '2 hours') AND NOT EXISTS (SELECT 1 FROM reservations r WHERE r.table_id=d.id AND r.status IN ('pending','confirmed') AND r.starts_at<s+interval '2 hours' AND r.starts_at+interval '2 hours'>s) ORDER BY d.capacity,d.id LIMIT 1;
 IF t IS NULL THEN RETURN NULL; END IF;
 INSERT INTO reservations(request_key,customer_name,phone,starts_at,guests,table_id,customer_id) VALUES(k,n,p,s,g,t,c) RETURNING id INTO result;
 RETURN result;
END $$;
