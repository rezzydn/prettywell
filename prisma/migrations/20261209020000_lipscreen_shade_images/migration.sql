-- Shade photos for Lipscreen (uploaded to the assets bucket). Only fills shades that
-- have no photo yet, so a photo chosen in /admin/products is never overwritten.
UPDATE "product_variants" AS pv
SET "image" = v.image, "updated_at" = CURRENT_TIMESTAMP
FROM (VALUES
  ('v-p14-01', 'products/lipscreen-01.webp'),
  ('v-p14-02', 'products/lipscreen-02.webp'),
  ('v-p14-03', 'products/lipscreen-03.webp'),
  ('v-p14-04', 'products/lipscreen-04.webp')
) AS v(id, image)
WHERE pv."id" = v.id AND pv."image" IS NULL;
