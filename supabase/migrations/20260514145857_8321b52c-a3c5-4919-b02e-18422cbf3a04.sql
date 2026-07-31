ALTER TABLE public.orders ADD COLUMN user_id uuid;
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email_lower ON public.orders(lower(customer_email));

DROP POLICY IF EXISTS "No public access to orders" ON public.orders;

CREATE POLICY "Users can view their own orders"
ON public.orders
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR lower(customer_email) = lower(coalesce(auth.jwt()->>'email', ''))
);