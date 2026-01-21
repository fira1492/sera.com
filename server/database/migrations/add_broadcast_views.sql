-- Migration: Add Broadcast View Tracking
-- Tracks which users have seen which broadcasts

USE sera_inventory;

-- Create broadcast_views table
CREATE TABLE IF NOT EXISTS broadcast_views (
    id INT PRIMARY KEY AUTO_INCREMENT,
    broadcast_id INT NOT NULL,
    user_id INT NOT NULL,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (broadcast_id) REFERENCES broadcasts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_view (broadcast_id, user_id),
    INDEX idx_broadcast (broadcast_id),
    INDEX idx_user (user_id)
);

-- Add view_count column to broadcasts for quick access (denormalized for performance)
ALTER TABLE broadcasts ADD COLUMN IF NOT EXISTS view_count INT DEFAULT 0 AFTER target_role;
