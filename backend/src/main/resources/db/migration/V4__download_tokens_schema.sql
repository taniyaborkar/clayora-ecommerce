-- V4: Download tokens for secure digital file delivery

CREATE TABLE IF NOT EXISTS download_tokens (
  id             BIGINT       NOT NULL AUTO_INCREMENT,
  token          VARCHAR(64)  NOT NULL,
  order_item_id  BIGINT       NOT NULL,
  user_id        BIGINT       NOT NULL,
  downloads_used INT          NOT NULL DEFAULT 0,
  max_downloads  INT          DEFAULT NULL,           -- NULL = unlimited
  expires_at     TIMESTAMP    NOT NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_dt_token (token),
  KEY idx_dt_order_item (order_item_id),
  KEY idx_dt_user (user_id),
  CONSTRAINT fk_dt_order_item FOREIGN KEY (order_item_id)
    REFERENCES order_items (id) ON DELETE CASCADE,
  CONSTRAINT fk_dt_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
