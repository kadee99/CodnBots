BEGIN;
ALTER TABLE codnbots.content_blocks DROP CONSTRAINT content_block_kind_check;
ALTER TABLE codnbots.content_blocks ADD CONSTRAINT content_block_kind_check CHECK(
  (kind IN ('text','heading','subheading','divider','spacer') AND media_hash IS NULL AND caption IS NULL) OR
  (kind IN ('image','snippet') AND media_hash IS NOT NULL)
);
COMMIT;
