-- V8: Seed initial categories for the Clayora ceramic artistry platform

INSERT INTO categories (name, slug, description, sort_order, is_active)
VALUES
    ('Ceramic Pottery', 'ceramic-pottery', 'Handcrafted ceramic pottery and decorative pieces', 10, true),
    ('Artistic Vases', 'artistic-vases', 'Elegant vases and decorative containers', 20, true),
    ('Dinnerware Sets', 'dinnerware-sets', 'Complete dining sets and individual pieces', 30, true),
    ('Garden Ceramics', 'garden-ceramics', 'Outdoor ceramic decorations and planters', 40, true),
    ('Modern Art Pieces', 'modern-art-pieces', 'Contemporary ceramic art and sculptures', 50, true),
    ('Traditional Pottery', 'traditional-pottery', 'Classic ceramic techniques and styles', 60, true);