const { pool } = require('../config/db');

// Search products across all public shops
exports.searchProducts = async (req, res) => {
    try {
        const { query, category, city, latitude, longitude, radius = 10 } = req.query;

        if (!query && !category) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide a search query or category' 
            });
        }

        // Sanitize search query to prevent SQL LIKE injection
        const sanitizeForLike = (str) => {
            if (!str) return str;
            return str.replace(/[%_\\]/g, '\\$&');
        };

        let sql = `
            SELECT 
                p.id,
                p.name,
                p.category,
                p.price,
                p.image_url,
                p.description,
                p.like_count,
                s.id as shop_id,
                s.name as shop_name,
                s.logo_url as shop_logo_url,
                s.address,
                s.city,
                s.phone,
                s.latitude,
                s.longitude,
                s.opening_hours,
                i.quantity,
                CASE 
                    WHEN i.quantity > 0 THEN 'In Stock'
                    ELSE 'Out of Stock'
                END as stock_status
        `;

        // Add distance calculation if coordinates provided
        if (latitude && longitude) {
            sql += `,
                (6371 * acos(
                    cos(radians(?)) * cos(radians(s.latitude)) *
                    cos(radians(s.longitude) - radians(?)) +
                    sin(radians(?)) * sin(radians(s.latitude))
                )) as distance_km
            `;
        }

        sql += `
            FROM products p
            JOIN shops s ON p.shop_id = s.id
            LEFT JOIN inventory i ON p.id = i.product_id
            WHERE s.is_public = TRUE
            AND s.subscription_status IN ('trial', 'paid')
            AND p.is_public = 1
        `;

        const params = [];

        // Add distance params if provided
        if (latitude && longitude) {
            params.push(parseFloat(latitude), parseFloat(longitude), parseFloat(latitude));
        }

        // Search by product name or description
        if (query) {
            sql += ` AND (p.name LIKE ? OR p.description LIKE ? OR p.category LIKE ?)`;
            const sanitizedQuery = sanitizeForLike(query);
            const searchTerm = `%${sanitizedQuery}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        // Filter by category
        if (category) {
            sql += ` AND p.category = ?`;
            params.push(category);
        }

        // Filter by city
        if (city) {
            sql += ` AND s.city = ?`;
            params.push(city);
        }

        // Filter by radius if coordinates provided
        if (latitude && longitude && radius) {
            sql += ` HAVING distance_km <= ?`;
            params.push(parseFloat(radius));
        }

        // Order by distance if coordinates provided, otherwise by product name
        if (latitude && longitude) {
            sql += ` ORDER BY distance_km ASC, p.name ASC`;
        } else {
            sql += ` ORDER BY p.name ASC`;
        }

        sql += ` LIMIT 100`;

        const [products] = await pool.query(sql, params);

        res.json({ 
            success: true, 
            count: products.length,
            products 
        });
    } catch (error) {
        console.error('Public search error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Search failed',
            error: error.message 
        });
    }
};

// Get shop details by ID (public)
exports.getShopDetails = async (req, res) => {
    try {
        const { shopId } = req.params;

        const [shops] = await pool.query(
            `SELECT 
                s.id,
                s.name,
                s.address,
                s.city,
                s.phone,
                s.latitude,
                s.longitude,
                s.opening_hours,
                s.logo_url,
                s.business_type,
                u.name as owner_name
            FROM shops s
            JOIN users u ON s.owner_id = u.id
            WHERE s.id = ? AND s.is_public = TRUE`,
            [shopId]
        );

        if (shops.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Shop not found or not public' 
            });
        }

        // Get product categories available in this shop
        const [categories] = await pool.query(
            `SELECT DISTINCT p.category, COUNT(*) as product_count
            FROM products p
            WHERE shop_id = ? AND p.is_public = 1
            GROUP BY category
            ORDER BY category`,
            [shopId]
        );

        // Get total products count
        const [productCount] = await pool.query(
            `SELECT COUNT(*) as total FROM products WHERE shop_id = ? AND is_public = 1`,
            [shopId]
        );

        res.json({ 
            success: true, 
            shop: {
                ...shops[0],
                categories,
                total_products: productCount[0].total
            }
        });
    } catch (error) {
        console.error('Get shop details error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch shop details' 
        });
    }
};

// Get all public shops (with optional filters)
exports.getPublicShops = async (req, res) => {
    try {
        const { city, business_type, latitude, longitude, radius = 10 } = req.query;

        let sql = `
            SELECT 
                s.id,
                s.name,
                s.address,
                s.city,
                s.phone,
                s.latitude,
                s.longitude,
                s.business_type,
                s.logo_url,
                COUNT(DISTINCT p.id) as product_count
        `;

        // Add distance calculation if coordinates provided
        if (latitude && longitude) {
            sql += `,
                (6371 * acos(
                    cos(radians(?)) * cos(radians(s.latitude)) *
                    cos(radians(s.longitude) - radians(?)) +
                    sin(radians(?)) * sin(radians(s.latitude))
                )) as distance_km
            `;
        }

        sql += `
            FROM shops s
            LEFT JOIN products p ON s.id = p.shop_id AND p.is_public = 1
            WHERE s.is_public = TRUE
            AND s.subscription_status IN ('trial', 'paid')
        `;

        const params = [];

        // Add distance params if provided
        if (latitude && longitude) {
            params.push(parseFloat(latitude), parseFloat(longitude), parseFloat(latitude));
        }

        // Filter by city
        if (city) {
            sql += ` AND s.city = ?`;
            params.push(city);
        }

        // Filter by business type
        if (business_type) {
            sql += ` AND s.business_type = ?`;
            params.push(business_type);
        }

        sql += ` GROUP BY s.id`;

        // Filter by radius if coordinates provided
        if (latitude && longitude && radius) {
            sql += ` HAVING distance_km <= ?`;
            params.push(parseFloat(radius));
        }

        // Order by distance if coordinates provided
        if (latitude && longitude) {
            sql += ` ORDER BY distance_km ASC`;
        } else {
            sql += ` ORDER BY s.name ASC`;
        }

        sql += ` LIMIT 50`;

        const [shops] = await pool.query(sql, params);

        res.json({ 
            success: true, 
            count: shops.length,
            shops 
        });
    } catch (error) {
        console.error('Get public shops error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch shops' 
        });
    }
};

// Get available cities
exports.getCities = async (req, res) => {
    try {
        const [cities] = await pool.query(
            `SELECT DISTINCT city, COUNT(*) as shop_count
            FROM shops
            WHERE is_public = TRUE 
            AND city IS NOT NULL
            AND subscription_status IN ('trial', 'paid')
            GROUP BY city
            ORDER BY city ASC`
        );

        res.json({ 
            success: true, 
            cities 
        });
    } catch (error) {
        console.error('Get cities error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch cities' 
        });
    }
};

// Get product categories across all shops
exports.getCategories = async (req, res) => {
    try {
        const [categories] = await pool.query(
            `SELECT DISTINCT p.category, COUNT(*) as product_count
            FROM products p
            JOIN shops s ON p.shop_id = s.id
            WHERE s.is_public = TRUE
            AND s.subscription_status IN ('trial', 'paid')
            AND p.is_public = 1
            GROUP BY p.category
            ORDER BY p.category ASC`
        );

        res.json({ 
            success: true, 
            categories 
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch categories' 
        });
    }
};

// Like a product
exports.likeProduct = async (req, res) => {
    try {
        const { productId } = req.params;
        const { userIdentifier } = req.body; // Can be user_id, session_id, or IP

        if (!userIdentifier) {
            return res.status(400).json({
                success: false,
                message: 'User identifier is required'
            });
        }

        // Check if product exists
        const [products] = await pool.query('SELECT id FROM products WHERE id = ?', [productId]);
        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check if already liked
        const [existing] = await pool.query(
            'SELECT id FROM product_likes WHERE product_id = ? AND user_identifier = ?',
            [productId, userIdentifier]
        );

        if (existing.length > 0) {
            // Unlike (remove like)
            await pool.query(
                'DELETE FROM product_likes WHERE product_id = ? AND user_identifier = ?',
                [productId, userIdentifier]
            );

            // Update like count
            await pool.query(
                'UPDATE products SET like_count = like_count - 1 WHERE id = ? AND like_count > 0',
                [productId]
            );

            // Get updated count
            const [updated] = await pool.query('SELECT like_count FROM products WHERE id = ?', [productId]);

            return res.json({
                success: true,
                message: 'Product unliked',
                liked: false,
                likeCount: updated[0].like_count
            });
        } else {
            // Add like
            await pool.query(
                'INSERT INTO product_likes (product_id, user_identifier) VALUES (?, ?)',
                [productId, userIdentifier]
            );

            // Update like count
            await pool.query(
                'UPDATE products SET like_count = like_count + 1 WHERE id = ?',
                [productId]
            );

            // Get updated count
            const [updated] = await pool.query('SELECT like_count FROM products WHERE id = ?', [productId]);

            return res.json({
                success: true,
                message: 'Product liked',
                liked: true,
                likeCount: updated[0].like_count
            });
        }
    } catch (error) {
        console.error('Like product error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to like product'
        });
    }
};

// Get like status for multiple products
exports.getLikeStatus = async (req, res) => {
    try {
        const { productIds, userIdentifier } = req.query;

        if (!productIds || !userIdentifier) {
            return res.status(400).json({
                success: false,
                message: 'Product IDs and user identifier are required'
            });
        }

        const ids = productIds.split(',').map(id => parseInt(id));

        const [likes] = await pool.query(
            'SELECT product_id FROM product_likes WHERE product_id IN (?) AND user_identifier = ?',
            [ids, userIdentifier]
        );

        const likedProductIds = likes.map(like => like.product_id);

        res.json({
            success: true,
            likedProducts: likedProductIds
        });
    } catch (error) {
        console.error('Get like status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get like status'
        });
    }
};

module.exports = exports;


// Get all products from a specific shop
exports.getShopProducts = async (req, res) => {
    try {
        const { shopId } = req.params;
        const { category, limit = 20 } = req.query;

        let sql = `
            SELECT 
                p.id,
                p.name,
                p.category,
                p.price,
                p.description,
                p.image_url,
                p.like_count,
                s.id as shop_id,
                s.name as shop_name,
                s.logo_url as shop_logo_url,
                s.address,
                s.city,
                s.phone,
                s.latitude,
                s.longitude,
                s.opening_hours,
                i.quantity,
                CASE 
                    WHEN i.quantity > 0 THEN 'In Stock'
                    ELSE 'Out of Stock'
                END as stock_status
            FROM products p
            INNER JOIN shops s ON p.shop_id = s.id
            LEFT JOIN inventory i ON p.id = i.product_id
            WHERE s.id = ? AND s.is_public = 1 AND p.is_public = 1
        `;

        const params = [shopId];

        if (category) {
            sql += ' AND p.category = ?';
            params.push(category);
        }

        sql += ' ORDER BY p.created_at DESC LIMIT ?';
        params.push(parseInt(limit));

        const [products] = await pool.query(sql, params);

        res.json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        console.error('Get shop products error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch shop products'
        });
    }
};
