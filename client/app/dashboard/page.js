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
    RotateCcw
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSettings } from '@/context/SettingsContext';

export default function ShopDashboard() {
    const { user, loading: authLoading, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const [stats, setStats] = useState({ dailyRevenue: [], monthlyRevenue: 0, topProducts: [], totalSales: 0 });
    const [products, setProducts] = useState([]);
    const [lowStock, setLowStock] = useState([]);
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
    const [editProduct, setEditProduct] = useState(null);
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

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login');
                return;
            }
            fetchData();
            fetchInventoryForecast();
        }
    }, [user, authLoading, router]);

    const fetchData = async () => {
        try {
            // Use single optimized endpoint
            const response = await api.get('/dashboard/data');
            const { products, lowStock, analytics, staff, shop, broadcasts } = response.data.data;

            setProducts(products || []);
            setLowStock(lowStock || []);
            setStats(analytics || { dailyRevenue: [], monthlyRevenue: 0, topProducts: [], totalSales: 0 });
            setBroadcasts(broadcasts || []);

            // Check if there are new broadcasts
            if (broadcasts && broadcasts.length > 0) {
                const lastSeenId = localStorage.getItem('last_seen_broadcast_id');
                if (lastSeenId !== broadcasts[0].id.toString()) {
                    setHasUnreadBroadcasts(true);
                }
            }

            if (user.role === 'Shop Owner' || user.role === 'Admin') {
                setStaff(staff || []);
            }
            setShopSubscription(shop || null);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            if (error.response?.status === 402) {
                toast.error('Your subscription has expired. Please renew to continue.');
            } else {
                toast.error('Failed to load dashboard data');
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

    const openBroadcasts = () => {
        setShowBroadcasts(true);
        setHasUnreadBroadcasts(false);
        if (broadcasts.length > 0) {
            localStorage.setItem('last_seen_broadcast_id', broadcasts[0].id.toString());
        }
    };

    const [showUpsell, setShowUpsell] = useState(false);
    const [upsellMessage, setUpsellMessage] = useState('');

    const handleOpenAddProduct = () => {
        // Upsell check
        if (shopSubscription?.subscription_status !== 'paid' && products.length >= 50) {
            setUpsellMessage('You have reached the free limit of 50 products. Upgrade to Premium for unlimted products!');
            setShowUpsell(true);
            return;
        }

        resetProductForm();
        setEditProduct(null);
        setShowAddProduct(true);
    };

    const handleOpenAddStaff = () => {
        // Upsell check
        if (shopSubscription?.subscription_status !== 'paid' && staff.length >= 1) {
            setUpsellMessage('You have reached the free limit of 1 staff member. Upgrade to Premium for unlimited staff accounts!');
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

    const openEditProduct = (product) => {
        setEditProduct(product);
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
            expiry_date: product.expiry_date || '',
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

            {/* Header */}
            <header className="relative z-50 bg-white/5 backdrop-blur-xl border-b border-white/10 shadow-2xl">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                {shopSubscription?.logo_url ? (
                                    <img
                                        src={shopSubscription.logo_url}
                                        alt="Shop Logo"
                                        className="h-10 w-auto max-w-[150px] object-contain rounded-lg"
                                    />
                                ) : (
                                    <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent'}`}>
                                        {t('dashboard')}
                                    </h1>
                                )}

                                {shopSubscription?.subscription_status === 'paid' && (
                                    <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-indigo-500/30">
                                        PRO
                                    </span>
                                )}
                                <span className={`${theme === 'light' ? 'bg-slate-100 text-slate-500' : 'bg-white/10 text-indigo-300'} text-[10px] font-mono px-2 py-1 rounded-lg border border-white/5`}>
                                    ID: #{user?.shop_id}
                                </span>
                            </div>
                            <p className={`${theme === 'light' ? 'text-slate-500' : 'text-indigo-200'} mt-1`}>{t('welcome')}, {user?.name}</p>
                        </div>
                        <div className="hidden lg:flex items-center space-x-2 flex-wrap justify-end max-w-[70%]">
                            {/* Core Action Group */}
                            <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10 mr-2">
                                {(user?.role === 'Shop Owner' || user?.role === 'Admin' || user?.role === 'Cashier' || user?.role === 'Inventory Manager') && (
                                    <Button
                                        size="sm"
                                        onClick={() => router.push('/pos')}
                                        className="bg-purple-600 hover:bg-purple-700 text-white border-0 shadow-lg shadow-purple-500/20"
                                    >
                                        <ShoppingCart className="w-4 h-4 md:mr-2" />
                                        <span className="hidden xl:inline">{t('pos')}</span>
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    onClick={() => router.push('/returns')}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-lg shadow-emerald-500/20"
                                >
                                    <RotateCcw className="w-4 h-4 md:mr-2" />
                                    <span className="hidden xl:inline">Returns</span>
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => router.push('/sales')}
                                    className={theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white shadow-sm'}
                                >
                                    <FileText className="w-4 h-4 md:mr-2" />
                                    <span className="hidden xl:inline">{t('sales_history') || 'Sales History'}</span>
                                </Button>
                                <button
                                    onClick={openBroadcasts}
                                    className={`relative p-2 rounded-lg border transition-all ${theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/20 hover:bg-white/30 border-white/30 text-white'}`}
                                    title="Anouncements"
                                >
                                    <Megaphone className="w-4 h-4" />
                                    {hasUnreadBroadcasts && (
                                        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                                        </span>
                                    )}
                                </button>
                            </div>

                            {/* Management Group (Icons only for some on smaller screens) */}
                            <div className="flex items-center gap-2">
                                {(user?.role === 'Shop Owner' || user?.role === 'Admin') && (
                                    <>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => router.push('/subscription')}
                                            className={theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'}
                                            title={t('subscription')}
                                        >
                                            <CreditCard className="w-4 h-4 md:mr-1.5" />
                                            <span className="hidden 2xl:inline">{t('subscription')}</span>
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={handleOpenAddStaff}
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white border-0 shadow-lg shadow-indigo-500/20"
                                            title={t('add_staff')}
                                        >
                                            <Users className="w-4 h-4 md:mr-1.5" />
                                            <span className="hidden 2xl:inline">{t('add_staff')}</span>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => router.push('/settings/telegram')}
                                            className={theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-white/10 hover:bg-white/10 border-white/20 text-white'}
                                            title={t('telegram')}
                                        >
                                            <Send className="w-4 h-4 md:mr-1.5" />
                                            <span className="hidden 2xl:inline">{t('telegram')}</span>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => router.push('/settings/receipt')}
                                            className={theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900 shadow-sm' : 'bg-white/10 hover:bg-white/10 border-white/20 text-white'}
                                            title="Receipt Designer"
                                        >
                                            <Edit className="w-4 h-4 md:mr-1.5" />
                                            <span className="hidden 2xl:inline">Designer</span>
                                        </Button>
                                    </>
                                )}

                                {/* Theme & Language Toggles */}
                                <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/10">
                                    <button
                                        onClick={toggleTheme}
                                        className={`p-1.5 rounded-lg transition-all ${theme === 'dark' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-900'}`}
                                    >
                                        {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                                    </button>
                                    <div className="w-px h-3 bg-white/20 mx-0.5" />
                                    <select
                                        value={language}
                                        onChange={(e) => changeLanguage(e.target.value)}
                                        className="bg-transparent text-[10px] font-black focus:outline-none cursor-pointer pr-1 uppercase text-indigo-300"
                                    >
                                        <option value="en" className="bg-slate-900 text-white">EN</option>
                                        <option value="am" className="bg-slate-900 text-white">አማ</option>
                                        <option value="om" className="bg-slate-900 text-white">ORO</option>
                                        <option value="ti" className="bg-slate-900 text-white">ትግር</option>
                                    </select>
                                </div>

                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={logout}
                                    className="bg-red-500/20 hover:bg-red-600/30 border-red-500/30 text-red-100 shadow-lg shadow-red-500/10"
                                >
                                    <LogOut className="w-4 h-4 md:mr-2" />
                                    <span className="hidden xl:inline">{t('logout')}</span>
                                </Button>
                            </div>
                        </div>

                        {/* Mobile Menu Toggle */}
                        <div className="lg:hidden flex items-center gap-3">
                            <button
                                onClick={openBroadcasts}
                                className={`relative p-2 rounded-xl border transition-all ${theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white'} shadow-sm`}
                            >
                                <Megaphone className="w-5 h-5" />
                                {hasUnreadBroadcasts && (
                                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                                className={`p-2 rounded-xl border transition-all ${theme === 'light' ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white'}`}
                            >
                                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {
                    showMobileMenu && (
                        <div className={`lg:hidden border-t border-white/10 ${theme === 'light' ? 'bg-white' : 'bg-[#030712]'} animate-in slide-in-from-top duration-300`}>
                            <div className="container mx-auto px-4 py-6 space-y-4">
                                {user?.role === 'Shop Owner' && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => { router.push('/subscription'); setShowMobileMenu(false); }}
                                            className="w-full justify-start"
                                        >
                                            <CreditCard className="w-4 h-4 mr-2" />
                                            {t('subscription')}
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => { handleOpenAddStaff(); setShowMobileMenu(false); }}
                                            className="w-full justify-start bg-indigo-600 border-0"
                                        >
                                            <Users className="w-4 h-4 mr-2" />
                                            {t('add_staff')}
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => { router.push('/pos'); setShowMobileMenu(false); }}
                                            className="w-full justify-start bg-purple-600 border-0"
                                        >
                                            <ShoppingCart className="w-4 h-4 mr-2" />
                                            {t('pos')}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => { router.push('/settings/telegram'); setShowMobileMenu(false); }}
                                            className="w-full justify-start"
                                        >
                                            <Send className="w-4 h-4 mr-2" />
                                            {t('telegram')}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => { router.push('/settings/receipt'); setShowMobileMenu(false); }}
                                            className="w-full justify-start"
                                        >
                                            <FileText className="w-4 h-4 mr-2" />
                                            Receipt Designer
                                        </Button>
                                    </div>
                                )}

                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => { router.push('/sales'); setShowMobileMenu(false); }}
                                    className="w-full justify-start mt-3"
                                >
                                    <FileText className="w-4 h-4 mr-2" />
                                    {t('sales_history') || 'Sales History'}
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => { router.push('/returns'); setShowMobileMenu(false); }}
                                    className="w-full justify-start mt-2"
                                >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Returns
                                </Button>

                                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                                    <div className="flex items-center gap-4">
                                        <button onClick={toggleTheme} className="p-2 rounded-lg bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
                                            {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                        </button>
                                        <select
                                            value={language}
                                            onChange={(e) => changeLanguage(e.target.value)}
                                            className="bg-transparent text-sm font-bold focus:outline-none cursor-pointer uppercase"
                                        >
                                            <option value="en" className="bg-slate-900 text-white">EN</option>
                                            <option value="am" className="bg-slate-900 text-white">አማ</option>
                                            <option value="om" className="bg-slate-900 text-white">ORO</option>
                                            <option value="ti" className="bg-slate-900 text-white">ትግር</option>
                                        </select>
                                    </div>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={logout}
                                        className="bg-red-500/20 text-red-500 border-red-500/30"
                                    >
                                        <LogOut className="w-4 h-4 mr-2" />
                                        {t('logout')}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )
                }
            </header >

            <main className="relative container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="flex flex-col">
                        <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {t('welcome')}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-gradient">{user?.name}</span>
                        </h1>
                        <p className={`text-sm font-bold uppercase tracking-[0.2em] mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-indigo-200/50'}`}>
                            {user?.role?.toUpperCase() || 'USER'} • {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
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

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard
                        title={t('total_products')}
                        value={products.length}
                        icon={Package}
                        color="primary"
                    />
                    <StatCard
                        title={t('monthly_revenue')}
                        value={`${parseFloat(stats.monthlyRevenue || 0).toLocaleString()} ${t('etb')}`}
                        icon={DollarSign}
                        color="success"
                    />
                    <StatCard
                        title={t('total_sales')}
                        value={stats.totalSales || 0}
                        icon={TrendingUp}
                        color="purple"
                    />
                    <StatCard
                        title={t('low_stock')}
                        value={`${lowStock.length} ${t('items')}`}
                        icon={AlertTriangle}
                        color="danger"
                    />
                </div>

                {/* Profit Analytics Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className={`p-6 rounded-2xl border backdrop-blur-xl shadow-lg ${theme === 'light'
                        ? 'bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200'
                        : 'bg-gradient-to-br from-emerald-500/10 to-green-500/10 border-emerald-500/30'
                        }`}>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className={`text-sm font-semibold mb-1 ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}>
                                    💰 Total Profit (All Time)
                                </p>
                                <p className={`text-3xl font-black ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>
                                    {parseFloat(stats.totalProfit || 0).toLocaleString()} {t('etb')}
                                </p>
                            </div>
                            <div className={`p-4 rounded-xl ${theme === 'light' ? 'bg-emerald-100' : 'bg-emerald-500/20'}`}>
                                <DollarSign className={`w-8 h-8 ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`} />
                            </div>
                        </div>
                        <p className={`text-xs ${theme === 'light' ? 'text-emerald-600/70' : 'text-emerald-400/70'}`}>
                            Revenue minus cost of goods sold
                        </p>
                    </div>

                    <div className={`p-6 rounded-2xl border backdrop-blur-xl shadow-lg ${theme === 'light'
                        ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200'
                        : 'bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/30'
                        }`}>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className={`text-sm font-semibold mb-1 ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                                    📊 Monthly Profit
                                </p>
                                <p className={`text-3xl font-black ${theme === 'light' ? 'text-blue-700' : 'text-blue-300'}`}>
                                    {parseFloat(stats.monthlyProfit || 0).toLocaleString()} {t('etb')}
                                </p>
                            </div>
                            <div className={`p-4 rounded-xl ${theme === 'light' ? 'bg-blue-100' : 'bg-blue-500/20'}`}>
                                <TrendingUp className={`w-8 h-8 ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                            </div>
                        </div>
                        <p className={`text-xs ${theme === 'light' ? 'text-blue-600/70' : 'text-blue-400/70'}`}>
                            Your actual earnings this month
                        </p>
                    </div>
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
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {inventoryForecast.slice(0, 6).map((forecast) => (
                                <div
                                    key={forecast.product_id}
                                    className={`p-4 rounded-xl border transition-all ${forecast.alert_level === 'critical'
                                        ? 'bg-red-50 border-red-300 dark:bg-red-500/10 dark:border-red-500/30'
                                        : forecast.alert_level === 'warning'
                                            ? 'bg-yellow-50 border-yellow-300 dark:bg-yellow-500/10 dark:border-yellow-500/30'
                                            : 'bg-green-50 border-green-300 dark:bg-green-500/10 dark:border-green-500/30'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className={`font-bold ${forecast.alert_level === 'critical'
                                            ? 'text-red-700 dark:text-red-400'
                                            : forecast.alert_level === 'warning'
                                                ? 'text-yellow-700 dark:text-yellow-400'
                                                : 'text-green-700 dark:text-green-400'
                                            }`}>
                                            {forecast.product_name}
                                        </h4>
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${forecast.alert_level === 'critical'
                                            ? 'bg-red-200 text-red-800 dark:bg-red-500/30 dark:text-red-300'
                                            : forecast.alert_level === 'warning'
                                                ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-500/30 dark:text-yellow-300'
                                                : 'bg-green-200 text-green-800 dark:bg-green-500/30 dark:text-green-300'
                                            }`}>
                                            {forecast.current_stock}
                                        </span>
                                    </div>
                                    <p className={`text-sm font-semibold mb-1 ${theme === 'light' ? 'text-slate-700' : 'text-white/80'}`}>
                                        {forecast.message}
                                    </p>
                                    <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-white/50'}`}>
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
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

                {/* Low Stock Alerts */}
                {lowStock.length > 0 && (
                    <div className={`${theme === 'light' ? 'bg-rose-50 border-rose-200' : 'bg-red-500/10 border-red-500/30'} backdrop-blur-xl border rounded-2xl p-6 shadow-2xl mb-8`}>
                        <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-rose-700' : 'text-red-400'} mb-6 flex items-center uppercase tracking-widest`}>
                            <AlertTriangle className="w-6 h-6 mr-3" />
                            {t('critical_low_stock')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {lowStock.slice(0, 6).map((product) => (
                                <div key={product.id} className="bg-white/5 border border-red-500/20 rounded-xl p-4 flex items-center justify-between hover:bg-white/10 transition-all">
                                    <div>
                                        <p className="font-bold text-white">{product.name}</p>
                                        <p className="text-xs text-red-300 opacity-80">{product.category}</p>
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

                {/* Smart Insights Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className={`p-6 rounded-[2rem] border transition-all ${theme === 'light' ? 'bg-indigo-50 border-indigo-100' : 'bg-indigo-500/10 border-indigo-500/20'}`}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
                                <TrendingUp className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-black uppercase tracking-widest text-xs">{t('best_sellers')}</h3>
                        </div>
                        <div className="space-y-3">
                            {stats.topProducts?.slice(0, 3).map((p, i) => (
                                <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                                    <span className="text-xs font-bold truncate max-w-[120px]">{p.name}</span>
                                    <span className="text-xs font-black text-indigo-400">{p.total_sold} items</span>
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
                                <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-rose-500/10">
                                    <span className="text-xs font-bold truncate max-w-[120px]">{p.name}</span>
                                    <span className="text-xs font-black text-rose-400">0 sales</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={`p-6 rounded-[2rem] border transition-all ${theme === 'light' ? 'bg-emerald-50 border-emerald-100' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 rounded-2xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
                                <DollarSign className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-black uppercase tracking-widest text-xs">{t('profit')} (PRO)</h3>
                        </div>
                        <div className="flex flex-col justify-center items-center h-[100px]">
                            <p className="text-3xl font-black text-emerald-500">
                                {((stats.monthlyRevenue || 0) * 0.25).toLocaleString()} <span className="text-xs uppercase">ETB</span>
                            </p>
                            <p className="text-[10px] font-bold text-emerald-400/60 mt-2 uppercase tracking-widest italic">ESTIMATED NET MARGIN (25%)</p>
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
                        <option value="">{t('category')}: ALL</option>
                        {Array.from(new Set(products.map(p => p.category))).map(cat => (
                            <option key={cat} value={cat} className="bg-[#030712]">{cat}</option>
                        ))}
                    </select>

                    <select
                        className={`p-4 rounded-2xl border bg-transparent font-bold text-xs focus:ring-2 ring-indigo-500 transition-all ${theme === 'light' ? 'border-slate-200 text-slate-900' : 'border-white/10 text-white'}`}
                        onChange={(e) => setFilters(prev => ({ ...prev, stock: e.target.value }))}
                    >
                        <option value="all">STOCK: ALL</option>
                        <option value="low" className="bg-[#030712]">LOW STOCK</option>
                        <option value="out" className="bg-[#030712]">OUT OF STOCK</option>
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
                                    <th className={`text-center py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('stock')}</th>
                                    <th className={`text-right py-5 px-6 text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300'}`}>{t('actions')}</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-100' : 'divide-white/5'}`}>
                                {products
                                    .filter(p => {
                                        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            p.barcode?.includes(searchTerm) ||
                                            p.category.toLowerCase().includes(searchTerm.toLowerCase());
                                        const matchesCategory = !filters.category || p.category === filters.category;
                                        const matchesPrice = parseFloat(p.price) <= filters.maxPrice;
                                        const matchesStock = filters.stock === 'all' ||
                                            (filters.stock === 'low' && p.quantity <= p.low_stock_threshold) ||
                                            (filters.stock === 'out' && p.quantity <= 0);
                                        return matchesSearch && matchesCategory && matchesPrice && matchesStock;
                                    })
                                    .map((product) => (
                                        <tr key={product.id} className={`group transition-all ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                            <td className="py-5 px-6">
                                                <p className="text-sm font-bold">{product.name}</p>
                                                {product.barcode && <p className={`text-[10px] font-mono tracking-tighter ${theme === 'light' ? 'text-slate-400' : 'text-indigo-300/60'}`}>SKU: {product.barcode}</p>}
                                            </td>
                                            <td className="py-5 px-6">
                                                <span className={`text-xs font-medium px-2 py-1 rounded border ${theme === 'light'
                                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                                    : 'bg-indigo-500/10 text-indigo-200/80 border-indigo-500/20'
                                                    }`}>{product.category}</span>
                                            </td>
                                            <td className="py-5 px-6">
                                                <p className={`text-sm font-black ${theme === 'light' ? 'text-indigo-600' : 'text-emerald-400'}`}>
                                                    {parseFloat(product.price).toLocaleString()} <span className="text-[10px]">{t('etb')}</span>
                                                </p>
                                            </td>
                                            <td className="py-5 px-6 text-center">
                                                <span className={`inline-block px-4 py-1 text-xs font-black rounded-full uppercase tracking-tighter ${product.quantity <= product.low_stock_threshold
                                                    ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                                                    : (theme === 'light' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30')
                                                    }`}>
                                                    {product.quantity} {t('items')}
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
                                            <Button
                                                size="sm"
                                                variant={member.status === 'active' ? 'danger' : 'success'}
                                                onClick={() => handleToggleStaffStatus(member.id, member.status)}
                                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                {member.status === 'active' ? 'Ban' : 'Activate'}
                                            </Button>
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
            </main >

            {/* Modals with premium dark theme */}
            < Modal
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
            </Modal >

            {/* Staff Search/Add Modal */}
            < Modal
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
                            <option value="Inventory Manager" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{t('inventory_manager')}</option>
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
            </Modal >

            {/* Upsell / Paywall Modal */}
            < Modal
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
            </Modal >
            {/* Broadcasts Modal */}
            <Modal
                isOpen={showBroadcasts}
                onClose={() => setShowBroadcasts(false)}
                title="System Announcements"
                maxWidth="2xl"
            >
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
            </Modal>
        </div >
    );
}
