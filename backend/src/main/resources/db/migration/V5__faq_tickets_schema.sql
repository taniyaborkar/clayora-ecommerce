-- ── FAQs ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS faqs (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    question     VARCHAR(500) NOT NULL,
    answer       TEXT         NOT NULL,
    category     VARCHAR(100) NOT NULL DEFAULT 'General',
    sort_order   INT          NOT NULL DEFAULT 0,
    is_published BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

-- ── Support tickets ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS support_tickets (
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    ticket_number VARCHAR(30)   NOT NULL,
    user_id       BIGINT        NOT NULL,
    subject       VARCHAR(255)  NOT NULL,
    status        VARCHAR(20)   NOT NULL DEFAULT 'OPEN',
    priority      VARCHAR(10)   NOT NULL DEFAULT 'MEDIUM',
    created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_ticket_number (ticket_number),
    CONSTRAINT fk_ticket_user FOREIGN KEY (user_id) REFERENCES users (id)
);

-- ── Ticket messages ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ticket_messages (
    id             BIGINT    NOT NULL AUTO_INCREMENT,
    ticket_id      BIGINT    NOT NULL,
    sender_id      BIGINT    NOT NULL,
    message        TEXT      NOT NULL,
    is_staff_reply BOOLEAN   NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_msg_ticket FOREIGN KEY (ticket_id) REFERENCES support_tickets (id),
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users (id)
);
