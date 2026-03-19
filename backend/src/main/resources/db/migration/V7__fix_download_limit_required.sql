-- V7: Fix download_limit to be required (remove unlimited option)
-- Set default download limit for existing products with NULL values
UPDATE products SET download_limit = 5 WHERE download_limit IS NULL;

-- Make download_limit column NOT NULL
ALTER TABLE products MODIFY COLUMN download_limit INT NOT NULL;