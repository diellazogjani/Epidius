CREATE TABLE IF NOT EXISTS order_notifications (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
 status text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 read_at timestamptz,
 UNIQUE(order_id,status)
);
CREATE OR REPLACE FUNCTION epidius_notify_status() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.status IS DISTINCT FROM OLD.status THEN
  INSERT INTO order_notifications(order_id,status) VALUES(NEW.id,NEW.status) ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS epidius_order_notification ON orders;
CREATE TRIGGER epidius_order_notification AFTER UPDATE OF status ON orders FOR EACH ROW EXECUTE FUNCTION epidius_notify_status();
