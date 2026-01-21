'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    LogOut,
    Menu,
    X,
    TrendingUp,
    ArrowLeft,
    DollarSign,
    Package,
    Moon,
    Sun,
    AlertCircle
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AnalyticsPage() {
    const { user, logout, loading: authLoading } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const { t, theme: settingsTheme, toggleTheme: settingsToggleTheme, language, mounted } = useSettings();

    // Use theme from settings context if available, fallback to local state for safety during mount
    const currentTheme = mounted ? settingsTheme : 'dark';


    useEffect(() => {
        if (!authLoading && user) {
            if (user.role !== 'Shop Owner') {
                router.push('/dashboard');
                return;
            }
            fetchAnalytics();
        }
    }, [user, authLoading]);

    const fetchAnalytics = async () => {
        try {
            const { data } = await api.get('/dashboard/analytics/products');
            if (data.success) {
                setData(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch analytics', error);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${currentTheme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${currentTheme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    const totalProfit = data.reduce((acc, curr) => acc + Number(curr.total_profit), 0);
    const totalRevenue = data.reduce((acc, curr) => acc + Number(curr.total_revenue), 0);

    return (
        <div className={`min-h-screen transition-colors duration-300 ${currentTheme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'}`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[80px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[80px]" />
            </div>

            {/* Simple Sidebar */}
            <aside className={`fixed top-0 left-0 h-full z-50 transition-all duration-500 transform hidden lg:flex flex-col border-r ${isSidebarCollapsed ? 'w-20' : 'w-64'} ${currentTheme === 'light' ? 'bg-white border-slate-200' : 'bg-[#030712] border-white/10'}`}>
                <div className="p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black shrink-0">
                            P
                        </div>
                        {!isSidebarCollapsed && <h1 className="text-xl font-black uppercase tracking-tighter">Profit<span className="text-indigo-500">Analytics</span></h1>}
                    </div>

                    <nav className="space-y-2 flex-1">
                        <button onClick={() => router.push('/dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${currentTheme === 'light' ? 'text-slate-500 hover:bg-slate-50' : 'text-slate-400 hover:bg-white/5'}`}>
                            <LayoutDashboard className="w-5 h-5" />
                            {!isSidebarCollapsed && <span className="font-bold text-sm">Dashboard</span>}
                        </button>
                        <div className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${currentTheme === 'light' ? 'bg-indigo-50 text-indigo-600' : 'bg-indigo-500/10 text-indigo-400'}`}>
                            <TrendingUp className="w-5 h-5" />
                            {!isSidebarCollapsed && <span className="font-bold text-sm">Profitability</span>}
                        </div>
                    </nav>

                    <div className="mt-auto">
                        <button onClick={logout} className="flex items-center gap-3 p-3 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all w-full">
                            <LogOut className="w-5 h-5" />
                            {!isSidebarCollapsed && <span className="font-bold text-sm">Logout</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`transition-all duration-500 ${isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
                <header className={`sticky top-0 z-40 px-8 py-4 flex items-center justify-between border-b backdrop-blur-xl ${currentTheme === 'light' ? 'bg-white/80 border-slate-200' : 'bg-[#030712]/80 border-white/10'}`}>
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.push('/dashboard')} className="p-2 lg:hidden">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h2 className="text-xl font-black uppercase tracking-tight">{t('product_profitability')}</h2>
                    </div>
                    <button onClick={settingsToggleTheme} className={`p-2 rounded-xl border ${currentTheme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        {currentTheme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </button>
                </header>

                <div className="p-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className={`p-6 rounded-[2rem] border ${currentTheme === 'light' ? 'bg-indigo-50 border-indigo-100' : 'bg-indigo-500/10 border-indigo-500/20'}`}>
                            <div className="flex items-center gap-4 mb-2">
                                <div className="p-3 rounded-2xl bg-indigo-500 text-white">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className={`text-xs font-black uppercase tracking-widest ${currentTheme === 'light' ? 'text-indigo-400' : 'text-indigo-300'}`}>{t('total_profit')}</p>
                                    <p className={`text-2xl font-black ${currentTheme === 'light' ? 'text-indigo-900' : 'text-white'}`}>{totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs opacity-50">{t('etb')}</span></p>
                                </div>
                            </div>
                        </div>
                        <div className={`p-6 rounded-[2rem] border ${currentTheme === 'light' ? 'bg-emerald-50 border-emerald-100' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                            <div className="flex items-center gap-4 mb-2">
                                <div className="p-3 rounded-2xl bg-emerald-500 text-white">
                                    <DollarSign className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className={`text-xs font-black uppercase tracking-widest ${currentTheme === 'light' ? 'text-emerald-400' : 'text-emerald-300'}`}>{t('total_revenue')}</p>
                                    <p className={`text-2xl font-black ${currentTheme === 'light' ? 'text-emerald-900' : 'text-white'}`}>{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs opacity-50">{t('etb')}</span></p>
                                </div>
                            </div>
                        </div>
                        <div className={`p-6 rounded-[2rem] border ${currentTheme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="flex items-center gap-4 mb-2">
                                <div className="p-3 rounded-2xl bg-slate-500 text-white">
                                    <Package className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className={`text-xs font-black uppercase tracking-widest ${currentTheme === 'light' ? 'text-slate-400' : 'text-slate-300'}`}>{t('active_products')}</p>
                                    <p className={`text-2xl font-black ${currentTheme === 'light' ? 'text-slate-900' : 'text-white'}`}>{data.length} <span className="text-xs opacity-50">{t('items')}</span></p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className={`rounded-[2rem] border overflow-hidden ${currentTheme === 'light' ? 'bg-white border-slate-200' : 'bg-[#030712] border-white/10'}`}>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className={currentTheme === 'light' ? 'bg-slate-50' : 'bg-white/5'}>
                                    <tr>
                                        <th className="text-left py-5 px-6 text-xs font-black uppercase tracking-widest opacity-70">{t('product')}</th>
                                        <th className="text-center py-5 px-6 text-xs font-black uppercase tracking-widest opacity-70">{t('units_sold')}</th>
                                        <th className="text-right py-5 px-6 text-xs font-black uppercase tracking-widest opacity-70">{t('revenue')}</th>
                                        <th className="text-right py-5 px-6 text-xs font-black uppercase tracking-widest opacity-70">{t('cost')}</th>
                                        <th className="text-right py-5 px-6 text-xs font-black uppercase tracking-widest opacity-70 text-emerald-500">{t('profit')}</th>
                                        <th className="text-right py-5 px-6 text-xs font-black uppercase tracking-widest opacity-70">{t('margin')}</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${currentTheme === 'light' ? 'divide-slate-100' : 'divide-white/5'}`}>
                                    {data.map((item, index) => {
                                        const profit = Number(item.total_profit);
                                        const revenue = Number(item.total_revenue);
                                        const cost = Number(item.total_cost);
                                        const margin = revenue > 0 ? (profit / revenue * 100) : 0;

                                        // Calculate if sold below target price
                                        const averageSalePrice = item.total_sold > 0 ? (revenue / item.total_sold) : 0;
                                        const isBelowTarget = averageSalePrice < (Number(item.current_price) - 0.01);

                                        return (
                                            <tr key={item.id} className={`group transition-all ${currentTheme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'} ${profit < 0 ? 'bg-rose-500/5' : (isBelowTarget ? 'bg-amber-500/5' : '')}`}>
                                                <td className="py-5 px-6">
                                                    <div className="flex flex-col">
                                                        <p className="font-bold text-sm flex items-center gap-2">
                                                            {item.name}
                                                            {profit < 0 && (
                                                                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-500 text-[9px] font-black uppercase animate-pulse border border-rose-500/30 whitespace-nowrap shadow-lg shadow-rose-500/20">
                                                                    <AlertCircle className="w-3 h-3" />
                                                                    {t('loss_warning')}
                                                                </span>
                                                            )}
                                                            {profit >= 0 && isBelowTarget && (
                                                                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 text-[9px] font-black uppercase border border-amber-500/30 whitespace-nowrap">
                                                                    <AlertCircle className="w-3 h-3" />
                                                                    {t('low_price_warning')}
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] opacity-50 font-mono uppercase">{item.category}</p>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-6 text-center">
                                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-black ${currentTheme === 'light' ? 'bg-indigo-50 text-indigo-600' : 'bg-indigo-500/10 text-indigo-400'}`}>
                                                        {item.total_sold}
                                                    </span>
                                                </td>
                                                <td className="py-5 px-6 text-right font-mono text-sm opacity-80">
                                                    {revenue.toLocaleString()}
                                                </td>
                                                <td className="py-5 px-6 text-right font-mono text-sm opacity-60">
                                                    {cost.toLocaleString()}
                                                </td>
                                                <td className="py-5 px-6 text-right">
                                                    <span className={`font-black text-sm ${profit >= 0 ? (currentTheme === 'light' ? 'text-emerald-600' : 'text-emerald-400') : 'text-rose-500'}`}>
                                                        {profit.toLocaleString()}
                                                    </span>
                                                </td>
                                                <td className="py-5 px-6 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <div className={`h-1.5 w-16 rounded-full overflow-hidden ${currentTheme === 'light' ? 'bg-slate-100' : 'bg-white/10'}`}>
                                                            <div
                                                                className={`h-full rounded-full ${profit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                                                style={{ width: `${Math.min(Math.abs(margin), 100)}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs font-bold w-12">{margin.toFixed(1)}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
