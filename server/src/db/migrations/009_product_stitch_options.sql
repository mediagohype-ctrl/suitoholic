ALTER TABLE products
  ADD COLUMN stitch_finishes JSONB NOT NULL DEFAULT '["standard", "hand"]'::jsonb,
  ADD COLUMN hand_stitch_fee NUMERIC(12, 2),
  ADD CONSTRAINT products_stitch_finishes_valid CHECK (
    stitch_finishes IN ('["standard"]'::jsonb, '["hand"]'::jsonb, '["standard", "hand"]'::jsonb, '["hand", "standard"]'::jsonb)
  ),
  ADD CONSTRAINT products_hand_stitch_fee_nonnegative CHECK (hand_stitch_fee >= 0);
