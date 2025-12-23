USE sera_inventory;

-- Index for transactions table
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_shop_date ON transactions(shop_id, created_at, status);
CREATE INDEX idx_transactions_date ON transactions(created_at);

-- Index for activity logs
CREATE INDEX idx_activity_action_date ON activity_logs(action, created_at);

-- Index for sales items
CREATE INDEX idx_sale_items_product ON sale_items(product_id);
CREATE INDEX idx_sale_items_sale ON sale_items(sale_id);

-- Index for products search performance
CREATE INDEX idx_products_shop_name ON products(shop_id, name);
CREATE INDEX idx_products_category ON products(category);

-- Index for users role/status filtering
CREATE INDEX idx_users_role_status ON users(role_id, status);
CREATE INDEX idx_users_shop ON users(shop_id);

