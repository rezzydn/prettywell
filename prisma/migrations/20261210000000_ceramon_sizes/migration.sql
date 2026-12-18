-- CeraMON 50mL (p02) and 10mL (p03) become one product with a size picker, like the
-- Lipscreen shade picker. Data only, no schema change.
--
-- p02 is kept as the product (it has the full gallery and the most reviews); p03 is
-- unpublished, not deleted, so any order history pointing at it stays intact. Old URLs
-- (/products/ceramon-50ml, /products/ceramon-10ml) redirect to /products/ceramon
-- in next.config.mjs.

UPDATE "products"
SET "slug"           = 'ceramon',
    "name"           = 'CeraMON Barrier Moistfull Gel',
    "size"           = '10 / 50 / 100 mL',
    -- Base price = the standard 50 mL tube; each size sets its own price below.
    "price"          = 79750,
    "compare_price"  = NULL,
    -- Tube first (card + gallery lead), then the other two sizes, then lifestyle shots.
    "images"         = ARRAY[
      'products/ceramon-tube-50ml.webp',
      'products/ceramon-travel-10ml.webp',
      'products/ceramon-refil-100ml.webp',
      'products/ceramon2.jpeg',
      'products/ceramon3.jpeg',
      'products/ceramon4.jpeg'
    ],
    "option_name_id" = 'Ukuran',
    "option_name_en" = 'Size',
    -- Combined reviews of both sizes, review-weighted rating rounded to one decimal.
    "rating"         = ROUND(((4.9 * 612 + 4.8 * 412) / 1024.0)::numeric, 1),
    "review_count"   = 1024,
    "short_desc_id"  = 'Pelembap dengan triple hyaluronic acid, ceramide, dan DNA salmon untuk skin barrier yang sehat. Tersedia travel size 10 mL, tube 50 mL, dan refil 100 mL.',
    "short_desc_en"  = 'Moisturizer with triple hyaluronic acid, ceramide, and salmon DNA for a healthy skin barrier. In a 10 mL travel size, 50 mL tube and 100 mL refill.',
    "updated_at"     = CURRENT_TIMESTAMP
WHERE "id" = 'p02';

-- Sizes, smallest first, with the Shopee listing prices and photos; stock untracked like before.
INSERT INTO "product_variants" ("id", "product_id", "name", "image", "price", "sort_order", "updated_at")
SELECT v.id, 'p02', v.name, v.image, v.price, v.sort_order, CURRENT_TIMESTAMP
FROM (VALUES
  ('v-p02-10ml',  'Travelsize 10 ML',  'products/ceramon-travel-10ml.webp', 42750,  0),
  ('v-p02-50ml',  'Tube Normal 50 ML', 'products/ceramon-tube-50ml.webp',   79750,  1),
  ('v-p02-100ml', 'Refil 100 ML',      'products/ceramon-refil-100ml.webp', 109249, 2)
) AS v(id, name, image, price, sort_order)
WHERE EXISTS (SELECT 1 FROM "products" WHERE "id" = 'p02')
ON CONFLICT ("id") DO NOTHING;

UPDATE "products"
SET "is_published" = false,
    "updated_at"   = CURRENT_TIMESTAMP
WHERE "id" = 'p03';
