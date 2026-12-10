-- 009: a download link for digital items (for example firmware). It is only handed out
-- through the order download route, after the order is delivered to the buyer.
ALTER TABLE inventory_items ADD COLUMN download_url TEXT;
