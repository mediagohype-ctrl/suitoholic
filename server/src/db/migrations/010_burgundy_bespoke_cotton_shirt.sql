-- Existing catalogs get the new listing here. Fresh catalogs get it from the seed.
-- Imported catalogs can have explicit IDs ahead of the product sequence.
LOCK TABLE products IN SHARE ROW EXCLUSIVE MODE;
SELECT setval(pg_get_serial_sequence('products', 'id'), identifiers.max_id)
FROM (SELECT max(id) AS max_id FROM products) AS identifiers
WHERE identifiers.max_id >= COALESCE(
  pg_sequence_last_value(pg_get_serial_sequence('products', 'id')::regclass), 0
);

INSERT INTO products (
  slug, name, category_key, price, subtitle, description, fabric,
  collar, cuff, fit, image, gallery, rating, reviews_count, tag,
  customizable, featured, sort_order
)
SELECT
  'burgundy-bespoke-cotton-shirt', 'Burgundy Bespoke Cotton Shirt', 'formal_shirts', 2600,
  'Deep burgundy cotton shirting, tailored to your measurements',
  'A solid burgundy shirt with warm red undertones. Style it with charcoal trousers and a tie for formal occasions, or choose short sleeves and pair it with cream chinos for a relaxed look.',
  'Cotton shirting', 'Classic spread collar', 'Single-button cuff', 'Made to measure',
  '/products/burgundy-bespoke-cotton-studio.webp',
  '["/products/burgundy-bespoke-cotton-studio.webp","/products/burgundy-bespoke-cotton-roll-up.webp","/products/burgundy-bespoke-cotton-mandarin.webp","/products/burgundy-bespoke-cotton-tie.webp"]'::jsonb,
  0, 0, 'NEW ARRIVAL', TRUE, TRUE, -1
WHERE EXISTS (SELECT 1 FROM categories WHERE key = 'formal_shirts')
ON CONFLICT (slug) DO NOTHING;
