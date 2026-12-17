CREATE TABLE IF NOT EXISTS public.product_categories (
  slug text PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text NOT NULL,
  display_order integer NOT NULL UNIQUE
);

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.product_categories TO anon, authenticated, service_role;

DROP POLICY IF EXISTS product_categories_public_read ON public.product_categories;
CREATE POLICY product_categories_public_read
  ON public.product_categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

  ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
  GRANT SELECT ON TABLE public.products TO anon, authenticated, service_role;

  DROP POLICY IF EXISTS products_public_read ON public.products;
  CREATE POLICY products_public_read
    ON public.products
    FOR SELECT
    TO anon, authenticated
    USING (active = true);

INSERT INTO public.product_categories (slug, name, description, display_order)
VALUES
  ('home', 'KV Home', 'Candles and home fragrance', 1),
  ('skin', 'KV Skin', 'Skincare', 2),
  ('body', 'KV Body', 'Bath and personal care', 3),
  ('hair', 'KV Hair', 'Haircare', 4),
  ('wellness', 'KV Wellness', 'Relaxation and mindful living', 5),
  ('nutrition', 'KV Nutrition', 'Natural food and beverages', 6),
  ('living', 'KV Living', 'Sustainable home and everyday essentials', 7),
  ('garden', 'KV Garden', 'Gardening and plant-based living', 8),
  ('family', 'KV Family', 'Family and baby care', 9),
  ('gifting', 'KV Gifting', 'Personal and corporate gifting', 10),
  ('hospitality', 'KV Hospitality', 'Hotels, resorts, cafés and spas', 11),
  ('rituals', 'KV Rituals', 'Daily routine collections', 12)
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    description = EXCLUDED.description,
    display_order = EXCLUDED.display_order;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS category_slug text
    REFERENCES public.product_categories(slug) ON DELETE RESTRICT;

UPDATE public.products
SET category_slug = 'home',
    category = 'KV Home'
WHERE active = true
  AND category_slug IS NULL;

ALTER TABLE public.products
  ALTER COLUMN category_slug SET DEFAULT 'home';

CREATE INDEX IF NOT EXISTS products_category_slug_idx
  ON public.products (category_slug);

UPDATE public.sales
SET status = 'instagram_pending'
WHERE status = 'whatsapp_pending';

ALTER TABLE public.sales
  ALTER COLUMN status SET DEFAULT 'instagram_pending';

CREATE OR REPLACE FUNCTION public.create_product_with_category_and_log(
  p_name text,
  p_category_slug text,
  p_price numeric,
  p_unit text,
  p_image text,
  p_created_by text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  selected_category public.product_categories%ROWTYPE;
  created_product jsonb;
BEGIN
  SELECT * INTO selected_category
  FROM public.product_categories
  WHERE slug = p_category_slug;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product section not found';
  END IF;

  INSERT INTO public.products (name, category, category_slug, price, unit, image)
  VALUES (p_name, selected_category.name, selected_category.slug, p_price, p_unit, p_image)
  RETURNING to_jsonb(products.*) INTO created_product;

  INSERT INTO public.admin_activity_logs (action, actor_email, details)
  VALUES (
    'product_created',
    p_created_by,
    jsonb_build_object(
      'product_id', created_product->>'id',
      'product_name', p_name,
      'category_slug', selected_category.slug,
      'category_name', selected_category.name,
      'price', p_price,
      'unit', p_unit
    )
  );

  RETURN created_product;
END;
$$;

REVOKE ALL ON FUNCTION public.create_product_with_category_and_log(text, text, numeric, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_product_with_category_and_log(text, text, numeric, text, text, text) TO service_role;
