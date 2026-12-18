-- Lipscreen: new category and its first product, published straight away so the category
-- shows in the navbar (Produk → Belanja per kategori) and the catalog filters.
-- Copy is limited to what the Shopee listing states. Size and ingredients are not on the
-- listing: add them at /admin/products (the ingredients tab stays hidden until then).

INSERT INTO "categories" ("slug", "name_id", "name_en", "tagline_id", "tagline_en", "cover", "sort_order", "updated_at")
VALUES (
  'lipscreen',
  'Lipscreen',
  'Lipscreen',
  'Pelembap bibir dengan SPF 30+ yang melindungi dari sinar UV.',
  'Lip treatment with SPF 30+ that moisturises and shields from UV.',
  'products/lipscreen.jpg',
  4,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO NOTHING;

-- Keep bundles last in the category list.
UPDATE "categories" SET "sort_order" = 5, "updated_at" = CURRENT_TIMESTAMP
WHERE "slug" = 'bundling' AND "sort_order" = 4;

INSERT INTO "products" (
  "id", "slug", "name", "category_slug", "price", "compare_price", "size",
  "rating", "review_count", "badge", "bundle",
  "short_desc_id", "short_desc_en", "description_id", "description_en",
  "ingredients", "howto_id", "howto_en",
  "images", "stock", "is_published", "sort_order", "updated_at"
)
VALUES (
  'p14',
  'lipscreen-spf-30',
  'Prettywell Lipscreen SPF 30+',
  'lipscreen',
  77000,
  127000,
  '',
  0,
  0,
  'new',
  false,
  'Pelembap bibir dengan SPF 30+ (in vitro) yang melindungi bibir dari sinar UV. Wudhu friendly.',
  'Lip treatment with SPF 30+ (in vitro) that protects lips from UV. Wudhu friendly.',
  'Lipscreen adalah lip treatment dengan perlindungan UV SPF 30+ (diuji in vitro). Melembapkan bibir dan membantu mencegah bibir menggelap akibat paparan sinar matahari. Wudhu friendly dan halal, dengan warna tint untuk tampilan bibir yang lebih segar.',
  'Lipscreen is a lip treatment with SPF 30+ UV protection (tested in vitro). It moisturises lips and helps prevent them darkening from sun exposure. Wudhu friendly and halal, with a tint for a fresher look.',
  '',
  'Oleskan merata ke bibir sebelum beraktivitas di luar ruangan. Ulangi setelah makan, minum, atau berwudhu.',
  'Apply evenly to lips before going outdoors. Reapply after eating, drinking, or wudhu.',
  ARRAY['products/lipscreen.jpg'],
  NULL,
  true,
  13,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "product_concerns" ("product_id", "concern_slug")
SELECT 'p14', 'dryness'
WHERE EXISTS (SELECT 1 FROM "products" WHERE "id" = 'p14')
  AND EXISTS (SELECT 1 FROM "concerns" WHERE "slug" = 'dryness')
ON CONFLICT DO NOTHING;
