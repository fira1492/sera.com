'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import {
    Package,
    DollarSign,
    TrendingUp,
    AlertTriangle,
    LogOut,
    Plus,
    Edit,
    Trash2,
    ShoppingCart,
    Users,
    CreditCard,
    Send,
    Search,
    Sun,
    Moon,
    Languages,
    ChevronDown,
    Megaphone,
    Menu,
    X,
    FileText,
    TrendingDown,
    Clock,
    RotateCcw,
    Store,
    Check,
    Settings
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSettings } from '@/context/SettingsContext';

export default function ShopDashboard() {
    const { user, loading: authLoading, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const [stats, setStats] = useState({ dailyRevenue: [], monthlyRevenue: 0, topProducts: [], totalSales: 0, todayRevenue: 0, todayOrders: 0, todayProfit: 0 });
    const [products, setProducts] = useState([]);
    const [lowStock, setLowStock] = useState([]);
    const [expiredStock, setExpiredStock] = useState([]);
    const [staff, setStaff] = useState([]);
    const [broadcasts, setBroadcasts] = useState([]);
    const [shopSubscription, setShopSubscription] = useState(null);
    const [inventoryForecast, setInventoryForecast] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showAddStaff, setShowAddStaff] = useState(false);
    const [showBroadcasts, setShowBroadcasts] = useState(false);
    const [hasUnreadBroadcasts, setHasUnreadBroadcasts] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [showCreateShop, setShowCreateShop] = useState(false);
    const [createShopForm, setCreateShopForm] = useState({ name: '', business_type: 'shop' });
    const [productForm, setProductForm] = useState({
        name: '',
        category: '',
        price: '',
        purchase_price: '',
        supplier: '',
        barcode: '',
        description: '',
        quantity: '',
        low_stock_threshold: '10',
        expiry_date: '',
        image_url: ''
    });
    const [staffForm, setStaffForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Cashier',
    });
    const [filters, setFilters] = useState({
        category: '',
        stock: 'all',
        maxPrice: 10000000,
        supplier: ''
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [userShops, setUserShops] = useState([]);
    const [showShopSwitcher, setShowShopSwitcher] = useState(false);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login');
                return;
            }

            // Redirect Admins and Agents to their respective dashboards if they land here
            if (user.role === 'Admin') {
                router.push('/admin');
                return;
            }
            if (user.role === 'Agent') {
                router.push('/agent');
                return;
            }

            fetchData();
            fetchInventoryForecast();
            if (user.role === 'Shop Owner') {
                fetchUserShops();
            }
        }
    }, [user, authLoading, router]);

    const fetchData = async () => {
        try {
            // Use single optimized endpoint
            const response = await api.get('/dashboard/data');
            const { products, lowStock, analytics, staff, shop, broadcasts, expiredStock } = response.data.data;

            setProducts(products || []);
            setLowStock(lowStock || []);
            setExpiredStock(expiredStock || []);
            setStats(analytics || { dailyRevenue: [], monthlyRevenue: 0, topProducts: [], totalSales: 0, todayRevenue: 0, todayOrders: 0, todayProfit: 0 });
            setBroadcasts(broadcasts || []);

            // Check if there are new broadcasts
            if (broadcasts && broadcasts.length > 0) {
                const lastSeenId = localStorage.getItem('last_seen_broadcast_id');
                const latestBroadcastId = broadcasts[0].id.toString();
                // Only show badge if there's a NEW broadcast (higher ID than last seen)
                if (!lastSeenId || parseInt(latestBroadcastId) > parseInt(lastSeenId)) {
                    setHasUnreadBroadcasts(true);
                } else {
                    setHasUnreadBroadcasts(false);
                }
            } else {
                setHasUnreadBroadcasts(false);
            }

            if (user.role === 'Shop Owner' || user.role === 'Admin') {
                setStaff(staff || []);
            }
            setShopSubscription(shop || null);
            setLoading(false);

            // Show any specific backend errors (e.g. missing columns)
            if (response.data.errors && response.data.errors.length > 0) {
                console.error("Backend Reports Errors:", response.data.errors);
                toast.error(`DB Error: ${response.data.errors[0].error}`);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
            if (error.response?.status === 402 && user?.role === 'Shop Owner') {
                toast.error('Your subscription has expired. Please renew to continue.');
            } else if (error.response?.status !== 402) {
                toast.error(error.response?.data?.details || 'Failed to load dashboard data');
            }
            setLoading(false);
        }
    };

    const fetchInventoryForecast = async () => {
        try {
            const response = await api.get('/shop/inventory-forecast');
            setInventoryForecast(response.data.forecasts || []);
        } catch (error) {
            console.error('Error fetching forecast:', error);
        }
    };

    const fetchUserShops = async () => {
        try {
            const response = await api.get('/shop/my-shops');
            setUserShops(response.data.shops || []);
        } catch (error) {
            console.error('Error fetching shops:', error);
        }
    };

    // Record broadcast views when modal opens
    const recordBroadcastViews = async (broadcastList) => {
        if (!broadcastList || broadcastList.length === 0) return;

        // Record view for each broadcast (will be ignored if already viewed)
        for (const bc of broadcastList) {
            try {
                console.log(`Recording view for broadcast: ${bc.id}`);
                await api.post(`/dashboard/broadcast/${bc.id}/view`);
                console.log('View recorded successfully');
            } catch (error) {
                console.warn('Failed to record view:', error.message); // Warn instead of silent
            }
        }
    };

    const switchShop = async (shopId) => {
        try {
            await api.post('/shop/switch', { shopId });
            toast.success('Switched to shop');
            window.location.reload();
        } catch (error) {
            toast.error('Failed to switch shop');
        }
    };

    const handleCreateShop = () => {
        setShowCreateShop(true);
    };

    const submitCreateShop = async (e) => {
        e.preventDefault();
        try {
            await api.post('/shop/create', createShopForm);
            toast.success('Shop created successfully!');
            window.location.reload();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create shop');
        }
    };

    const openBroadcasts = () => {
        setShowBroadcasts(true);
        setHasUnreadBroadcasts(false);
        if (broadcasts.length > 0) {
            localStorage.setItem('last_seen_broadcast_id', broadcasts[0].id.toString());
            recordBroadcastViews(broadcasts);
        }
    };

    const [showUpsell, setShowUpsell] = useState(false);
    const [upsellMessage, setUpsellMessage] = useState('');

    const handleOpenAddProduct = () => {
        const isPaid = shopSubscription?.subscription_status === 'paid' || shopSubscription?.subscription_status === 'trial';
        const plan = shopSubscription?.subscription_plan || 'free';

        // Free check
        if (!isPaid && products.length >= 50) {
            setUpsellMessage('You have reached the Free limit of 50 products. Upgrade to Pro or Enterprise for more!');
            setShowUpsell(true);
            return;
        }

        // Pro check
        if (plan === 'pro' && products.length >= 200) {
            setUpsellMessage('You have reached the Pro limit of 200 products. Upgrade to Enterprise for unlimited access!');
            setShowUpsell(true);
            return;
        }

        resetProductForm();
        setEditProduct(null);
        setShowAddProduct(true);
    };

    const handleOpenAddStaff = () => {
        const isPaid = shopSubscription?.subscription_status === 'paid' || shopSubscription?.subscription_status === 'trial';
        const plan = shopSubscription?.subscription_plan || 'free';

        // Free check
        if (!isPaid && staff.length >= 1) {
            setUpsellMessage('You have reached the Free limit of 1 staff member. Upgrade to Pro or Enterprise for more!');
            setShowUpsell(true);
            return;
        }

        // Pro check
        if (plan === 'pro' && staff.length >= 2) {
            setUpsellMessage('You have reached the Pro limit of 2 staff members. Upgrade to Enterprise for unlimited access!');
            setShowUpsell(true);
            return;
        }

        setShowAddStaff(true);
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editProduct) {
                await api.put(`/products/${editProduct.id}`, productForm);
                toast.success('Product updated successfully');
            } else {
                await api.post('/products', productForm);
                toast.success('Product added successfully');
            }
            setShowAddProduct(false);
            setEditProduct(null);
            resetProductForm();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save product');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            await api.delete(`/products/${id}`);
            toast.success('Product deleted successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed to delete product');
        }
    };

    const handleAddStaff = async (e) => {
        e.preventDefault();
        try {
            await api.post('/shop/staff', staffForm);
            toast.success('Staff member added successfully');
            setShowAddStaff(false);
            setStaffForm({ name: '', email: '', password: '', role: 'Cashier' });
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add staff');
        }
    };

    const handleToggleStaffStatus = async (staffId, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'banned' : 'active';
        if (!confirm(`Are you sure you want to ${newStatus} this staff member?`)) return;

        try {
            await api.put(`/shop/staff/${staffId}/status`, { status: newStatus });
            toast.success(`Staff member ${newStatus === 'active' ? 'activated' : 'banned'} successfully`);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
        }
    };

    const handleDeleteStaff = async (staffId) => {
        if (!confirm('Are you sure you want to permanently remove this staff member? This action cannot be undone.')) return;

        try {
            await api.delete(`/shop/staff/${staffId}`);
            toast.success('Staff member removed successfully');
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete staff member');
        }
    };

    const openEditProduct = (product) => {
        setEditProduct(product);

        // Format date for type="date" input (YYYY-MM-DD)
        let formattedExpiry = '';
        if (product.expiry_date) {
            formattedExpiry = new Date(product.expiry_date).toISOString().split('T')[0];
        }

        setProductForm({
            name: product.name,
            category: product.category,
            price: product.price,
            purchase_price: product.purchase_price || '',
            supplier: product.supplier || '',
            barcode: product.barcode || '',
            description: product.description || '',
            quantity: product.quantity || 0,
            low_stock_threshold: product.low_stock_threshold || 10,
            expiry_date: formattedExpiry,
            image_url: product.image_url || ''
        });
        setShowAddProduct(true);
    };

    const resetProductForm = () => {
        setProductForm({
            name: '',
            category: '',
            price: '',
            purchase_price: '',
            supplier: '',
            barcode: '',
            description: '',
            quantity: '',
            low_stock_threshold: '10',
            expiry_date: '',
            image_url: ''
        });
    };

    const calculateSubscriptionStatus = () => {
        if (!shopSubscription || user.role !== 'Shop Owner') return null;

        const status = shopSubscription.subscription_status;

        // Calculate days remaining
        if (shopSubscription.subscription_expiry) {
            const expiryDate = new Date(shopSubscription.subscription_expiry);
            const today = new Date();
            const daysRemaining = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

            return {
                status,
                daysRemaining,
                expiryDate,
                showBanner: status === 'trial' || status === 'expired' || ((status === 'paid' || status === 'active') && daysRemaining <= 7)
            };
        }

        return { status, showBanner: status === 'expired' };
    };

    const subscriptionInfo = user ? calculateSubscriptionStatus() : null;

    if (!mounted || loading || !user) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'} selection:bg-indigo-500/30 overflow-x-hidden`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[80px] animate-float will-change-transform" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[80px] animate-float-slow will-change-transform delay-700" />
            </div>

            {/* Sidebar Desktop */}
            <aside className={`fixed top-0 left-0 h-full z-50 transition-all duration-500 transform hidden lg:flex flex-col border-r shadow-2xl ${isSidebarCollapsed ? 'w-20' : 'w-64'} ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-[#030712] border-white/10'}`}>
                <div className={`p-6 flex flex-col h-full ${isSidebarCollapsed ? 'items-center' : ''}`}>
                    <div className="flex items-center justify-between mb-8 w-full">
                        {!isSidebarCollapsed && (
                            <div className="flex items-center gap-3">
                                {shopSubscription?.logo_url ? (
                                    <img
                                        src={shopSubscription.logo_url}
                                        alt="Shop Logo"
                                        className="h-8 w-auto max-w-[120px] object-contain rounded-lg"
                                    />
                                ) : (
                                    <h1 className={`text-xl font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent'}`}>
                                        SERA
                                    </h1>
                                )}
                            </div>
                        )}
                        <button
                            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                            className={`p-2 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-indigo-300'}`}
                        >
                            {isSidebarCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
                        </button>
                    </div>

                    <nav className="space-y-1 flex-1 overflow-y-auto pr-2 w-full" style={{scrollbarWidth: 'thin', scrollbarColor: theme === 'light' ? '#cbd5e1 #f1f5f9' : '#4b5563 #1e293b'}}>
                        {/* Shop Switcher */}
                        {user?.role === 'Shop Owner' && (
                            <div className="mb-6 px-2">
                                {!isSidebarCollapsed && <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Your Shops</div>}
                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={() => setShowShopSwitcher(!showShopSwitcher)}
                                        className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${theme === 'light' ? 'bg-white border-slate-200 hover:bg-slate-50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                    >
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-black shrink-0">
                                                {shopSubscription?.name?.charAt(0) || 'S'}
                                            </div>
                                            {!isSidebarCollapsed && <span className="font-bold text-sm truncate">{shopSubscription?.name}</span>}
                                        </div>
                                        {!isSidebarCollapsed && <ChevronDown className={`w-4 h-4 transition-transform ${showShopSwitcher ? 'rotate-180' : ''}`} />}
                                    </button>

                                    {showShopSwitcher && (
                                        <div className={`p-2 rounded-xl border mt-1 space-y-1 ${theme === 'light' ? 'bg-white border-slate-200 shadow-xl' : 'bg-slate-900 border-white/10 shadow-2xl'}`}>
                                            {userShops.map(s => (
                                                <button
                                                    key={s.id}
                                                    onClick={() => switchShop(s.id)}
                                                    className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-all ${s.id === user?.shop_id ? (theme === 'light' ? 'bg-indigo-50 text-indigo-600' : 'bg-indigo-500/20 text-indigo-400') : (theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5')}`}
                                                >
                                                    <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black ${s.id === user?.shop_id ? 'bg-indigo-500 text-white' : 'bg-slate-500/20'}`}>
                                                        {s.name.charAt(0)}
                                                    </div>
                                                    <span className="text-xs font-bold truncate">{s.name}</span>
                                                </button>
                                            ))}
                                            <button
                                                onClick={handleCreateShop}
                                                className="w-full flex items-center gap-3 p-2 rounded-lg text-left hover:bg-emerald-500/10 text-emerald-500 transition-all border border-dashed border-emerald-500/30 mt-2"
                                            >
                                                <Plus className="w-4 h-4 ml-1" />
                                                <span className="text-xs font-bold">Add New Shop</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        {!isSidebarCollapsed && <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 px-2">Core Actions</div>}
                        <SidebarLink icon={ShoppingCart} label={t('pos')} onClick={() => router.push('/pos')} active variant="purple" collapsed={isSidebarCollapsed} />
                        <SidebarLink icon={Plus} label={t('add_product')} onClick={handleOpenAddProduct} variant="indigo" collapsed={isSidebarCollapsed} />
                        <SidebarLink icon={RotateCcw} label="Returns" onClick={() => router.push('/returns')} variant="emerald" collapsed={isSidebarCollapsed} />
                        <SidebarLink icon={FileText} label={t('sales_history')} onClick={() => router.push('/sales')} collapsed={isSidebarCollapsed} />
                        <SidebarLink icon={TrendingUp} label="Profit Analytics" onClick={() => router.push('/analytics')} variant="indigo" collapsed={isSidebarCollapsed} />
                        <SidebarLink icon={Megaphone} label="Announcements" onClick={openBroadcasts} hasBadge={hasUnreadBroadcasts} collapsed={isSidebarCollapsed} />

                        {(user?.role === 'Shop Owner' || user?.role === 'Admin') && (
                            <>
                                {!isSidebarCollapsed && <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-8 mb-3 px-2">Management</div>}
                                <SidebarLink icon={CreditCard} label={t('subscription')} onClick={() => router.push('/subscription')} collapsed={isSidebarCollapsed} />
                                <SidebarLink icon={Users} label={t('add_staff')} onClick={handleOpenAddStaff} variant="indigo" collapsed={isSidebarCollapsed} />
                                <SidebarLink icon={Send} label={t('telegram')} onClick={() => router.push('/settings/telegram')} collapsed={isSidebarCollapsed} />
                                <SidebarLink icon={Edit} label="Receipt Designer" onClick={() => router.push('/settings/receipt')} collapsed={isSidebarCollapsed} />
                                
                                {!isSidebarCollapsed && <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-8 mb-3 px-2">Settings</div>}
                                <SidebarLink icon={Settings} label="Shop Settings" onClick={() => router.push('/settings/shop')} variant="emerald" collapsed={isSidebarCollapsed} />
                            </>
                        )}
                    </nav>
                </div>

                <div className={`p-4 border-t border-white/10 space-y-4 ${isSidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
                    {!isSidebarCollapsed && (
                        <div className="flex items-center justify-between bg-white/5 p-2 rounded-xl border border-white/10">
                            <div className="flex items-center gap-2 w-full">
                                <button onClick={toggleTheme} className={`p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                    {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                </button>
                                <select
                                    value={language}
                                    onChange={(e) => changeLanguage(e.target.value)}
                                    className="bg-transparent text-[10px] font-black focus:outline-none cursor-pointer uppercase text-indigo-300 ml-auto"
                                >
                                    <option value="en" className="bg-slate-900 text-white">EN</option>
                                    <option value="am" className="bg-slate-900 text-white">አማ</option>
                                    <option value="om" className="bg-slate-900 text-white">ORO</option>
                                    <option value="ti" className="bg-slate-900 text-white">ትግር</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div className={`flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/5 group transition-all hover:bg-white/10 ${isSidebarCollapsed ? 'w-12 h-12 justify-center p-0' : 'w-full'}`}>
                        {isSidebarCollapsed ? (
                            <button onClick={logout} className="p-3 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all" title="Logout">
                                <LogOut className="w-5 h-5" />
                            </button>
                        ) : (
                            <>
                                <div className="h-8 w-8 min-w-[32px] rounded-full bg-indigo-500 flex items-center justify-center font-bold text-xs text-white">
                                    {user?.name?.[0]?.toUpperCase()}
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-[11px] font-black truncate">{user?.name}</p>
                                    <p className="text-[9px] text-slate-500 uppercase tracking-tighter">{user?.role}</p>
                                </div>
                                <button onClick={logout} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all" title="Logout">
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </aside>

            {/* Desktop and Mobile Header (Unified Sticky Header) */}
            <header className={`sticky top-0 z-40 transition-all duration-300 backdrop-blur-xl border-b ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'} ${theme === 'light' ? 'bg-white/80 border-slate-200' : 'bg-[#030712]/80 border-white/10'}`}>
                <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowMobileMenu(!showMobileMenu)}
                            className={`lg:hidden p-2 rounded-xl border ${theme === 'light' ? 'bg-white border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
                        >
                            {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>

                        <div className="flex items-center gap-3 overflow-hidden">
                            {shopSubscription?.logo_url ? (
                                <img src={shopSubscription.logo_url} alt="Logo" className="h-8 w-auto rounded-md shadow-sm" />
                            ) : (
                                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black shrink-0 shadow-lg">
                                    {shopSubscription?.name?.charAt(0) || 'S'}
                                </div>
                            )}
                            <div className="hidden sm:block">
                                <h1 className={`text-sm font-black truncate uppercase tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    {shopSubscription?.name}
                                </h1>
                                <p className="text-[9px] font-mono text-indigo-400 font-bold leading-none">ID: #{user?.shop_id}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Quick Theme/Lang Selectors */}
                        <div className={`hidden md:flex items-center gap-1.5 p-1 rounded-2xl border ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <button
                                onClick={toggleTheme}
                                className={`p-2 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-white text-slate-600 shadow-sm' : 'hover:bg-white/10 text-indigo-300'}`}
                                title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                            >
                                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                            </button>
                            <div className={`w-[1px] h-4 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                            <div className="flex gap-1 px-1">
                                {['en', 'am', 'om', 'ti'].map((lang) => (
                                    <button
                                        key={lang}
                                        onClick={() => changeLanguage(lang)}
                                        className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${language === lang
                                            ? 'bg-indigo-600 text-white shadow-md'
                                            : theme === 'light' ? 'text-slate-400 hover:text-slate-600' : 'text-gray-500 hover:text-white'
                                            }`}
                                    >
                                        {lang === 'om' ? 'oro' : lang === 'ti' ? 'ti' : lang}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Button
                            variant="danger"
                            size="sm"
                            onClick={logout}
                            className="shadow-lg shadow-rose-500/20 font-black uppercase tracking-widest text-[10px] py-2.5 px-4"
                        >
                            <LogOut className="w-3.5 h-3.5 mr-2" />
                            {t('logout') || 'Sign Out'}
                        </Button>
                    </div>
                </div>
            </header>

            {/* Mobile Drawer */}
            {showMobileMenu && (
                <div className={`fixed inset-0 z-[100] lg:hidden animate-in fade-in duration-300`}>
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileMenu(false)} />
                    <div className={`absolute left-0 top-0 bottom-0 w-80 p-6 flex flex-col transition-transform duration-300 ${theme === 'light' ? 'bg-white text-slate-900' : 'bg-[#030712] text-white'}`}>
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-black text-white shadow-xl shadow-indigo-500/20">S</div>
                                <div>
                                    <h2 className="text-xl font-black italic">SERA</h2>
                                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none">Control Center</p>
                                </div>
                            </div>
                            <button onClick={() => setShowMobileMenu(false)} className={`p-2 rounded-full ${theme === 'light' ? 'bg-slate-100' : 'bg-white/5'}`}>
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar">
                            {/* Shop Switcher for Mobile */}
                            {userShops.length > 0 && (
                                <div className={`p-4 rounded-2xl border border-dashed transition-all ${theme === 'light' ? 'bg-indigo-50/50 border-indigo-200' : 'bg-white/5 border-white/10'}`}>
                                    <button
                                        onClick={() => setShowShopSwitcher(!showShopSwitcher)}
                                        className="w-full flex items-center justify-between mb-1"
                                    >
                                        <h3 className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 ${theme === 'light' ? 'text-indigo-900' : 'text-white'}`}>
                                            <Store className="w-4 h-4 text-indigo-500" />
                                            My Shops ({userShops.length})
                                        </h3>
                                        <ChevronDown className={`w-4 h-4 text-indigo-400 transition-transform ${showShopSwitcher ? 'rotate-180' : ''}`} />
                                    </button>

                                    {showShopSwitcher && (
                                        <div className="space-y-2 mt-3 animate-in slide-in-from-top-2 duration-300">
                                            {userShops.map(shop => (
                                                <button
                                                    key={shop.id}
                                                    onClick={() => { switchShop(shop.id); setShowMobileMenu(false); }}
                                                    className={`w-full p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${user.shop_id === shop.id
                                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                                        : theme === 'light' ? 'bg-white hover:bg-white/80 text-slate-600' : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
                                                        }`}
                                                >
                                                    <span className="truncate">{shop.name}</span>
                                                    {user.shop_id === shop.id && <Check className="w-3 h-3" />}
                                                </button>
                                            ))}
                                            <button
                                                onClick={() => { handleCreateShop(); setShowMobileMenu(false); }}
                                                className={`w-full p-3 rounded-xl border border-dashed flex items-center justify-center gap-2 text-xs font-bold transition-all ${theme === 'light' ? 'border-indigo-200 text-indigo-600 hover:bg-indigo-50' : 'border-white/20 text-indigo-400 hover:bg-white/5'
                                                    }`}
                                            >
                                                <Plus className="w-4 h-4" />
                                                {t('create_new_shop')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <MobileActionButton icon={ShoppingCart} label={t('pos')} onClick={() => { router.push('/pos'); setShowMobileMenu(false); }} color="purple" />
                                <MobileActionButton icon={Plus} label={t('add_product')} onClick={() => { handleOpenAddProduct(); setShowMobileMenu(false); }} color="indigo" />
                                <MobileActionButton icon={RotateCcw} label={t('returns')} onClick={() => { router.push('/returns'); setShowMobileMenu(false); }} color="emerald" />
                                <MobileActionButton icon={FileText} label={t('sales_history')} onClick={() => { router.push('/sales'); setShowMobileMenu(false); }} color="blue" />
                                <MobileActionButton icon={TrendingUp} label="Profit Analytics" onClick={() => { router.push('/analytics'); setShowMobileMenu(false); }} color="indigo" />
                                <MobileActionButton icon={Megaphone} label={t('announcements')} onClick={() => { openBroadcasts(); setShowMobileMenu(false); }} color="amber" badge={hasUnreadBroadcasts} />
                            </div>

                            <div className="space-y-3 pt-4">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">Settings & Tools</p>
                                <div className="grid grid-cols-1 gap-1">
                                    <SidebarLink icon={CreditCard} label={t('subscription')} onClick={() => { router.push('/subscription'); setShowMobileMenu(false); }} />
                                    <SidebarLink icon={Users} label={t('staff_management')} onClick={() => { handleOpenAddStaff(); setShowMobileMenu(false); }} />
                                    <SidebarLink icon={Send} label={t('telegram')} onClick={() => { router.push('/settings/telegram'); setShowMobileMenu(false); }} />
                                    <SidebarLink icon={Edit} label={t('receipt_setup')} onClick={() => { router.push('/settings/receipt'); setShowMobileMenu(false); }} />
                                    <SidebarLink icon={Settings} label="Shop Settings" onClick={() => { router.push('/settings/shop'); setShowMobileMenu(false); }} variant="emerald" />
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-white/10">
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                                        {user?.name?.[0]?.toUpperCase()}
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-black truncate">{user?.name}</p>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase">{user?.role}</p>
                                    </div>
                                </div>
                                <button onClick={logout} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all">
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mt-4">
                                <button onClick={toggleTheme} className={`flex items-center justify-center gap-2 p-3 rounded-xl border ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                    {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                    <span className="text-[10px] font-black uppercase">{theme}</span>
                                </button>
                                <div className={`grid grid-cols-4 gap-1 p-1 rounded-xl border ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                    {['en', 'am', 'om', 'ti'].map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => changeLanguage(lang)}
                                            className={`flex items-center justify-center p-2 rounded-lg text-[10px] font-black uppercase transition-all ${language === lang
                                                ? 'bg-indigo-600 text-white shadow-md'
                                                : theme === 'light' ? 'text-slate-400 hover:text-slate-600' : 'text-gray-500 hover:text-white'
                                                }`}
                                        >
                                            {lang === 'om' ? 'oro' : lang === 'ti' ? 'ti' : lang}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <main className={`relative ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'} px-4 md:px-8 py-8 transition-all duration-500 w-full`}>
                <div className="max-w-[1600px] mx-auto">
                    <div className="mb-12">
                        <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {t('welcome')}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-gradient">{user?.name}</span>
                        </h1>
                        <p className={`text-sm font-bold uppercase tracking-[0.2em] mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-indigo-200/50'}`}>
                            {(() => {
                                if (user?.role === 'Shop Owner' && shopSubscription?.business_type) {
                                    const type = shopSubscription.business_type;
                                    if (type === 'hotel') return 'HOTEL MANAGER';
                                    if (type === 'resort') return 'RESORT MANAGER';
                                    if (type === 'cafe') return 'CAFE MANAGER';
                                    if (type === 'wholesaler') return 'WHOLESALE MANAGER';
                                    return 'SHOP OWNER';
                                }
                                return user?.role?.toUpperCase() || 'USER';
                            })()} • {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                        </p>
                    </div>


                    {/* Subscription Warning Banner */}
                    {subscriptionInfo?.showBanner && (
                        <div className={`mb-8 p-6 rounded-2xl border-2 backdrop-blur-xl shadow-2xl transition-all duration-500 ${subscriptionInfo.status === 'expired'
                            ? 'bg-red-500/10 border-red-500/50 text-red-800 dark:text-red-100'
                            : 'bg-yellow-500/10 border-yellow-500/50 text-yellow-800 dark:text-yellow-100'
                            }`}>
                            <div className="flex items-start space-x-6">
                                <div className={`p-4 rounded-2xl ${subscriptionInfo.status === 'expired' ? 'bg-red-500/20' : 'bg-yellow-500/20'}`}>
                                    <AlertTriangle className={`w-12 h-12 ${subscriptionInfo.status === 'expired' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-2xl font-black mb-3 leading-none italic uppercase tracking-tighter shadow-sm">
                                        {subscriptionInfo.status === 'expired'
                                            ? '🚨 Subscription Expired!'
                                            : subscriptionInfo.daysRemaining <= 0
                                                ? '⌛ Trial Expired Today!'
                                                : `🔥 ${subscriptionInfo.daysRemaining} ${subscriptionInfo.daysRemaining === 1 ? 'Day' : 'Days'} Remaining`
                                        }
                                    </h3>
                                    <p className="text-lg mb-6 opacity-90 leading-relaxed font-medium">
                                        {subscriptionInfo.status === 'expired'
                                            ? 'Your access has been restricted. Renew now to resume operations and unlock all premium features.'
                                            : subscriptionInfo.status === 'trial'
                                                ? `Your free trial is ending on ${new Date(subscriptionInfo.expiryDate).toLocaleDateString()}. Experience the full power of PRO by upgrading today!`
                                                : `Your PRO access will expire on ${new Date(subscriptionInfo.expiryDate).toLocaleDateString()}. Keep your business running smoothly by renewing.`
                                        }
                                    </p>
                                    <div className="flex flex-wrap gap-4">
                                        <Button
                                            size="lg"
                                            onClick={() => router.push('/subscription')}
                                            className={`font-black uppercase tracking-widest px-8 shadow-xl transition-all hover:scale-105 active:scale-95 border-0 ${subscriptionInfo.status === 'expired'
                                                ? 'bg-red-600 hover:bg-red-700 text-white'
                                                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                                }`}
                                        >
                                            <CreditCard className="w-5 h-5 mr-3" />
                                            {subscriptionInfo.status === 'expired' ? 'Renew Access Now' : 'Upgrade to PRO'}
                                        </Button>
                                        {subscriptionInfo.status !== 'expired' && (
                                            <Button
                                                variant="outline"
                                                size="lg"
                                                onClick={() => router.push('/subscription')}
                                                className="bg-slate-900/5 hover:bg-slate-900/10 dark:bg-white/5 dark:hover:bg-white/10 border-slate-300 dark:border-white/20 text-slate-900 dark:text-white font-bold uppercase tracking-widest"
                                            >
                                                View Details
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Statistics Cards - Quick Overview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                        <StatCard
                            title={t('total_products')}
                            value={products.length}
                            icon={Package}
                            color="primary"
                        />
                        <StatCard
                            title={t('today_sales')}
                            value={stats.todayOrders || 0}
                            icon={ShoppingCart}
                            color="amber"
                        />
                        <StatCard
                            title={t('today_revenue')}
                            value={`${parseFloat(stats.todayRevenue || 0).toLocaleString()} ${t('etb')}`}
                            icon={DollarSign}
                            color="success"
                        />
                        {(user.role === 'Shop Owner' || user.role === 'Admin') && (
                            <StatCard
                                title={`${t('today_profit')} (Est.)`}
                                value={`${parseFloat(stats.todayProfit || 0).toLocaleString()} ${t('etb')}`}
                                icon={TrendingUp}
                                color="emerald"
                            />
                        )}
                    </div>

                    {/* Profit & Detailed Stats - Compact Grid for Mobile */}
                    {(user.role === 'Shop Owner' || user.role === 'Admin') && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                            <StatCard
                                title={t('total_sales_count')}
                                value={stats.totalSales || 0}
                                icon={TrendingUp}
                                color="purple"
                            />
                            <StatCard
                                title={t('monthly_revenue')}
                                value={`${parseFloat(stats.monthlyRevenue || 0).toLocaleString()} ${t('etb')}`}
                                icon={DollarSign}
                                color="success"
                            />
                            <StatCard
                                title={t('total_profit')}
                                value={`${parseFloat(stats.totalProfit || 0).toLocaleString()} ${t('etb')}`}
                                icon={DollarSign}
                                color="emerald"
                                trend={stats.totalProfit > 0 ? { positive: true, value: t('growth') } : null}
                            />
                            <StatCard
                                title={t('monthly_profit')}
                                value={`${parseFloat(stats.monthlyProfit || 0).toLocaleString()} ${t('etb')}`}
                                icon={TrendingUp}
                                color="primary"
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <StatCard
                            title={t('low_stock')}
                            value={`${lowStock.length} ${t('items')}`}
                            icon={AlertTriangle}
                            color="danger"
                        />
                    </div>

                    {/* Smart Inventory Forecast */}
                    {inventoryForecast.length > 0 && (
                        <div className={`mb-8 p-6 rounded-2xl border backdrop-blur-xl ${theme === 'light'
                            ? 'bg-white border-slate-200'
                            : 'bg-white/5 border-white/10'
                            }`}>
                            <h3 className={`text-lg font-bold mb-4 flex items-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                <TrendingDown className="w-5 h-5 mr-2 text-purple-500" />
                                📊 Smart Stock Forecast
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {inventoryForecast.slice(0, 6).map((forecast) => (
                                    <div
                                        key={forecast.product_id}
                                        className={`p-4 rounded-xl border transition-all ${forecast.alert_level === 'critical'
                                            ? (theme === 'light' ? 'bg-red-50 border-red-300' : 'bg-red-500/20 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.1)]')
                                            : forecast.alert_level === 'warning'
                                                ? (theme === 'light' ? 'bg-yellow-50 border-yellow-300' : 'bg-yellow-500/20 border-yellow-500/40 shadow-[0_0_15px_rgba(234,179,8,0.1)]')
                                                : (theme === 'light' ? 'bg-green-50 border-green-300' : 'bg-green-500/20 border-green-500/40 shadow-[0_0_15px_rgba(34,197,94,0.1)]')
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-2 gap-2">
                                            <h4 className={`font-bold break-words flex-1 ${forecast.alert_level === 'critical'
                                                ? (theme === 'light' ? 'text-red-700' : 'text-red-300')
                                                : forecast.alert_level === 'warning'
                                                    ? (theme === 'light' ? 'text-yellow-700' : 'text-yellow-300')
                                                    : (theme === 'light' ? 'text-green-700' : 'text-green-300')
                                                }`}>
                                                {forecast.product_name}
                                            </h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${forecast.alert_level === 'critical'
                                                ? (theme === 'light' ? 'bg-red-200 text-red-800' : 'bg-red-500/40 text-red-100')
                                                : forecast.alert_level === 'warning'
                                                    ? (theme === 'light' ? 'bg-yellow-200 text-yellow-800' : 'bg-yellow-500/40 text-yellow-100')
                                                    : (theme === 'light' ? 'bg-green-200 text-green-800' : 'bg-green-500/40 text-green-100')
                                                }`}>
                                                {forecast.current_stock}
                                            </span>
                                        </div>
                                        <p className={`text-sm font-bold mb-1 ${theme === 'light' ? 'text-slate-700' : 'text-white'}`}>
                                            {forecast.message}
                                        </p>
                                        <p className={`text-xs font-semibold ${theme === 'light' ? 'text-slate-500' : 'text-white/70'}`}>
                                            Avg: {forecast.daily_average}/day
                                        </p>
                                    </div>
                                ))}
                            </div>
                            {inventoryForecast.length > 6 && (
                                <p className={`text-center text-sm mt-4 ${theme === 'light' ? 'text-slate-500' : 'text-white/50'}`}>
                                    Showing top 6 items. {inventoryForecast.length - 6} more products tracked.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Charts */}
                    {(user.role === 'Shop Owner' || user.role === 'Admin') && (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
                            <Card title={t('daily_revenue_chart')} icon={TrendingUp}>
                                <ResponsiveContainer width="100%" height={350}>
                                    <LineChart data={stats.dailyRevenue || []}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'light' ? '#e2e8f0' : '#ffffff10'} vertical={false} />
                                        <XAxis dataKey="date" stroke={theme === 'light' ? '#64748b' : '#ffffff40'} style={{ fontSize: '10px' }} />
                                        <YAxis stroke={theme === 'light' ? '#64748b' : '#ffffff40'} style={{ fontSize: '10px' }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: theme === 'light' ? '#ffffff' : '#1e1b4b',
                                                border: theme === 'light' ? '1px solid #e2e8f0' : '1px solid #312e81',
                                                borderRadius: '12px',
                                                color: theme === 'light' ? '#0f172a' : '#ffffff'
                                            }}
                                            itemStyle={{ color: theme === 'light' ? '#4f46e5' : '#e0e7ff' }}
                                        />
                                        <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={4} dot={{ r: 4, fill: '#818cf8' }} activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </Card>

                            <Card title={t('top_products_chart')} icon={Package}>
                                <ResponsiveContainer width="100%" height={350}>
                                    <BarChart data={stats.topProducts?.slice(0, 5) || []}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'light' ? '#e2e8f0' : '#ffffff10'} vertical={false} />
                                        <XAxis dataKey="name" stroke={theme === 'light' ? '#64748b' : '#ffffff40'} style={{ fontSize: '10px' }} />
                                        <YAxis stroke={theme === 'light' ? '#64748b' : '#ffffff40'} style={{ fontSize: '10px' }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: theme === 'light' ? '#ffffff' : '#064e3b',
                                                border: theme === 'light' ? '1px solid #e2e8f0' : '1px solid #065f46',
                                                borderRadius: '12px',
                                                color: theme === 'light' ? '#0f172a' : '#ffffff'
                                            }}
                                            itemStyle={{ color: theme === 'light' ? '#059669' : '#ecfdf5' }}
                                        />
                                        <Bar dataKey="total_sold" fill="#10b981" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </Card>
                        </div>
                    )}

                    {/* Low Stock Alerts */}
                    {lowStock.length > 0 && (
                        <div className={`${theme === 'light' ? 'bg-rose-50 border-rose-200' : 'bg-red-500/10 border-red-500/30'} backdrop-blur-xl border rounded-2xl p-6 shadow-2xl mb-8`}>
                            <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-rose-700' : 'text-red-400'} mb-6 flex items-center uppercase tracking-widest`}>
                                <AlertTriangle className="w-6 h-6 mr-3" />
                                {t('critical_low_stock')}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {lowStock.slice(0, 6).map((product) => (
                                    <div key={product.id} className={`${theme === 'light' ? 'bg-slate-900/5' : 'bg-white/5'} border border-red-500/20 rounded-xl p-4 flex items-center justify-between hover:bg-white/10 transition-all`}>
                                        <div>
                                            <p className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{product.name}</p>
                                            <p className={`text-xs ${theme === 'light' ? 'text-rose-600/60' : 'text-red-300 opacity-80'}`}>{product.category}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-2xl font-black ${theme === 'light' ? 'text-rose-600' : 'text-red-500'} leading-none`}>{product.quantity}</p>
                                            <p className={`text-[10px] ${theme === 'light' ? 'text-rose-500' : 'text-red-300'} uppercase font-bold`}>{t('remaining')}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Expiry Alerts */}
                    {expiredStock.length > 0 && (
                        <div className={`${theme === 'light' ? 'bg-amber-50 border-amber-200' : 'bg-amber-500/10 border-amber-500/30'} backdrop-blur-xl border rounded-2xl p-6 shadow-2xl mb-8 animate-pulse-subtle`}>
                            <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-amber-700' : 'text-amber-400'} mb-6 flex items-center uppercase tracking-widest`}>
                                <Clock className="w-6 h-6 mr-3" />
                                ⚠️ Expiration Alerts
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {expiredStock.map((product) => {
                                    const isExpired = new Date(product.expiry_date) < new Date();
                                    return (
                                        <div key={product.id} className={`${theme === 'light' ? 'bg-slate-900/5' : 'bg-white/5'} border ${isExpired ? 'border-red-500/40' : 'border-amber-500/20'} rounded-xl p-4 flex items-center justify-between hover:bg-white/10 transition-all`}>
                                            <div>
                                                <p className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{product.name}</p>
                                                <p className={`text-xs font-black uppercase ${isExpired ? 'text-red-400' : 'text-amber-300'}`}>
                                                    {isExpired ? 'EXPIRED' : `EXP: ${new Date(product.expiry_date).toLocaleDateString()}`}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className={`text-2xl font-black ${isExpired ? (theme === 'light' ? 'text-rose-600' : 'text-red-500') : (theme === 'light' ? 'text-amber-600' : 'text-amber-500')} leading-none`}>{product.quantity}</p>
                                                <p className={`text-[10px] ${isExpired ? 'text-red-400' : 'text-amber-300'} uppercase font-bold`}>in stock</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Smart Insights Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                        <div className={`p-6 rounded-[2rem] border transition-all ${theme === 'light' ? 'bg-indigo-50 border-indigo-100' : 'bg-indigo-500/10 border-indigo-500/20'}`}>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
                                    <TrendingUp className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="font-black uppercase tracking-widest text-xs">{t('best_sellers')}</h3>
                            </div>
                            <div className="space-y-3">
                                {stats.topProducts?.slice(0, 3).map((p, i) => (
                                    <div key={i} className={`flex justify-between items-center ${theme === 'light' ? 'bg-white shadow-sm' : 'bg-white/5'} p-3 rounded-xl`}>
                                        <span className={`text-xs font-bold truncate max-w-[120px] ${theme === 'light' ? 'text-indigo-900' : 'text-white'}`}>{p.name}</span>
                                        <span className={`text-xs font-black ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>{p.total_sold} {t('items')}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={`p-6 rounded-[2rem] border transition-all ${theme === 'light' ? 'bg-rose-50 border-rose-100' : 'bg-red-500/10 border-red-500/20'}`}>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 rounded-2xl bg-rose-500 shadow-lg shadow-rose-500/30">
                                    <Package className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="font-black uppercase tracking-widest text-xs">{t('dead_stock')}</h3>
                            </div>
                            <div className="space-y-3">
                                {products.filter(p => !stats.topProducts?.find(tp => tp.name === p.name)).slice(0, 3).map((p, i) => (
                                    <div key={i} className={`flex justify-between items-center ${theme === 'light' ? 'bg-white shadow-sm' : 'bg-white/5'} p-3 rounded-xl border border-rose-500/10`}>
                                        <span className={`text-xs font-bold truncate max-w-[120px] ${theme === 'light' ? 'text-rose-900' : 'text-white'}`}>{p.name}</span>
                                        <span className={`text-xs font-black ${theme === 'light' ? 'text-rose-600' : 'text-rose-400'}`}>0 {t('sales')}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Inventory Table */}
                    <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="md:col-span-1">
                            <Input
                                placeholder={`${t('search')}...`}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                icon={Search}
                            />
                        </div>
                        <select
                            className={`p-4 rounded-2xl border bg-transparent font-bold text-xs focus:ring-2 ring-indigo-500 transition-all ${theme === 'light' ? 'border-slate-200 text-slate-900' : 'border-white/10 text-white'}`}
                            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                        >
                            <option value="">{t('all_categories')}</option>
                            {Array.from(new Set(products.map(p => p.category))).map(cat => (
                                <option key={cat} value={cat} className="bg-[#030712]">{cat}</option>
                            ))}
                        </select>

                        <select
                            className={`p-4 rounded-2xl border bg-transparent font-bold text-xs focus:ring-2 ring-indigo-500 transition-all ${theme === 'light' ? 'border-slate-200 text-slate-900' : 'border-white/10 text-white'}`}
                            onChange={(e) => setFilters(prev => ({ ...prev, stock: e.target.value }))}
                        >
                            <option value="all">{t('all_stock')}</option>
                            <option value="low" className="bg-[#030712]">{t('low_stock_status')}</option>
                            <option value="out" className="bg-[#030712]">{t('out_of_stock')}</option>
                        </select>

                        <div className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${theme === 'light' ? 'border-slate-200' : 'border-white/10'}`}>
                            <div className="flex flex-col flex-1">
                                <span className="text-[10px] font-black uppercase text-indigo-400 tracking-tighter leading-none">{t('price_range')}</span>
                                <div className="flex items-center mt-1">
                                    <input
                                        type="number"
                                        value={filters.maxPrice}
                                        onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                                        className={`bg-transparent border-none p-0 focus:ring-0 text-xs font-black w-full max-w-[100px] ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}
                                    />
                                    <span className="text-[10px] font-bold opacity-40 ml-1">ETB</span>
                                </div>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="10000000"
                                step="1000"
                                value={filters.maxPrice}
                                className="accent-indigo-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer w-[40%]"
                                onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                            />
                        </div>
                    </div>

                    <Card
                        title={t('product_catalog')}
                        className="mb-12 overflow-hidden"
                        headerAction={
                            <Button size="md" onClick={handleOpenAddProduct}>
                                <Plus className="w-5 h-5 mr-1" /> {t('add_product')}
                            </Button>
                        }
                    >
                        <div className="overflow-x-auto -mx-6">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className={theme === 'light' ? 'bg-slate-50/50' : 'bg-white/5'}>
                                        <th className={`text-left py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('product_name')}</th>
                                        <th className={`text-left py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('category')}</th>
                                        <th className={`text-left py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('price')}</th>
                                        <th className={`text-left py-5 px-6 text-xs font-black uppercase tracking-widest hidden md:table-cell ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('unit_profit')}</th>
                                        <th className={`text-center py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('stock')}</th>
                                        <th className={`text-right py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-100' : 'divide-white/5'}`}>
                                    {products
                                        .filter(p => {
                                            // Safety check: skip products with missing critical data
                                            if (!p || !p.name || !p.category) return false;
                                            
                                            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                p.barcode?.includes(searchTerm) ||
                                                p.category.toLowerCase().includes(searchTerm.toLowerCase());
                                            const matchesCategory = !filters.category || p.category === filters.category;
                                            const matchesPrice = parseFloat(p.price || 0) <= filters.maxPrice;
                                            const matchesStock = filters.stock === 'all' ||
                                                (filters.stock === 'low' && (p.quantity || 0) <= (p.low_stock_threshold || 10)) ||
                                                (filters.stock === 'out' && (p.quantity || 0) <= 0);
                                            return matchesSearch && matchesCategory && matchesPrice && matchesStock;
                                        })
                                        .map((product) => (
                                            <tr key={product.id} className={`group transition-all ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                                <td className="py-5 px-6">
                                                    <p className="text-sm font-bold">{product.name || 'Unnamed Product'}</p>
                                                    {product.barcode && <p className={`text-[10px] font-mono tracking-tighter ${theme === 'light' ? 'text-slate-400' : 'text-indigo-300/60'}`}>SKU: {product.barcode}</p>}
                                                </td>
                                                <td className="py-5 px-6">
                                                    <span className={`text-xs font-medium px-2 py-1 rounded border ${theme === 'light'
                                                        ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                                        : 'bg-indigo-500/10 text-indigo-200/80 border-indigo-500/20'
                                                        }`}>{product.category || 'Uncategorized'}</span>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <p className={`text-sm font-black ${theme === 'light' ? 'text-indigo-600' : 'text-emerald-400'}`}>
                                                        {parseFloat(product.price || 0).toLocaleString()} <span className="text-[10px]">{t('etb')}</span>
                                                    </p>
                                                </td>
                                                <td className="py-5 px-6 hidden md:table-cell">
                                                    <p className={`text-sm font-black text-emerald-500`}>
                                                        +{(parseFloat(product.price || 0) - parseFloat(product.purchase_price || 0)).toLocaleString()} <span className="text-[10px]">{t('etb')}</span>
                                                    </p>
                                                </td>
                                                <td className="py-5 px-6 text-center">
                                                    <span className={`inline-block px-4 py-1 text-xs font-black rounded-full uppercase tracking-tighter ${(product.quantity || 0) <= (product.low_stock_threshold || 10)
                                                        ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                                                        : (theme === 'light' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30')
                                                        }`}>
                                                        {product.quantity || 0} {t('items')}
                                                    </span>
                                                </td>
                                                <td className="py-5 px-6 text-right">
                                                    <div className="flex justify-end space-x-2 md:opacity-0 md:group-hover:opacity-100 transition-all transform md:translate-x-2 md:group-hover:translate-x-0">
                                                        <button
                                                            onClick={() => openEditProduct(product)}
                                                            className={`p-2.5 rounded-lg transition-all border ${theme === 'light'
                                                                ? 'bg-white hover:bg-indigo-50 text-indigo-600 border-slate-200'
                                                                : 'bg-indigo-500/10 hover:bg-indigo-50 text-white border-indigo-500/30'
                                                                }`}
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteProduct(product.id)}
                                                            className={`p-2.5 rounded-lg transition-all border ${theme === 'light'
                                                                ? 'bg-white hover:bg-rose-50 text-rose-600 border-slate-200'
                                                                : 'bg-red-500/10 hover:bg-red-500 text-white border-red-500/30'
                                                                }`}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    {/* Staff Management Section */}
                    {
                        user?.role === 'Shop Owner' && staff.length > 0 && (
                            <Card title={t('staff_management')}>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {staff.map((member) => (
                                        <div key={member.id} className={`border rounded-2xl p-6 transition-all group ${theme === 'light' ? 'bg-slate-50 border-slate-200 hover:bg-white hover:shadow-xl' : 'bg-white/5 border-white/10 hover:bg-white/10'
                                            }`}>
                                            <div className="flex items-center justify-between mb-6">
                                                <div className="flex items-center space-x-4">
                                                    <div className="bg-gradient-to-br from-indigo-500 to-purple-500 w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white shadow-lg">
                                                        {member.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <button
                                                            onClick={() => router.push(`/sales?staffId=${member.id}`)}
                                                            className="font-bold text-lg leading-none hover:underline text-left hover:text-indigo-500 transition-colors"
                                                        >
                                                            {member.name}
                                                        </button>
                                                        <p className={`text-xs mt-1 uppercase font-bold tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-300/60'}`}>{member.role}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant={member.status === 'active' ? 'danger' : 'success'}
                                                        onClick={() => handleToggleStaffStatus(member.id, member.status)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        {member.status === 'active' ? 'Ban' : 'Activate'}
                                                    </Button>
                                                    <button
                                                        onClick={() => handleDeleteStaff(member.id)}
                                                        className={`p-2 rounded-lg transition-all border opacity-0 group-hover:opacity-100 ${theme === 'light'
                                                            ? 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-600 hover:text-white'
                                                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500 hover:text-white shadow-lg shadow-rose-500/10'
                                                            }`}
                                                        title="Delete Staff"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <p className={`text-xs font-mono truncate mr-2 ${theme === 'light' ? 'text-slate-500' : 'text-indigo-100/60'}`}>{member.email}</p>
                                                <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-tighter ${member.status === 'active'
                                                    ? (theme === 'light' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30')
                                                    : (theme === 'light' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-red-500/20 text-red-400 border border-red-500/30')
                                                    }`}>
                                                    {member.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )
                    }
                </div>
            </main>

            {/* Modals with premium dark theme */}
            <Modal
                isOpen={showAddProduct}
                onClose={() => { setShowAddProduct(false); setEditProduct(null); resetProductForm(); }
                }
                title={editProduct ? t('edit_asset') : t('new_asset')}
                size="lg"
            >
                <form onSubmit={handleProductSubmit} className="space-y-6 p-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up">
                        <Input
                            label={t('identifying_name')}
                            value={productForm.name}
                            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                            required
                            placeholder="Quantum Core Pro"
                        />
                        <Input
                            label={t('sector_category')}
                            value={productForm.category}
                            onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                            required
                            placeholder="Advanced Hardware"
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up delay-75">
                        <Input
                            label={`${t('selling_price')} (${t('etb')})`}
                            type="number"
                            step="0.01"
                            value={productForm.price}
                            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                            required
                        />
                        <Input
                            label={`${t('purchase_price')} (${t('etb')})`}
                            type="number"
                            step="0.01"
                            value={productForm.purchase_price}
                            onChange={(e) => setProductForm({ ...productForm, purchase_price: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up delay-100">
                        <Input
                            label={t('supplier')}
                            value={productForm.supplier}
                            onChange={(e) => setProductForm({ ...productForm, supplier: e.target.value })}
                            placeholder="Global Dist"
                        />
                        <Input
                            label={t('sku_barcode')}
                            value={productForm.barcode}
                            onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                            className="font-mono"
                            placeholder="SERA-XXXX-XXXX"
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up delay-150">
                        <Input
                            label={t('initial_inventory')}
                            type="number"
                            value={productForm.quantity}
                            onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
                            required
                        />
                        <Input
                            label={t('alert_threshold')}
                            type="number"
                            value={productForm.low_stock_threshold}
                            onChange={(e) => setProductForm({ ...productForm, low_stock_threshold: e.target.value })}
                        />
                        <Input
                            label={t('expiry_protocol')}
                            type="date"
                            value={productForm.expiry_date}
                            onChange={(e) => setProductForm({ ...productForm, expiry_date: e.target.value })}
                            className="[color-scheme:dark]"
                        />
                    </div>

                    <div className="space-y-3 animate-slide-up delay-200">
                        <label className={`block text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-400'}`}>{t('asset_description')}</label>
                        <textarea
                            value={productForm.description}
                            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                            rows={3}
                            className={`w-full px-5 py-4 border rounded-2xl outline-none transition-all resize-none ${theme === 'light'
                                ? 'bg-white border-slate-200 focus:border-indigo-500 text-slate-900 placeholder:text-slate-400'
                                : 'bg-white/5 border-white/10 focus:ring-2 focus:ring-indigo-500/50 text-white placeholder:text-gray-600'
                                }`}
                            placeholder="Detailed specifications of the asset listing..."
                        />
                    </div>

                    {/* Product Image Upload (Optional) */}
                    <div className="space-y-3 animate-slide-up delay-250">
                        <label className={`block text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-400'}`}>
                            Product Image (Optional)
                        </label>
                        <div className="flex items-center gap-4">
                            {productForm.image_url && (
                                <img 
                                    src={productForm.image_url} 
                                    alt="Product preview" 
                                    className="w-24 h-24 object-cover rounded-xl border-2 border-indigo-500"
                                />
                            )}
                            <label className={`flex-1 cursor-pointer px-6 py-4 border-2 border-dashed rounded-2xl transition-all hover:border-indigo-500 ${theme === 'light' ? 'border-slate-300 hover:bg-slate-50' : 'border-white/20 hover:bg-white/5'}`}>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={async (e) => {
                                        const file = e.target.files[0];
                                        if (!file) return;
                                        
                                        // Validate file size (5MB)
                                        if (file.size > 5 * 1024 * 1024) {
                                            toast.error('Image must be less than 5MB');
                                            return;
                                        }
                                        
                                        try {
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            
                                            toast.loading('Uploading image...');
                                            const response = await api.post('/shop/upload', formData, {
                                                headers: { 'Content-Type': 'multipart/form-data' }
                                            });
                                            
                                            toast.dismiss();
                                            toast.success('Image uploaded!');
                                            setProductForm({ ...productForm, image_url: response.data.url });
                                        } catch (error) {
                                            toast.dismiss();
                                            toast.error('Failed to upload image');
                                        }
                                    }}
                                    className="hidden"
                                />
                                <div className="text-center">
                                    <p className={`font-bold ${theme === 'light' ? 'text-slate-700' : 'text-white'}`}>
                                        📸 Click to upload image
                                    </p>
                                    <p className={`text-xs mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                                        PNG, JPG up to 5MB
                                    </p>
                                </div>
                            </label>
                            {productForm.image_url && (
                                <button
                                    type="button"
                                    onClick={() => setProductForm({ ...productForm, image_url: '' })}
                                    className="px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4 animate-slide-up delay-300">
                        <Button
                            variant="secondary"
                            onClick={() => { setShowAddProduct(false); setEditProduct(null); resetProductForm(); }}
                            className="flex-1"
                        >
                            {t('abort')}
                        </Button>
                        <Button
                            type="submit"
                            className="flex-[2]"
                        >
                            {editProduct ? t('commit_changes') : t('initialize_asset')}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Staff Search/Add Modal */}
            <Modal
                isOpen={showAddStaff}
                onClose={() => setShowAddStaff(false)}
                title={t('authorize_operative')}
            >
                <form onSubmit={handleAddStaff} className="space-y-6 p-2">
                    <Input
                        label={t('operative_name')}
                        required
                        value={staffForm.name}
                        onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                        placeholder="John Doe"
                    />
                    <Input
                        label={t('access_credential')}
                        type="email"
                        required
                        value={staffForm.email}
                        onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                        placeholder="john@sera.com"
                    />
                    <Input
                        label={t('password')}
                        type="password"
                        required
                        value={staffForm.password}
                        onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                    />
                    <div className="animate-slide-up delay-200">
                        <label className={`block text-xs font-black uppercase tracking-widest mb-3 ${theme === 'light' ? 'text-slate-500' : 'text-indigo-400'}`}>{t('assigned_role')}</label>
                        <select
                            value={staffForm.role}
                            onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                            className={`w-full px-5 py-4 border rounded-2xl outline-none transition-all appearance-none cursor-pointer ${theme === 'light'
                                ? 'bg-white border-slate-200 text-slate-900'
                                : 'bg-white/5 border-white/10 text-white'
                                }`}
                        >
                            <option value="Cashier" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{t('cashier')}</option>
                            <option value="Cashier" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{t('cashier')}</option>
                            <option value="Inventory Manager" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{t('inventory_manager')}</option>
                            <option value="Waiter" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Waiter</option>
                        </select>
                    </div>

                    <div className="flex gap-4 pt-6 animate-slide-up delay-300">
                        <Button
                            variant="secondary"
                            onClick={() => setShowAddStaff(false)}
                            className="flex-1"
                        >
                            {t('abort')}
                        </Button>
                        <Button
                            type="submit"
                            className="flex-[2]"
                        >
                            {t('confirm_onboarding')}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Upsell / Paywall Modal */}
            <Modal
                isOpen={showUpsell}
                onClose={() => setShowUpsell(false)}
                className="bg-[#0b0f1a] text-white border border-white/10 shadow-[0_0_50px_-12px_rgba(99,102,241,0.2)]"
                title="Premium Upgrade Required"
            >
                <div className="text-center py-6 px-4">
                    <div className="flex justify-center mb-8 relative">
                        <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 shadow-2xl relative border border-white/10">
                            <CreditCard className="w-12 h-12 text-white" />
                        </div>
                    </div>
                    <h3 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter leading-tight">Scale Your Operation</h3>
                    <p className="text-indigo-200/60 mb-10 text-lg leading-relaxed">{upsellMessage}</p>

                    <div className="flex flex-col gap-4">
                        <button
                            className="w-full py-5 bg-white text-[#030712] rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-indigo-500/30 hover:shadow-white/20 transition-all"
                            onClick={() => router.push('/subscription')}
                        >
                            Get Unlimited Access
                        </button>
                        <button
                            className="w-full py-4 text-indigo-300 hover:text-white font-bold transition-colors"
                            onClick={() => setShowUpsell(false)}
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Create Shop Modal */}
            <Modal
                isOpen={showCreateShop}
                onClose={() => setShowCreateShop(false)}
                title="Create New Shop"
            >
                <form onSubmit={submitCreateShop} className="space-y-4">
                    <div className="space-y-2">
                        <label className={`block text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>Shop Name</label>
                        <input
                            type="text"
                            value={createShopForm.name}
                            onChange={(e) => setCreateShopForm({ ...createShopForm, name: e.target.value })}
                            className={`w-full px-5 py-4 border rounded-2xl outline-none transition-all ${theme === 'light'
                                ? 'bg-white border-slate-200 focus:border-indigo-500 text-slate-900 placeholder:text-slate-400'
                                : 'bg-white/5 border-white/10 focus:ring-2 focus:ring-indigo-500/50 text-white placeholder:text-gray-600'
                                }`}
                            placeholder="e.g. Downtown Branch"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className={`block text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>Business Type</label>
                        <select
                            value={createShopForm.business_type}
                            onChange={(e) => setCreateShopForm({ ...createShopForm, business_type: e.target.value })}
                            className={`w-full px-5 py-4 border rounded-2xl outline-none transition-all appearance-none cursor-pointer ${theme === 'light'
                                ? 'bg-white border-slate-200 text-slate-900'
                                : 'bg-white/5 border-white/10 text-white'
                                }`}
                        >
                            <option value="shop" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Retail Shop</option>
                            <option value="cafe" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Cafe / Restaurant</option>
                            <option value="hotel" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Hotel</option>
                            <option value="resort" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Resort</option>
                            <option value="wholesaler" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Wholesaler</option>
                        </select>
                    </div>

                    <div className="flex gap-4 pt-6">
                        <Button
                            variant="secondary"
                            onClick={() => setShowCreateShop(false)}
                            className="flex-1"
                        >
                            {t('abort')}
                        </Button>
                        <Button
                            type="submit"
                            className="flex-[2]"
                        >
                            Create Shop
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Broadcasts Modal */}
            <Modal
                isOpen={showBroadcasts}
                onClose={() => setShowBroadcasts(false)}
                title="System Announcements"
                maxWidth="2xl"
            >
                <div className="w-full">
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {broadcasts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 opacity-40">
                                <Megaphone className="w-16 h-16 mb-4" />
                                <p className="font-black italic uppercase tracking-widest text-sm">No Active Announcements</p>
                            </div>
                        ) : (
                            broadcasts.map((bc) => (
                                <div key={bc.id} className={`p-5 rounded-2xl border-2 transition-all group hover:scale-[1.01] ${bc.type === 'warning'
                                    ? (theme === 'light' ? 'bg-amber-50 border-amber-200' : 'bg-amber-500/10 border-amber-500/50')
                                    : bc.type === 'error'
                                        ? (theme === 'light' ? 'bg-rose-50 border-rose-200' : 'bg-rose-500/10 border-rose-500/50')
                                        : (theme === 'light' ? 'bg-indigo-50 border-indigo-200' : 'bg-indigo-500/10 border-indigo-500/50')
                                    }`}>
                                    <div className="flex items-start gap-4">
                                        <div className={`p-3 rounded-xl ${bc.type === 'warning' ? 'bg-amber-500' : bc.type === 'error' ? 'bg-rose-500' : 'bg-indigo-500'} text-white shadow-lg`}>
                                            <Megaphone className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className={`text-[10px] font-black uppercase tracking-widest opacity-60`}>
                                                    Sent {new Date(bc.sent_at).toLocaleDateString()} at {new Date(bc.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className={`text-base font-bold leading-relaxed`}>
                                                {bc.message}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="mt-8 flex justify-end">
                        <Button onClick={() => setShowBroadcasts(false)} variant="secondary" className="px-10 font-black uppercase tracking-widest">
                            Close
                        </Button>
                    </div>
                </div>
            </Modal >
        </div >
    );
}

// Helper Components for Sidebar Redesign
function SidebarLink({ icon: Icon, label, onClick, active, variant, hasBadge, collapsed }) {
    const { theme } = useSettings();
    const colors = {
        purple: theme === 'light' ? 'hover:bg-purple-600/10 text-purple-600' : 'hover:bg-purple-500/10 text-purple-400',
        emerald: theme === 'light' ? 'hover:bg-emerald-600/10 text-emerald-600' : 'hover:bg-emerald-500/10 text-emerald-400',
        indigo: theme === 'light' ? 'hover:bg-indigo-600/10 text-indigo-600' : 'hover:bg-indigo-500/10 text-indigo-400',
        default: theme === 'light'
            ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
            : 'hover:bg-white/5 text-slate-400 hover:text-white'
    };

    const activeStyles = active
        ? `${theme === 'light' ? 'bg-indigo-600/10 text-indigo-600' : 'bg-white/10 text-white'} border-l-2 border-indigo-500 shadow-sm`
        : 'border-l-2 border-transparent';

    return (
        <button
            type="button"
            onClick={(e) => {
                e.stopPropagation();
                if (onClick) onClick();
            }}
            title={collapsed ? label : ''}
            className={`w-full flex items-center relative ${collapsed ? 'justify-center p-3' : 'justify-between p-3'} rounded-xl transition-all group ${colors[variant] || colors.default} ${activeStyles}`}
        >
            <div className="flex items-center gap-3">
                <Icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />
                {!collapsed && <span className="text-xs font-bold tracking-tight">{label}</span>}
            </div>
            {hasBadge && !collapsed && (
                <span className="flex h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            )}
            {hasBadge && collapsed && (
                <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
            )}
        </button>
    );
}

function MobileActionButton({ icon: Icon, label, onClick, color, badge }) {
    const bgColors = {
        purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    };

    return (
        <button
            onClick={onClick}
            className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border transition-all active:scale-95 ${bgColors[color] || 'bg-white/5 text-white border-white/10'}`}
        >
            <Icon className="w-6 h-6 mb-2" />
            <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
            {badge && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 shadow-lg shadow-rose-500/50"></span>
            )}
        </button>
    );
}
