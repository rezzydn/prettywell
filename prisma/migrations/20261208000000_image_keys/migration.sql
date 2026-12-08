-- Image columns now hold R2 bucket keys relative to the `assets/` prefix
-- (e.g. "products/ceramon.jpeg") instead of /public paths ("/images/products/ceramon.jpeg").
-- lib/assets.ts resolves keys to URLs. Idempotent: only rewrites values still starting with /images/.

UPDATE "categories" SET "cover" = substr("cover", 9) WHERE "cover" LIKE '/images/%';

UPDATE "products"
SET "images" = ARRAY(
  SELECT CASE WHEN i LIKE '/images/%' THEN substr(i, 9) ELSE i END
  FROM unnest("images") WITH ORDINALITY AS t(i, n)
  ORDER BY n
)
WHERE EXISTS (SELECT 1 FROM unnest("images") AS i WHERE i LIKE '/images/%');

UPDATE "banners" SET "image" = substr("image", 9) WHERE "image" LIKE '/images/%';

UPDATE "stores" SET "image" = substr("image", 9) WHERE "image" LIKE '/images/%';
