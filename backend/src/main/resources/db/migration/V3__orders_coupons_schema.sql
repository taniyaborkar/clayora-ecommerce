-- =====================================================================
-- Clayora DB — V3 : Orders & Coupons Schema (Phase 3)
-- =====================================================================

-- COUPONS first: orders optionally reference them by code (snapshot)
CREATE TABLE IF NOT EXISTS coupons (
  id               BIGINT          NOT NULL AUTO_INCREMENT,
  code             VARCHAR(50)     NOT NULL,
  type             ENUM('PERCENTAGE','FIXED') NOT NULL,
  value            DECIMAL(10,2)   NOT NULL,
  min_order_amount DECIMAL(10,2)   DEFAULT NULL,
  max_discount     DECIMAL(10,2)   DEFAULT NULL,
  usage_limit      INT             DEFAULT NULL,
  used_count       INT             NOT NULL DEFAULT 0,
  is_active        TINYINT(1)      NOT NULL DEFAULT 1,
  expires_at       TIMESTAMP       DEFAULT NULL,
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_coupons_code (code),
  KEY idx_coupons_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ORDERS
-- user_id nullable: supports future guest checkout (ON DELETE SET NULL preserves order history)
-- coupon_code is a snapshot VARCHAR: retained after coupon is deleted
-- customer_name / customer_email are snapshots in case the user account is deleted
CREATE TABLE IF NOT EXISTS orders (
  id              BIGINT          NOT NULL AUTO_INCREMENT,
  user_id         BIGINT          DEFAULT NULL,
  order_number    VARCHAR(50)     NOT NULL,
  status          ENUM('PENDING','CONFIRMED','PROCESSING','COMPLETED','CANCELLED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  subtotal        DECIMAL(10,2)   NOT NULL,
  discount_amount DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount    DECIMAL(10,2)   NOT NULL,
  coupon_code     VARCHAR(50)     DEFAULT NULL,
  payment_method  VARCHAR(50)     DEFAULT NULL,
  payment_id      VARCHAR(255)    DEFAULT NULL,
  payment_status  ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  customer_name   VARCHAR(150)    DEFAULT NULL,
  customer_email  VARCHAR(255)    DEFAULT NULL,
  notes           TEXT            DEFAULT NULL,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_number (order_number),
  KEY idx_orders_user (user_id),
  KEY idx_orders_status (status),
  KEY idx_orders_payment_status (payment_status),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ORDER ITEMS
-- product_id nullable: ON DELETE SET NULL preserves order history after product deletion
-- product_name and unit_price are price-at-purchase snapshots
CREATE TABLE IF NOT EXISTS order_items (
  id           BIGINT          NOT NULL AUTO_INCREMENT,
  order_id     BIGINT          NOT NULL,
  product_id   BIGINT          DEFAULT NULL,
  product_name VARCHAR(255)    NOT NULL,
  unit_price   DECIMAL(10,2)   NOT NULL,
  quantity     INT             NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order   FOREIGN KEY (order_id)   REFERENCES orders (id)   ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
