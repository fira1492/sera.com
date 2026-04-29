'use client';

import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { 
    Search, MapPin, Phone, Store, Navigation, Loader2, Grid, List, 
    Heart, Share2, Clock, SlidersHorizontal, ChevronDown, ArrowLeft, 
    Package, Filter, X, TrendingUp 
} from 'lucide-react';

export default function PublicSearchPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState([]);
    const [shops, setShops] = useState([]);
    const [cities, setCities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState('products');
    const [layoutMode, setLayoutMode] = useState('grid');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [userLocation, setUserLocation] = useState(null);
    const [radius, setRadius] = useState(10);
    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState('relevance');
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [recentSearches, setRecentSearches] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedShop, setSelectedShop] = useState(null);
    const [shopProducts, setShopProducts] = useState([]);

    const API_URL = 'https://sera-inventory.com/api';

    useEffect(() => {
        loadCities();
        loadCategories();
        loadRecentSearches();
        loadFavorites();
    }, []);

    const loadRecentSearches = () => {
        const saved = localStorage.getItem('recentSearches');
        if (saved) setRecentSearches(JSON.parse(saved));
    };

    const saveRecentSearch = (query) => {
        if (!query) return;
        const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
        setRecentSearches(updated);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
    };

    // Get or create a unique user identifier for anonymous users
    const getUserIdentifier = () => {
        let identifier = localStorage.getItem('userIdentifier');
        if (!identifier) {
            identifier = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            localStorage.setItem('userIdentifier', identifier);
        }
        return identifier;
    };

    const loadFavorites = () => {
        const saved = localStorage.getItem('favorites');
        if (saved) setFavorites(JSON.parse(saved));
    };

    const toggleFavorite = async (productId) => {
        try {
            const userIdentifier = getUserIdentifier();
            
            // Optimistic update
            const wasLiked = favorites.includes(productId);
            const updated = wasLiked
                ? favorites.filter(id => id !== productId)
                : [...favorites, productId];
            setFavorites(updated);
            localStorage.setItem('favorites', JSON.stringify(updated));

            // Update like count in products list
            setProducts(prevProducts => 
                prevProducts.map(p => 
                    p.id === productId 
                        ? { ...p, like_count: wasLiked ? p.like_count - 1 : p.like_count + 1 }
                        : p
                )
            );

            // Update like count in shop products list
            setShopProducts(prevProducts => 
                prevProducts.map(p => 
                    p.id === productId 
                        ? { ...p, like_count: wasLiked ? p.like_count - 1 : p.like_count + 1 }
                        : p
                )
            );

            // Call backend API
            const response = await axios.post(
                `${API_URL}/public/products/${productId}/like`,
                { userIdentifier }
            );

            if (!response.data.success) {
                // Revert on failure
                setFavorites(wasLiked ? [...favorites, productId] : favorites.filter(id => id !== productId));
                localStorage.setItem('favorites', JSON.stringify(wasLiked ? [...favorites, productId] : favorites.filter(id => id !== productId)));
                
                // Revert like count
                setProducts(prevProducts => 
                    prevProducts.map(p => 
                        p.id === productId 
                            ? { ...p, like_count: wasLiked ? p.like_count + 1 : p.like_count - 1 }
                            : p
                    )
                );
                setShopProducts(prevProducts => 
                    prevProducts.map(p => 
                        p.id === productId 
                            ? { ...p, like_count: wasLiked ? p.like_count + 1 : p.like_count - 1 }
                            : p
                    )
                );
            }
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
            // Revert on error
            const wasLiked = !favorites.includes(productId);
            setFavorites(wasLiked ? [...favorites, productId] : favorites.filter(id => id !== productId));
            localStorage.setItem('favorites', JSON.stringify(wasLiked ? [...favorites, productId] : favorites.filter(id => id !== productId)));
        }
    };

    const getUserLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (error) => console.error('Location error:', error)
            );
        }
    };

    const loadCities = async () => {
        try {
            const response = await axios.get(`${API_URL}/public/cities`);
            if (response.data.success) setCities(response.data.cities);
        } catch (error) {
            console.error('Failed to load cities:', error);
        }
    };

    const loadCategories = async () => {
        try {
            const response = await axios.get(`${API_URL}/public/categories`);
            if (response.data.success) setCategories(response.data.categories);
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    };

    const loadLikeStatus = async (productIds) => {
        try {
            const userIdentifier = getUserIdentifier();
            const response = await axios.get(`${API_URL}/public/products/like-status`, {
                params: {
                    productIds: productIds.join(','),
                    userIdentifier
                }
            });
            if (response.data.success) {
                setFavorites(response.data.likedProducts);
                localStorage.setItem('favorites', JSON.stringify(response.data.likedProducts));
            }
        } catch (error) {
            console.error('Failed to load like status:', error);
        }
    };

    const searchProducts = async () => {
        if (!searchQuery && !selectedCategory) return;
        setLoading(true);
        saveRecentSearch(searchQuery);
        try {
            const params = {
                query: searchQuery,
                category: selectedCategory,
                city: selectedCity,
                ...(userLocation && {
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude,
                    radius: radius
                })
            };
            const response = await axios.get(`${API_URL}/public/search`, { params });
            if (response.data.success) {
                setProducts(response.data.products);
                setViewMode('products');
                
                // Load like status for the products
                const productIds = response.data.products.map(p => p.id);
                if (productIds.length > 0) {
                    loadLikeStatus(productIds);
                }
            }
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setLoading(false);
        }
    };


    const loadShopProducts = async (shopId, shopName = null) => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/public/shops/${shopId}/products`);
            if (response.data.success) {
                setShopProducts(response.data.products);
                setSelectedShop({ id: shopId, name: shopName || response.data.products[0]?.shop_name });
                setViewMode('shop-products');
                
                // Load like status for the shop products
                const productIds = response.data.products.map(p => p.id);
                if (productIds.length > 0) {
                    loadLikeStatus(productIds);
                }
            }
        } catch (error) {
            console.error('Failed to load shop products:', error);
        } finally {
            setLoading(false);
        }
    };

    const sortedProducts = useMemo(() => {
        let filtered = [...products];
        if (priceRange.min) filtered = filtered.filter(p => p.price >= parseFloat(priceRange.min));
        if (priceRange.max) filtered = filtered.filter(p => p.price <= parseFloat(priceRange.max));
        
        switch (sortBy) {
            case 'price_low': filtered.sort((a, b) => a.price - b.price); break;
            case 'price_high': filtered.sort((a, b) => b.price - a.price); break;
            case 'distance': filtered.sort((a, b) => (a.distance_km || 999) - (b.distance_km || 999)); break;
            case 'name': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
        }
        return filtered;
    }, [products, sortBy, priceRange]);

    const shareProduct = async (product) => {
        const text = `Check out ${product.name} at ${product.shop_name} for ${product.price} ETB!`;
        if (navigator.share) {
            try {
                await navigator.share({ title: product.name, text });
            } catch (err) {
                console.log('Share cancelled');
            }
        } else {
            navigator.clipboard.writeText(text);
            alert('Link copied to clipboard!');
        }
    };

    const loadShops = async () => {
        setLoading(true);
        try {
            const params = {
                city: selectedCity,
                ...(userLocation && {
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude,
                    radius: radius
                })
            };
            const response = await axios.get(`${API_URL}/public/shops`, { params });
            if (response.data.success) {
                setShops(response.data.shops);
                setViewMode('shops');
            }
        } catch (error) {
            console.error('Failed to load shops:', error);
        } finally {
            setLoading(false);
        }
    };

    const openMap = (latitude, longitude) => {
        window.open(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`, '_blank');
    };


    const ProductCard = ({ product, showShopButton = true }) => (
        <div className={`bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:scale-105 ${layoutMode === 'list' ? 'flex' : ''}`}>
            <div className={`${layoutMode === 'list' ? 'w-48 h-48' : 'w-full h-48'} bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden`}>
                {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="text-slate-400 text-center">
                        <Package className="w-16 h-16 mx-auto mb-2" />
                        <p className="text-sm font-medium">No Image</p>
                    </div>
                )}
            </div>
            
            <div className="p-5 flex-1">
                <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-xl text-slate-900 flex-1">{product.name}</h3>
                    <div className="flex gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(product.id);
                            }}
                            className={`p-2 rounded-lg transition ${favorites.includes(product.id) ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600 hover:bg-red-50'}`}
                        >
                            <Heart size={18} fill={favorites.includes(product.id) ? 'currentColor' : 'none'} />
                        </button>
                        <button onClick={() => shareProduct(product)} className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-indigo-50 transition">
                            <Share2 size={18} />
                        </button>
                    </div>
                </div>
                
                <p className="text-slate-600 text-sm mb-3 bg-slate-100 inline-block px-3 py-1 rounded-full font-medium">{product.category}</p>
                <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-3">
                    {product.price} <span className="text-lg">ETB</span>
                </p>
                
                <div className="flex items-center gap-3 mb-4">
                    <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold ${product.stock_status === 'In Stock' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {product.stock_status}
                    </div>
                    {product.like_count > 0 && (
                        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-pink-100 text-pink-700">
                            <Heart size={14} className="fill-pink-500" />
                            {product.like_count}
                        </div>
                    )}
                </div>

                <div className="border-t border-slate-200 pt-4 mt-4 space-y-2">
                    <div className="flex items-center gap-2">
                        {product.shop_logo_url ? (
                            <img 
                                src={product.shop_logo_url} 
                                alt={product.shop_name}
                                className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextElementSibling.style.display = 'flex';
                                }}
                            />
                        ) : null}
                        <div className={`w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center ${product.shop_logo_url ? 'hidden' : 'flex'}`}>
                            <Store size={16} className="text-indigo-600" />
                        </div>
                        <p className="font-bold text-slate-900 flex-1">
                            {product.shop_name}
                        </p>
                    </div>
                    {product.address && (
                        <p className="text-sm text-slate-600 flex items-start gap-2">
                            <MapPin size={14} className="mt-1 flex-shrink-0 text-slate-400" />
                            <span>{product.address}, {product.city}</span>
                        </p>
                    )}
                    {product.phone && (
                        <p className="text-sm text-slate-600 flex items-center gap-2">
                            <Phone size={14} className="text-slate-400" />
                            <a href={`tel:${product.phone}`} className="hover:text-indigo-600 font-medium">{product.phone}</a>
                        </p>
                    )}
                    {product.distance_km && (
                        <p className="text-sm font-bold text-indigo-600 bg-indigo-50 inline-block px-3 py-1 rounded-full">
                            📍 {product.distance_km.toFixed(1)} km away
                        </p>
                    )}
                    {showShopButton && product.shop_id && (
                        <button
                            onClick={() => loadShopProducts(product.shop_id, product.shop_name)}
                            className="w-full mt-2 px-4 py-2 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200 transition flex items-center justify-center gap-2 font-semibold"
                        >
                            <Store size={16} />
                            View Shop & More Products
                        </button>
                    )}
                    {(product.latitude && product.longitude) || product.address ? (
                        <button
                            onClick={() => {
                                if (product.latitude && product.longitude) {
                                    openMap(product.latitude, product.longitude);
                                } else if (product.address) {
                                    const query = encodeURIComponent(`${product.address}, ${product.city}`);
                                    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                                }
                            }}
                            className="w-full mt-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition flex items-center justify-center gap-2 font-bold transform hover:scale-105"
                        >
                            <MapPin size={16} />
                            Get Directions
                        </button>
                    ) : null}
                </div>
            </div>
        </div>
    );


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-12 md:py-16 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-black opacity-10"></div>
                <div className="container mx-auto px-4 relative z-10">
                    <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition">
                        <ArrowLeft size={20} />
                        <span className="text-sm font-semibold">Back to Home</span>
                    </Link>
                    <h1 className="text-4xl md:text-5xl font-black mb-3">Find Products Near You</h1>
                    <p className="text-indigo-100 text-base md:text-lg">Discover local shops and products in your area</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-6 md:py-8">
                {/* Search Bar */}
                <div className="bg-white rounded-2xl shadow-2xl p-4 md:p-6 mb-6 border border-slate-200">
                    <div className="flex flex-col md:flex-row gap-3 md:gap-4 mb-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-4 text-slate-400" size={20} />
                            <input
                                id="search-query"
                                name="search-query"
                                type="text"
                                placeholder="Search for products..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSuggestions(e.target.value.length > 0);
                                }}
                                onKeyPress={(e) => e.key === 'Enter' && searchProducts()}
                                onFocus={() => setShowSuggestions(searchQuery.length > 0)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                className="w-full pl-12 pr-4 py-3 md:py-4 border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 text-base md:text-lg bg-white text-slate-900 placeholder-slate-400"
                            />
                            
                            {showSuggestions && recentSearches.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 z-50">
                                    <div className="p-3 bg-slate-50 border-b flex items-center gap-2 text-sm font-semibold text-slate-600">
                                        <Clock size={14} />
                                        Recent Searches
                                    </div>
                                    {recentSearches.map((search, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                setSearchQuery(search);
                                                searchProducts();
                                            }}
                                            className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition flex items-center gap-2"
                                        >
                                            <Search size={14} className="text-slate-400" />
                                            {search}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={searchProducts}
                            disabled={loading}
                            className="px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-xl transition disabled:opacity-50 font-bold flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
                            <span className="hidden sm:inline">{loading ? 'Searching...' : 'Search'}</span>
                        </button>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="px-4 md:px-6 py-3 md:py-4 border-2 border-slate-300 rounded-xl hover:bg-slate-50 transition flex items-center justify-center gap-2 font-semibold bg-white text-slate-900"
                        >
                            <SlidersHorizontal size={20} />
                            <span className="hidden sm:inline">Filters</span>
                            <ChevronDown size={16} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                        </button>
                    </div>


                    {/* Filters */}
                    {showFilters && (
                        <div className="space-y-4 pt-4 border-t border-slate-200">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                                <select
                                    id="category-filter"
                                    name="category"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="px-4 py-3 border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium bg-white text-slate-900"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((cat) => (
                                        <option key={cat.category} value={cat.category}>
                                            {cat.category} ({cat.product_count})
                                        </option>
                                    ))}
                                </select>

                                <select
                                    id="city-filter"
                                    name="city"
                                    value={selectedCity}
                                    onChange={(e) => setSelectedCity(e.target.value)}
                                    className="px-4 py-3 border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium bg-white text-slate-900"
                                >
                                    <option value="">All Cities</option>
                                    {cities.map((city) => (
                                        <option key={city.city} value={city.city}>
                                            {city.city} ({city.shop_count} shops)
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={getUserLocation}
                                    className={`flex items-center justify-center gap-2 px-4 py-3 border-2 rounded-xl transition font-semibold ${userLocation ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-300 hover:bg-slate-50'}`}
                                >
                                    <Navigation size={16} />
                                    <span className="hidden sm:inline">{userLocation ? 'Location Set ✓' : 'Use My Location'}</span>
                                    <span className="sm:hidden">📍</span>
                                </button>

                                <button
                                    onClick={loadShops}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition font-semibold"
                                >
                                    <Store size={16} />
                                    <span className="hidden sm:inline">Browse Shops</span>
                                    <span className="sm:hidden">Shops</span>
                                </button>
                            </div>

                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 bg-slate-50 p-4 rounded-xl">
                                <label htmlFor="price-min" className="text-sm font-bold text-slate-900">Price Range (ETB):</label>
                                <input
                                    id="price-min"
                                    name="price-min"
                                    type="number"
                                    placeholder="Min"
                                    value={priceRange.min}
                                    onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                                    className="px-4 py-2 border-2 border-slate-300 rounded-lg w-full sm:w-32 focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 placeholder-slate-400"
                                />
                                <span className="hidden sm:inline text-slate-600 font-bold">-</span>
                                <input
                                    id="price-max"
                                    name="price-max"
                                    type="number"
                                    placeholder="Max"
                                    value={priceRange.max}
                                    onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                                    className="px-4 py-2 border-2 border-slate-300 rounded-lg w-full sm:w-32 focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 placeholder-slate-400"
                                />
                            </div>
                        </div>
                    )}

                    {userLocation && (
                        <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                                <label htmlFor="search-radius" className="text-sm font-bold text-indigo-900">Search Radius:</label>
                                <input
                                    id="search-radius"
                                    name="radius"
                                    type="range"
                                    min="1"
                                    max="50"
                                    value={radius}
                                    onChange={(e) => setRadius(e.target.value)}
                                    className="flex-1 w-full"
                                />
                                <span className="text-sm font-black text-indigo-600 bg-white px-4 py-2 rounded-lg shadow">{radius} km</span>
                            </div>
                        </div>
                    )}
                </div>


                {/* Results Header */}
                {viewMode === 'products' && sortedProducts.length > 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 md:px-4 py-2 rounded-lg shadow-lg text-base md:text-xl">
                                {sortedProducts.length}
                            </span>
                            <span className="text-base md:text-2xl">Products Found</span>
                        </h2>
                        
                        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                            <select
                                id="sort-by"
                                name="sort"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-3 md:px-4 py-2 border-2 border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium text-sm md:text-base flex-1 sm:flex-none bg-white text-slate-900"
                            >
                                <option value="relevance">Sort: Relevance</option>
                                <option value="price_low">Price: Low to High</option>
                                <option value="price_high">Price: High to Low</option>
                                <option value="distance">Distance: Nearest</option>
                                <option value="name">Name: A-Z</option>
                            </select>

                            <div className="flex gap-2 border-2 border-slate-300 rounded-lg p-1">
                                <button
                                    onClick={() => setLayoutMode('grid')}
                                    className={`p-2 rounded transition ${layoutMode === 'grid' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100'}`}
                                >
                                    <Grid size={18} />
                                </button>
                                <button
                                    onClick={() => setLayoutMode('list')}
                                    className={`p-2 rounded transition ${layoutMode === 'list' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100'}`}
                                >
                                    <List size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Products Grid/List */}
                {viewMode === 'products' && sortedProducts.length > 0 && (
                    <div className={layoutMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6' : 'space-y-4'}>
                        {sortedProducts.map((product) => (
                            <ProductCard key={product.id} product={product} showShopButton={true} />
                        ))}
                    </div>
                )}

                {/* Shop Products View */}
                {viewMode === 'shop-products' && shopProducts.length > 0 && (
                    <div>
                        <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6">
                            <button
                                onClick={() => setViewMode('products')}
                                className="mb-4 px-4 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 transition flex items-center gap-2 font-semibold"
                            >
                                <ArrowLeft size={18} />
                                Back to Search
                            </button>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
                                <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <Store size={24} className="text-white md:w-8 md:h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl md:text-3xl font-bold">
                                        {selectedShop?.name || shopProducts[0]?.shop_name}
                                    </h2>
                                    <p className="text-slate-600 flex items-center gap-2 text-sm md:text-base">
                                        <Package size={16} />
                                        {shopProducts.length} products available
                                    </p>
                                </div>
                            </div>
                            
                            {shopProducts[0] && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 mt-4 p-3 md:p-4 bg-slate-50 rounded-lg text-sm md:text-base">
                                    {shopProducts[0].address && (
                                        <div className="flex items-start gap-2">
                                            <MapPin size={16} className="text-indigo-600 mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold">Address</p>
                                                <p className="text-slate-600">{shopProducts[0].address}, {shopProducts[0].city}</p>
                                            </div>
                                        </div>
                                    )}
                                    {shopProducts[0].phone && (
                                        <div className="flex items-start gap-2">
                                            <Phone size={16} className="text-indigo-600 mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold">Phone</p>
                                                <a href={`tel:${shopProducts[0].phone}`} className="text-indigo-600 hover:underline">{shopProducts[0].phone}</a>
                                            </div>
                                        </div>
                                    )}
                                    {shopProducts[0].opening_hours && (
                                        <div className="flex items-start gap-2">
                                            <Clock size={16} className="text-indigo-600 mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold">Hours</p>
                                                <p className="text-slate-600 whitespace-pre-line">{shopProducts[0].opening_hours}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {shopProducts.map((product) => (
                                <ProductCard key={product.id} product={product} showShopButton={false} />
                            ))}
                        </div>
                    </div>
                )}


                {/* Shops Grid */}
                {viewMode === 'shops' && shops.length > 0 && (
                    <div>
                        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
                            <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 md:px-4 py-2 rounded-lg shadow-lg">
                                    {shops.length}
                                </span>
                                Shops Found
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {shops.map((shop) => (
                                <div 
                                    key={shop.id}
                                    onClick={() => loadShopProducts(shop.id, shop.name)}
                                    className="cursor-pointer bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:scale-105"
                                >
                                    <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-6 md:p-8 text-white">
                                        <div className="flex items-center justify-center mb-4">
                                            {shop.logo_url ? (
                                                <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-full overflow-hidden">
                                                    <img 
                                                        src={shop.logo_url} 
                                                        alt={shop.name}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-8 h-8 md:w-10 md:h-10 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg></div>';
                                                        }}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-full flex items-center justify-center">
                                                    <Store size={32} className="text-indigo-600 md:w-10 md:h-10" />
                                                </div>
                                            )}
                                        </div>
                                        <h3 className="text-xl md:text-2xl font-bold text-center">{shop.name}</h3>
                                    </div>
                                    
                                    <div className="p-4 md:p-5 space-y-3 text-sm md:text-base">
                                        {shop.address && (
                                            <p className="text-slate-600 flex items-start gap-2">
                                                <MapPin size={14} className="mt-1 flex-shrink-0 text-slate-400" />
                                                <span>{shop.address}, {shop.city}</span>
                                            </p>
                                        )}
                                        {shop.phone && (
                                            <p className="text-slate-600 flex items-center gap-2">
                                                <Phone size={14} className="text-slate-400" />
                                                <a href={`tel:${shop.phone}`} className="hover:text-indigo-600 font-medium" onClick={(e) => e.stopPropagation()}>{shop.phone}</a>
                                            </p>
                                        )}
                                        {shop.product_count > 0 && (
                                            <div className="pt-3 border-t border-slate-200">
                                                <p className="text-sm font-bold text-indigo-600 flex items-center gap-2">
                                                    <Package size={14} />
                                                    {shop.product_count} products available
                                                </p>
                                            </div>
                                        )}
                                        {shop.distance_km && (
                                            <p className="text-sm font-bold text-indigo-600 bg-indigo-50 inline-block px-3 py-1 rounded-full">
                                                📍 {shop.distance_km.toFixed(1)} km away
                                            </p>
                                        )}
                                        <button className="w-full mt-2 px-4 py-3 bg-slate-100 text-slate-900 rounded-xl hover:bg-slate-200 transition flex items-center justify-center gap-2 font-bold">
                                            <Store size={16} />
                                            View Products
                                        </button>
                                        {(shop.latitude && shop.longitude) || shop.address ? (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (shop.latitude && shop.longitude) {
                                                        openMap(shop.latitude, shop.longitude);
                                                    } else if (shop.address) {
                                                        const query = encodeURIComponent(`${shop.address}, ${shop.city}`);
                                                        window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                                                    }
                                                }}
                                                className="w-full mt-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition flex items-center justify-center gap-2 font-bold transform hover:scale-105"
                                            >
                                                <MapPin size={16} />
                                                Get Directions
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* No Results */}
                {!loading && viewMode === 'products' && sortedProducts.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 text-center">
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search size={40} className="text-slate-400 md:w-12 md:h-12" />
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold mb-2">No products found</h3>
                        <p className="text-slate-600 mb-6 text-sm md:text-base">Try adjusting your search or filters</p>
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('');
                                setSelectedCity('');
                                setPriceRange({ min: '', max: '' });
                            }}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
