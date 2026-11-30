-- Search (SPEC §1): Postgres full-text on product name + brand + SKU, pg_trgm for fuzzy suggest.
-- The tsvector is kept by triggers (it reads the brand's name from another table, which a generated
-- column cannot do). Columns and indexes are mirrored in schema.prisma so Migrate sees no drift;
-- the functions and triggers live only here.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Full-text vector: name (A) > brand (B) > SKU (C). 'simple' config: no stemming, so SKUs,
-- sizes and brand names match as typed.
ALTER TABLE "Product" ADD COLUMN "searchVector" tsvector;

CREATE FUNCTION product_search_vector(p_name text, p_sku text, p_brand_id text) RETURNS tsvector
LANGUAGE sql STABLE AS $$
  SELECT setweight(to_tsvector('simple', coalesce(p_name, '')), 'A')
      || setweight(to_tsvector('simple', coalesce((SELECT b.name FROM "Brand" b WHERE b.id = p_brand_id), '')), 'B')
      || setweight(to_tsvector('simple', coalesce(p_sku, '')), 'C')
$$;

CREATE FUNCTION product_search_vector_trg() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW."searchVector" := product_search_vector(NEW.name, NEW.sku, NEW."brandId");
  RETURN NEW;
END
$$;

CREATE TRIGGER product_search_vector_sync
BEFORE INSERT OR UPDATE OF name, sku, "brandId" ON "Product"
FOR EACH ROW EXECUTE FUNCTION product_search_vector_trg();

-- A brand rename re-indexes that brand's products.
CREATE FUNCTION brand_search_vector_trg() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE "Product" SET "searchVector" = product_search_vector(name, sku, "brandId") WHERE "brandId" = NEW.id;
  RETURN NULL;
END
$$;

CREATE TRIGGER brand_search_vector_sync
AFTER UPDATE OF name ON "Brand"
FOR EACH ROW WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE FUNCTION brand_search_vector_trg();

-- Backfill existing rows.
UPDATE "Product" SET "searchVector" = product_search_vector(name, sku, "brandId");

-- Indexes (names match the @@index maps in schema.prisma).
CREATE INDEX "Product_searchVector_idx" ON "Product" USING GIN ("searchVector");
CREATE INDEX "Product_name_trgm_idx" ON "Product" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "Product_sku_trgm_idx" ON "Product" USING GIN ("sku" gin_trgm_ops);
CREATE INDEX "Category_name_trgm_idx" ON "Category" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "Brand_name_trgm_idx" ON "Brand" USING GIN ("name" gin_trgm_ops);
