CREATE INDEX IF NOT EXISTS idx_lots_category_status_current_price
  ON lots (category, status, current_price DESC);

CREATE INDEX IF NOT EXISTS idx_bids_lot_id
  ON bids (lot_id);