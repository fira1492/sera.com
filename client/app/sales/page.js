'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { ArrowLeft, Search, Calendar, Filter, Download, Eye, ChevronLeft, ChevronRight, X, RotateCcw, LogOut, Sun, Moon } from 'lucide-react';

export default function SalesHistoryPage({ embedded = false }) {
    const { user, loading: authLoading, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const searchParams = useSearchParams();

    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0 });
    const [filters, setFilters] = useState({
        start_date: '',
        end_date: '',
        limit: 50,
        staff_id: searchParams.get('staffId') || '' // Auto-filter if passed in URL
    });
    const [staffList, setStaffList] = useState([]);

    // sale detail view
    const [selectedSale, setSelectedSale] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [shopData, setShopData] = useState(null);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login');
                return;
            }
            fetchSales();
            if (!embedded) fetchShopDetails();
            if (user.role === 'Shop Owner' || user.role === 'Admin') {
                fetchStaff();
            }
        }
    }, [user, authLoading, filters, embedded]);

    const fetchShopDetails = async () => {
        try {
            const response = await api.get('/shop/details');
            setShopData(response.data.shop);
        } catch (error) {
            console.error('Failed to fetch shop details');
        }
    };

    const fetchSales = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.start_date) params.start_date = filters.start_date;
            if (filters.end_date) params.end_date = filters.end_date;
            if (filters.limit) params.limit = filters.limit;
            if (filters.staff_id) params.staff_id = filters.staff_id;

            const { data } = await api.get('/sales', { params });

            if (data.success) {
                setSales(data.sales);

                // Calculate quick stats from visible data
                const revenue = data.sales.reduce((sum, s) => sum + (parseFloat(s.total_amount) - parseFloat(s.refunded_amount || 0)), 0);
                setStats({
                    totalRevenue: revenue,
                    totalOrders: data.sales.filter(s => s.status !== 'returned').length
                });
            }
        } catch (error) {
            console.error('Error fetching sales:', error);
            toast.error('Failed to load sales history');
        } finally {
            setLoading(false);
        }
    };

    const fetchStaff = async () => {
        try {
            const { data } = await api.get('/shop/staff');
            if (data.success) {
                setStaffList(data.staff);
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
        }
    };

    const handleViewDetail = async (sale) => {
        try {
            const { data } = await api.get(`/sales/${sale.id}`);
            if (data.success) {
                setSelectedSale(data.sale);
                setShowDetailModal(true);
            }
        } catch (error) {
            toast.error('Failed to load sale details');
        }
    };

    const openBroadcasts = () => {
        // Placeholder or actual logic if needed
    };

    if (!mounted || authLoading || !user) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <div className={embedded ? 'w-full' : `min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'} selection:bg-indigo-500/30`}>
            {/* Header */}
            {!embedded && (
                <div className={`sticky top-0 z-40 backdrop-blur-xl border-b ${theme === 'light' ? 'bg-white/80 border-slate-200' : 'bg-[#030712]/80 border-white/10'}`}>
                    <div className="container mx-auto px-4 py-4 md:py-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => window.location.href = (user?.role_name === 'Admin' ? '/admin' : user?.role_name === 'Cashier' ? '/pos' : '/dashboard')}
                                    className={theme === 'light' ? 'hover:bg-slate-100' : 'hover:bg-white/10'}
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                                {shopData?.logo_url && (
                                    <img
                                        src={shopData.logo_url}
                                        alt="Shop Logo"
                                        className="h-10 w-auto max-w-[150px] object-contain rounded-lg hidden md:block"
                                    />
                                )}
                                <div>
                                    <h1 className="text-2xl font-black tracking-tight">{shopData?.name || t('sales_history') || 'Sales History'}</h1>
                                    <p className={`text-sm font-medium ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                                        {user?.role_name === 'Admin' ? 'System Wide Overview' : user?.role_name === 'Cashier' ? 'My Transactions' : 'Shop Overview'}
                                    </p>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="flex gap-4">
                                <div className={`px-4 py-2 rounded-xl border ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                    <p className="text-[10px] uppercase font-bold opacity-60">{t('orders')}</p>
                                    <p className="text-lg font-black">{stats.totalOrders}</p>
                                </div>
                                <div className={`px-4 py-2 rounded-xl border ${theme === 'light' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'}`}>
                                    <p className="text-[10px] uppercase font-bold opacity-60">{t('revenue')}</p>
                                    <p className="text-lg font-black">{stats.totalRevenue.toLocaleString()} {t('etb')}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    {/* Desktop Settings Shortcuts */}
                                    <div className={`hidden lg:flex items-center gap-2 p-1.5 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'}`}>
                                        <button
                                            onClick={toggleTheme}
                                            className={`p-2.5 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-indigo-300'}`}
                                        >
                                            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                                        </button>
                                        <div className={`w-[1px] h-6 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                                        <div className="flex gap-1 px-1">
                                            {['en', 'am', 'om', 'ti'].map((lang) => (
                                                <button
                                                    key={lang}
                                                    onClick={() => changeLanguage(lang)}
                                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${language === lang
                                                        ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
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
                                        onClick={logout}
                                        className="px-4 shadow-lg shadow-rose-500/20"
                                    >
                                        <LogOut className="w-5 h-5 md:mr-2" />
                                        <span className="hidden md:inline">{t('logout')}</span>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className={`mt-6 p-4 rounded-xl border flex flex-col md:flex-row gap-4 items-end md:items-center ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full">
                                <div>
                                    <label className="text-[10px] uppercase font-bold opacity-60 mb-1 block">{t('start_date')}</label>
                                    <input
                                        type="date"
                                        value={filters.start_date}
                                        onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
                                        className={`w-full p-2.5 rounded-lg text-sm font-bold bg-transparent border outline-none ${theme === 'light' ? 'border-slate-300 text-slate-900' : 'border-white/20 text-white [color-scheme:dark]'}`}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] uppercase font-bold opacity-60 mb-1 block">{t('end_date')}</label>
                                    <input
                                        type="date"
                                        value={filters.end_date}
                                        onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
                                        className={`w-full p-2.5 rounded-lg text-sm font-bold bg-transparent border outline-none ${theme === 'light' ? 'border-slate-300 text-slate-900' : 'border-white/20 text-white [color-scheme:dark]'}`}
                                    />
                                </div>

                                {(user.role === 'Shop Owner' || user.role === 'Admin') && (
                                    <div>
                                        <label className="text-[10px] uppercase font-bold opacity-60 mb-1 block">{t('filter_by_staff')}</label>
                                        <select
                                            value={filters.staff_id}
                                            onChange={(e) => setFilters({ ...filters, staff_id: e.target.value })}
                                            className={`w-full p-2.5 rounded-lg text-sm font-bold bg-transparent border outline-none cursor-pointer ${theme === 'light' ? 'border-slate-300 text-slate-900' : 'border-white/20 text-white'}`}
                                        >
                                            <option value="" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{t('all_staff')}</option>
                                            <option value={user.id} className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{t('me_owner')}</option>
                                            {staffList.map(s => (
                                                <option key={s.id} value={s.id} className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>{s.name} ({s.role})</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="flex items-end">
                                    <Button
                                        onClick={() => setFilters({ start_date: '', end_date: '', limit: 50, staff_id: '' })}
                                        variant="outline"
                                        className="w-full h-[42px]"
                                    >
                                        <X className="w-4 h-4 mr-2" />
                                        {t('clear')}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <main className={embedded ? 'mt-4' : 'container mx-auto px-4 py-8'}>
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className={`border-b ${theme === 'light' ? 'border-slate-100 bg-slate-50/50' : 'border-white/5 bg-white/5'}`}>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Receipt #</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Date</th>
                                    {user.role === 'Admin' && <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Shop</th>}
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Staff</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Status</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Payment</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60 text-right">Total</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-100' : 'divide-white/5'}`}>
                                {loading ? (
                                    <tr>
                                        <td colSpan={user.role === 'Admin' ? "7" : "6"} className="p-8 text-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
                                        </td>
                                    </tr>
                                ) : sales.length === 0 ? (
                                    <tr>
                                        <td colSpan={user.role === 'Admin' ? "7" : "6"} className="p-12 text-center opacity-50">
                                            No sales found for the selected criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    sales.map((sale) => (
                                        <tr key={sale.id} className={`group transition-colors ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                            <td className="p-4 font-mono font-bold text-sm">#{sale.id}</td>
                                            <td className="p-4 text-sm font-medium">
                                                {new Date(sale.created_at).toLocaleString()}
                                            </td>
                                            {user.role === 'Admin' && (
                                                <td className="p-4 text-sm font-bold text-indigo-500">
                                                    {sale.shop_name || 'System'}
                                                </td>
                                            )}
                                            <td className="p-4 text-sm font-medium flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] text-white font-bold">
                                                    {sale.staff_name?.charAt(0)}
                                                </div>
                                                {sale.staff_name || 'Unknown'}
                                            </td>
                                            <td className="p-4">
                                                {sale.status === 'returned' ? (
                                                    <span className="px-2 py-1 rounded text-[10px] font-black uppercase bg-rose-500/20 text-rose-500">Returned</span>
                                                ) : (sale.status === 'partially_returned' || parseFloat(sale.refunded_amount) > 0) ? (
                                                    <span className="px-2 py-1 rounded text-[10px] font-black uppercase bg-amber-500/20 text-amber-500">Partial Return</span>
                                                ) : (
                                                    <span className="px-2 py-1 rounded text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-500">Completed</span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${sale.payment_method === 'cash'
                                                    ? (theme === 'light' ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-400')
                                                    : (theme === 'light' ? 'bg-blue-100 text-blue-700' : 'bg-blue-500/20 text-blue-400')
                                                    }`}>
                                                    {sale.payment_method}
                                                </span>
                                            </td>
                                            <td className="p-4 text-sm font-black text-right">
                                                <div className={sale.status === 'returned' ? 'line-through opacity-50' : ''}>
                                                    {sale.status === 'returned' ? (
                                                        <span className="text-slate-400">0.00 ETB</span>
                                                    ) : (
                                                        `${(parseFloat(sale.total_amount) - parseFloat(sale.refunded_amount || 0)).toLocaleString()} ETB`
                                                    )}
                                                </div>
                                                {parseFloat(sale.refunded_amount) > 0 && (
                                                    <div className="text-[10px] text-rose-500 mt-1">
                                                        Refunded: {parseFloat(sale.refunded_amount).toLocaleString()}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={() => handleViewDetail(sale)}
                                                    className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500 hover:text-indigo-600' : 'hover:bg-white/10 text-gray-400 hover:text-white'}`}
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </main>

            {/* Sale Detail Modal */}
            <Modal
                isOpen={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                title={`Transaction Details #${selectedSale?.id}`}
                maxWidth="lg"
            >
                {selectedSale && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center p-4 rounded-xl border border-dashed border-slate-300 dark:border-white/10">
                            <div>
                                <p className="text-xs uppercase font-bold opacity-60">Processed By</p>
                                <p className="font-bold text-lg">{selectedSale.staff_name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs uppercase font-bold opacity-60">Date</p>
                                <p className="font-bold">{new Date(selectedSale.created_at).toLocaleString()}</p>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-black uppercase tracking-widest mb-3 opacity-60">Items Purchased</p>
                            <div className={`rounded-xl border overflow-hidden ${theme === 'light' ? 'border-slate-200' : 'border-white/10'}`}>
                                <table className="w-full text-sm">
                                    <thead className={theme === 'light' ? 'bg-slate-50' : 'bg-white/5'}>
                                        <tr className="text-left">
                                            <th className="p-3">Item</th>
                                            <th className="p-3 text-center">Qty</th>
                                            <th className="p-3 text-right">Price</th>
                                            <th className="p-3 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {selectedSale.items?.map((item, i) => (
                                            <tr key={i}>
                                                <td className="p-3 font-medium">{item.product_name}</td>
                                                <td className="p-3 text-center opacity-80">{item.quantity}</td>
                                                <td className="p-3 text-right opacity-80">{parseFloat(item.price_at_sale).toLocaleString()}</td>
                                                <td className="p-3 text-right font-bold">{parseFloat(item.quantity * item.price_at_sale).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 border-t pt-4 border-slate-200 dark:border-white/10">
                            <div className="flex justify-between text-sm">
                                <span className="opacity-60">Subtotal</span>
                                <span className="font-bold">{parseFloat(selectedSale.original_total).toLocaleString()} ETB</span>
                            </div>
                            {parseFloat(selectedSale.discount_amount) > 0 && (
                                <div className="flex justify-between text-sm text-emerald-500">
                                    <span>Discount</span>
                                    <span className="font-bold">-{parseFloat(selectedSale.discount_amount).toLocaleString()} ETB</span>
                                </div>
                            )}
                            {parseFloat(selectedSale.refunded_amount) > 0 && (
                                <div className="flex justify-between text-sm text-rose-500">
                                    <span>Refunded Amount</span>
                                    <span className="font-bold">-{parseFloat(selectedSale.refunded_amount).toLocaleString()} ETB</span>
                                </div>
                            )}
                            <div className="flex justify-between text-xl font-black mt-2">
                                <span>Net Total</span>
                                <span className="text-indigo-500">{(parseFloat(selectedSale.total_amount) - parseFloat(selectedSale.refunded_amount || 0)).toLocaleString()} ETB</span>
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-4">
                            {selectedSale.status !== 'returned' && (
                                <Button
                                    variant="outline"
                                    className="text-red-500 hover:bg-red-500/10 border-red-500/30"
                                    onClick={() => router.push(`/returns?saleId=${selectedSale.id}`)}
                                >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Process Return
                                </Button>
                            )}
                            <Button onClick={() => setShowDetailModal(false)}>Close</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
