'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import StatCard from '@/components/ui/StatCard';
import Modal from '@/components/ui/Modal';
import {
    Store,
    Users,
    DollarSign,
    TrendingUp,
    Bell,
    Settings as SettingsIcon,
    Calendar,
    CheckCircle,
    XCircle,
    Send,
    MessageSquare,
    ChevronRight,
    Search,
    Filter,
    Clock,
    Zap,
    Activity,
    ArrowRight,
    FileText,
    Languages,
    Sun,
    Moon,
    LogOut
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AdminDashboard() {
    const { user, loading: authLoading, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [broadcasts, setBroadcasts] = useState([]);
    const [logs, setLogs] = useState([]);
    const [paymentEnabled, setPaymentEnabled] = useState(false);
    const [agentSystemEnabled, setAgentSystemEnabled] = useState(true);
    const [commissions, setCommissions] = useState([]);
    const [showBroadcastModal, setShowBroadcastModal] = useState(false);
    const [broadcastData, setBroadcastData] = useState({ message: '', type: 'info' });
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState(null);
    const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
    const [selectedSubscription, setSelectedSubscription] = useState(null);
    const [shopsByStatusDetails, setShopsByStatusDetails] = useState([]);
    const [showUserShopsModal, setShowUserShopsModal] = useState(false);
    const [userShopsDetails, setUserShopsDetails] = useState([]);
    const [selectedUserForShops, setSelectedUserForShops] = useState(null);
    const [showBroadcastViewersModal, setShowBroadcastViewersModal] = useState(false);
    const [selectedBroadcastViewers, setSelectedBroadcastViewers] = useState([]);
    const [selectedBroadcastStats, setSelectedBroadcastStats] = useState(null);

    useEffect(() => {
        if (!authLoading) {
            if (!user || user.role !== 'Admin') {
                router.push('/login');
                return;
            }
            fetchData();
        }
    }, [user, authLoading, router]);

    const fetchData = async () => {
        try {
            const response = await api.get('/admin/dashboard-data');
            const { stats, users, broadcasts, logs, paymentSetting, revenueData, agentSystemEnabled, commissions } = response.data.data;

            setStats(stats);
            setUsers(users);
            setBroadcasts(broadcasts);
            setLogs(logs);
            setPaymentEnabled(paymentSetting);
            setRevenueData(revenueData);
            setAgentSystemEnabled(agentSystemEnabled);
            setCommissions(commissions);
            setLoading(false);
        } catch (error) {
            console.error('Fetch error:', error);
            toast.error('Failed to load dashboard data');
            setLoading(false);
        }
    };

    const togglePayment = async () => {
        try {
            await api.put('/admin/toggle-payment', { enabled: !paymentEnabled });
            setPaymentEnabled(!paymentEnabled);
            toast.success(`Payment requirement ${!paymentEnabled ? 'enabled' : 'disabled'}`);
        } catch (error) {
            toast.error('Failed to toggle payment');
        }
    };

    const toggleAgentSystem = async () => {
        try {
            await api.put('/admin/toggle-agent-system', { enabled: !agentSystemEnabled });
            setAgentSystemEnabled(!agentSystemEnabled);
            toast.success(`Agent system ${!agentSystemEnabled ? 'enabled' : 'disabled'}`);
        } catch (error) {
            toast.error('Failed to toggle agent system');
        }
    };

    const updateCommissionStatus = async (commissionId, status) => {
        try {
            await api.put(`/admin/commissions/${commissionId}/status`, { status });
            toast.success(`Commission marked as ${status}`);
            fetchData();
        } catch (error) {
            toast.error('Failed to update commission');
        }
    };

    const toggleUserStatus = async (userId, newStatus) => {
        try {
            await api.put(`/admin/users/${userId}/status`, { status: newStatus });
            toast.success('User status updated');
            fetchData();
        } catch (error) {
            toast.error('Failed to update user status');
        }
    };

    const sendAgentReport = async (agentId) => {
        try {
            await api.post(`/admin/agents/${agentId}/report`);
            toast.success('Report sent to agent!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send report');
        }
    };

    const sendBroadcast = async () => {
        try {
            await api.post('/admin/broadcasts', broadcastData);
            toast.success('Broadcast sent successfully');
            setShowBroadcastModal(false);
            setBroadcastData({ message: '', type: 'info' });
            fetchData();
        } catch (error) {
            toast.error('Failed to send broadcast');
        }
    };

    const handleShowSubscriptionDetails = async (status) => {
        try {
            setSelectedSubscription(status);
            const response = await api.get(`/admin/shops-by-status/${status}`);
            setShopsByStatusDetails(response.data.shops);
            setShowSubscriptionModal(true);
        } catch (error) {
            toast.error('Failed to load breakdown details');
        }
    };

    const handleViewUserShops = async (user) => {
        try {
            const response = await api.get(`/admin/users/${user.id}/shops`);
            setUserShopsDetails(response.data.shops);
            setSelectedUserForShops(user);
            setShowUserShopsModal(true);
        } catch (error) {
            toast.error('Failed to load user shops');
        }
    };

    const handleViewBroadcastViewers = async (broadcastId) => {
        try {
            const response = await api.get(`/dashboard/broadcast/${broadcastId}/stats`);
            setSelectedBroadcastViewers(response.data.recentViewers || []);
            setSelectedBroadcastStats(response.data.stats || null);
            setShowBroadcastViewersModal(true);
        } catch (error) {
            toast.error('Failed to load viewer details');
            console.error(error);
        }
    };

    if (!mounted || loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <section className="px-4 md:px-8 py-8 w-full max-w-[1600px] mx-auto">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
                <div className="flex flex-col">
                    <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        Admin <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient">Dashboard</span>
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 mt-4">
                        <p className={`text-sm font-bold uppercase tracking-[0.2em] ${theme === 'light' ? 'text-slate-500' : 'text-purple-300/50'}`}>
                            System Overview • Control Center
                        </p>
                        <div className="h-4 w-px bg-white/10 hidden md:block" />
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setShowBroadcastModal(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest px-6"
                        >
                            <Bell className="w-4 h-4 mr-2" />
                            Quick Broadcast
                        </Button>
                    </div>
                </div>

                <div className="flex items-center gap-4">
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
                    <Button variant="danger" size="sm" onClick={logout}>
                        <LogOut className="w-4 h-4 mr-2" />
                        {t('logout')}
                    </Button>
                </div>
            </div>

            {/* System Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className={`relative overflow-hidden rounded-2xl backdrop-blur-xl border p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className={`text-xl font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('toggle_payment')}</h3>
                            <p className={theme === 'light' ? 'text-slate-500 text-sm font-medium' : 'text-purple-200 text-sm'}>Control if clients need to pay for access</p>
                        </div>
                        <button
                            onClick={togglePayment}
                            className={`relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-300 ${paymentEnabled ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30' : (theme === 'light' ? 'bg-slate-200' : 'bg-white/10')}`}
                        >
                            <span className={`inline-block h-7 w-7 transform rounded-full bg-white transition-transform duration-300 ${paymentEnabled ? 'translate-x-8' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>

                <div className={`relative overflow-hidden rounded-2xl backdrop-blur-xl border p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className={`text-xl font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('agent_system')}</h3>
                            <p className={theme === 'light' ? 'text-slate-500 text-sm font-medium' : 'text-purple-200 text-sm'}>Enable/Disable referral and commission system</p>
                        </div>
                        <button
                            onClick={toggleAgentSystem}
                            className={`relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-300 ${agentSystemEnabled ? 'bg-gradient-to-r from-indigo-500 to-blue-500 shadow-lg shadow-indigo-500/30' : (theme === 'light' ? 'bg-slate-200' : 'bg-white/10')}`}
                        >
                            <span className={`inline-block h-7 w-7 transform rounded-full bg-white transition-transform duration-300 ${agentSystemEnabled ? 'translate-x-8' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard label={t('active_shops')} value={stats?.totalShops || 0} icon={Store} color="blue" />
                <StatCard label={t('total_users')} value={stats?.totalUsers || 0} icon={Users} color="emerald" />
                <StatCard label={t('cashier')} value={stats?.totalCashiers || 0} icon={Users} color="indigo" />
                <StatCard label={t('inventory_manager')} value={stats?.totalManagers || 0} icon={Users} color="amber" />
                <StatCard label={t('agent')} value={stats?.totalAgents || 0} icon={Users} color="pink" />
                <StatCard label={t('earned_commission')} value={`${stats?.totalCommissionsPaid || 0} ETB`} icon={DollarSign} color="red" />
                <StatCard label="Monthly Active" value={stats?.monthlyActiveUsers || 0} icon={Activity} color="cyan" />
                <StatCard label={t('daily_revenue')} value={`${revenueData?.totalRevenue?.toLocaleString()} ETB`} icon={DollarSign} color="purple" />
            </div>

            {/* Revenue Overview Section */}
            {revenueData && (
                <div className={`backdrop-blur-xl border rounded-2xl p-8 mb-8 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="flex items-center justify-between mb-8">
                        <h3 className={`text-xl font-bold flex items-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                                <TrendingUp className="w-5 h-5 text-purple-400" />
                            </div>
                            Revenue Overview
                        </h3>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push('/admin/revenue')}
                            className={theme === 'light' ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'}
                        >
                            View Detailed Analytics →
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className={`text-center group p-4 rounded-xl transition-all duration-300 ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                            <p className={theme === 'light' ? 'text-slate-500 text-sm mb-2 font-bold uppercase tracking-widest' : 'text-purple-200 text-sm mb-2'}>Total Revenue</p>
                            <p className={`text-3xl font-bold ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                                {revenueData.totalRevenue?.toLocaleString() || 0} <span className="text-sm">ETB</span>
                            </p>
                        </div>
                        <div className={`text-center group p-4 rounded-xl transition-all duration-300 ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                            <p className={theme === 'light' ? 'text-slate-500 text-sm mb-2 font-bold uppercase tracking-widest' : 'text-purple-200 text-sm mb-2'}>MRR</p>
                            <p className={`text-3xl font-bold ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>
                                {revenueData.mrr?.toLocaleString() || 0} <span className="text-sm">ETB</span>
                            </p>
                            <p className={`text-[10px] uppercase tracking-tighter mt-1 ${theme === 'light' ? 'text-slate-400 font-black' : 'text-purple-300'}`}>Monthly Recurring</p>
                        </div>
                        <div className={`text-center group p-4 rounded-xl transition-all duration-300 ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                            <p className={theme === 'light' ? 'text-slate-500 text-sm mb-2 font-bold uppercase tracking-widest' : 'text-purple-200 text-sm mb-2'}>ARR</p>
                            <p className={`text-3xl font-bold ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                                {revenueData.arr?.toLocaleString() || 0} <span className="text-sm">ETB</span>
                            </p>
                            <p className={`text-[10px] uppercase tracking-tighter mt-1 ${theme === 'light' ? 'text-slate-400 font-black' : 'text-green-300'}`}>Annual Recurring</p>
                        </div>
                        <div className={`text-center group p-4 rounded-xl transition-all duration-300 ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                            <p className={theme === 'light' ? 'text-slate-500 text-sm mb-2 font-bold uppercase tracking-widest' : 'text-purple-200 text-sm mb-2'}>Growth Rate</p>
                            <p className={`text-3xl font-bold ${revenueData.growthRate >= 0 ? (theme === 'light' ? 'text-emerald-600' : 'text-emerald-400') : (theme === 'light' ? 'text-red-600' : 'text-red-400')}`}>
                                {revenueData.growthRate >= 0 ? '+' : ''}{revenueData.growthRate}%
                            </p>
                            <p className={`text-[10px] uppercase tracking-tighter mt-1 ${theme === 'light' ? 'text-slate-400 font-black' : 'text-purple-300'}`}>Month over Month</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Subscription Breakdown */}
                <div className={`backdrop-blur-xl border rounded-2xl p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-6 flex items-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        <div className="bg-blue-500/20 p-2 rounded-lg mr-3">
                            <Activity className="w-5 h-5 text-blue-400" />
                        </div>
                        Subscription Breakdown
                    </h3>
                    <div className="space-y-4">
                        {stats?.subscriptionBreakdown?.map((item, idx) => (
                            <div
                                key={idx}
                                onClick={() => handleShowSubscriptionDetails(item.subscription_status)}
                                className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 cursor-pointer group ${theme === 'light' ? 'bg-slate-50 border-slate-100 hover:bg-slate-100/80 hover:border-indigo-200' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                            >
                                <span className={`capitalize font-medium transition-colors ${theme === 'light' ? 'text-slate-600 group-hover:text-indigo-700' : 'text-purple-200 group-hover:text-white'}`}>{item.subscription_status}</span>
                                <div className="flex items-center gap-2">
                                    <span className={`font-bold text-lg ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.count}</span>
                                    <ArrowRight className="w-4 h-4 text-purple-400 opacity-0 group-hover:opacity-100 transition-all" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Churn Rate */}
                <div className={`backdrop-blur-xl border rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center text-center transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-6 uppercase tracking-wider ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{t('churn_rate')}</h3>
                    <div className="relative">
                        <div className={`text-6xl font-black mb-2 animate-pulse-subtle ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{stats?.churnRate || '0%'}</div>
                        <div className={`w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent`}></div>
                    </div>
                    <p className={`mt-4 font-medium ${theme === 'light' ? 'text-slate-500' : 'text-purple-200'}`}>{t('retention_impact')}</p>
                </div>
            </div>

            {/* Commission Management Table */}
            <div className={`backdrop-blur-xl border rounded-2xl p-6 shadow-2xl mb-8 transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <h3 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('commission_management')}</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className={`border-b ${theme === 'light' ? 'border-slate-100' : 'border-white/10'}`}>
                                <th className={`text-left py-4 px-4 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{t('agent')}</th>
                                <th className={`text-left py-4 px-4 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{t('shop')}</th>
                                <th className={`text-left py-4 px-4 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{t('price')}</th>
                                <th className={`text-left py-4 px-4 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{t('status')}</th>
                                <th className={`text-left py-4 px-4 text-xs font-bold uppercase tracking-widest text-right ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-50' : 'divide-white/5'}`}>
                            {commissions.map((c) => (
                                <tr key={c.id} className={`group transition-all duration-300 ${theme === 'light' ? 'hover:bg-slate-50/50' : 'hover:bg-white/5'}`}>
                                    <td className="py-4 px-4">
                                        <div className={`text-sm font-medium ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{c.agent_name}</div>
                                        <div className={`text-[10px] ${theme === 'light' ? 'text-slate-400 font-bold' : 'text-purple-300/60'}`}>{c.agent_email}</div>
                                    </td>
                                    <td className={`py-4 px-4 text-sm ${theme === 'light' ? 'text-slate-600 font-medium' : 'text-purple-200'}`}>{c.shop_name}</td>
                                    <td className={`py-4 px-4 text-sm font-black ${theme === 'light' ? 'text-indigo-700' : 'text-indigo-400'}`}>{c.amount} ETB</td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tighter ${c.status === 'paid'
                                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                            : c.status === 'pending'
                                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                            }`}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right space-x-2">
                                        {c.status === 'pending' && (
                                            <>
                                                <Button size="sm" variant="success" onClick={() => updateCommissionStatus(c.id, 'paid')}>{t('pay')}</Button>
                                                <Button size="sm" variant="danger" onClick={() => updateCommissionStatus(c.id, 'cancelled')}>{t('cancel')}</Button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {commissions.length === 0 && <div className="text-center py-8 text-purple-300/40 italic">{t('no_records')}</div>}
                </div>
            </div>

            {/* Dashboard Footer Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Statistics Visualization could go here later */}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className={`backdrop-blur-xl border rounded-2xl p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('recent_broadcasts')}</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {broadcasts.map((b, idx) => (
                            <div key={idx} className={`p-4 rounded-xl border ${theme === 'light' ? 'bg-slate-50 border-slate-100' : 'bg-white/5 border-white/10'}`}>
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${b.type === 'info' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                            {b.type}
                                        </span>
                                        {b.target_role && b.target_role !== 'All' && (
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${theme === 'light' ? 'bg-indigo-100 text-indigo-600' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                                {b.target_role}
                                            </span>
                                        )}
                                    </div>
                                    <span className={`text-[10px] font-bold ${theme === 'light' ? 'text-slate-400 underline underline-offset-4 decoration-indigo-200' : 'text-purple-300'}`}>{new Date(b.sent_at).toLocaleDateString()}</span>
                                </div>
                                <p className={`text-sm leading-relaxed mb-3 ${theme === 'light' ? 'text-slate-600 font-medium' : 'text-purple-100'}`}>{b.message}</p>
                                <div className={`flex items-center justify-between pt-2 border-t ${theme === 'light' ? 'border-slate-200' : 'border-white/10'}`}>
                                    <button
                                        onClick={() => handleViewBroadcastViewers(b.id)}
                                        className={`flex items-center gap-1.5 hover:opacity-75 transition-opacity group`}
                                        title="View Viewer Details"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
                                        </svg>
                                        <span className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-500' : 'text-emerald-400'} underline decoration-dotted underline-offset-2`}>
                                            {b.unique_views || b.view_count || 0} views
                                        </span>
                                    </button>
                                    {b.target_role && b.target_role !== 'All' && (
                                        <span className={`text-[10px] font-medium ${theme === 'light' ? 'text-slate-400' : 'text-purple-400'}`}>
                                            Sent to: {b.target_role}s
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={`backdrop-blur-xl border rounded-2xl p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('activity_logs')}</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {logs.map((l, idx) => (
                            <div key={idx} className={`flex items-start space-x-4 p-3 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                <div className="bg-purple-500/20 p-2 rounded-lg mt-1 border border-purple-500/30">
                                    <Activity className="w-4 h-4 text-purple-400" />
                                </div>
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-white'}`}>
                                        <span className={`font-black ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>{l.user_name || 'System'}</span> {l.action}
                                    </p>
                                    <p className={`text-xs mt-0.5 uppercase tracking-tighter font-bold ${theme === 'light' ? 'text-slate-400' : 'text-purple-200/60'}`}>{l.description}</p>
                                    <p className={`text-[10px] mt-2 font-mono font-bold ${theme === 'light' ? 'text-slate-400' : 'text-purple-400'}`}>{new Date(l.created_at).toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Broadcast Modal */}
            <Modal
                isOpen={showBroadcastModal}
                onClose={() => setShowBroadcastModal(false)}
                title="System Broadcast Protocol"
                className={`backdrop-blur-2xl border transition-colors duration-300 ${theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'bg-slate-900/90 border-white/20'}`}
            >
                <div className="space-y-6 p-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={`block text-xs font-black mb-2 uppercase tracking-[0.2em] ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>Priority</label>
                            <select
                                value={broadcastData.type}
                                onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
                                className={`w-full px-4 py-3 border rounded-xl outline-none focus:border-indigo-500 font-bold ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
                            >
                                <option value="info" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Info</option>
                                <option value="warning" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Warning</option>
                            </select>
                        </div>
                        <div>
                            <label className={`block text-xs font-black mb-2 uppercase tracking-[0.2em] ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>Target</label>
                            <select
                                value={broadcastData.target_role || ''}
                                onChange={(e) => setBroadcastData({ ...broadcastData, target_role: e.target.value || null })}
                                className={`w-full px-4 py-3 border rounded-xl outline-none focus:border-indigo-500 font-bold ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
                            >
                                <option value="" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>All</option>
                                <option value="Agent" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Agents</option>
                                <option value="Shop Owner" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Shop Owners</option>
                                <option value="Cashier" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Cashiers</option>
                                <option value="Waiter" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Waiters</option>
                                <option value="Inventory Manager" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Inventory Managers</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-xs font-black mb-2 uppercase tracking-[0.2em] ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>Message</label>
                        <textarea
                            value={broadcastData.message}
                            onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
                            rows={4}
                            className={`w-full px-4 py-3 border rounded-xl outline-none focus:border-indigo-500 resize-none font-medium ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
                            placeholder="Enter transmission data..."
                        />
                    </div>
                    <div className="flex gap-4">
                        <Button variant="secondary" onClick={() => setShowBroadcastModal(false)} className="flex-1">Cancel</Button>
                        <Button onClick={sendBroadcast} disabled={!broadcastData.message} className="flex-[2] bg-indigo-600">Send</Button>
                    </div>
                </div>
            </Modal>

            {/* Subscription Modal */}
            <Modal
                isOpen={showSubscriptionModal}
                onClose={() => setShowSubscriptionModal(false)}
                title={`${selectedSubscription} Subscribers`}
                className={`backdrop-blur-2xl border transition-colors duration-300 ${theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50 text-slate-900' : 'bg-slate-900/90 border-white/20'}`}
            >
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    <table className="w-full">
                        <thead>
                            <tr className={`border-b ${theme === 'light' ? 'border-slate-100' : 'border-white/10'}`}>
                                <th className={`text-left py-3 px-4 text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>User</th>
                                <th className={`text-left py-3 px-4 text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>Email</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-50' : 'divide-white/5'}`}>
                            {shopsByStatusDetails.map((s) => (
                                <tr key={s.id} className={theme === 'light' ? 'hover:bg-slate-50/50' : 'hover:bg-white/5'}>
                                    <td className="py-3 px-4">
                                        <div className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                            {s.name}
                                            {s.business_type && (
                                                <span className={`ml-2 text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest border ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                                                    {s.business_type}
                                                </span>
                                            )}
                                        </div>
                                        <div className={`text-[10px] uppercase font-bold text-indigo-400`}>Owner: {s.owner_name}</div>
                                    </td>
                                    <td className={`py-3 px-4 text-sm ${theme === 'light' ? 'text-slate-500' : 'text-purple-200'}`}>{s.owner_email}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex justify-end">
                    <Button onClick={() => setShowSubscriptionModal(false)} variant="secondary">Close</Button>
                </div>
            </Modal>

            {/* User Shops Modal */}
            <Modal
                isOpen={showUserShopsModal}
                onClose={() => setShowUserShopsModal(false)}
                title={`Shops Owned by ${selectedUserForShops?.name}`}
                className={`backdrop-blur-2xl border transition-colors duration-300 ${theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50 text-slate-900' : 'bg-slate-900/90 border-white/20'}`}
            >
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    <div className="grid grid-cols-1 gap-4">
                        {userShopsDetails.map((shop) => (
                            <div key={shop.id} className={`p-4 rounded-xl border flex items-center justify-between ${theme === 'light' ? 'bg-slate-50 border-slate-100' : 'bg-white/5 border-white/10'}`}>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-black text-xl">
                                        {shop.logo_url ? <img src={shop.logo_url} alt="" className="w-full h-full object-cover rounded-lg" /> : shop.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className={`font-bold flex items-center gap-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                            {shop.name}
                                            {shop.business_type && (
                                                <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest border ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                                                    {shop.business_type}
                                                </span>
                                            )}
                                        </h4>
                                        <p className={`text-xs font-bold uppercase tracking-tighter ${shop.subscription_status === 'paid' ? 'text-emerald-500' : 'text-amber-400'}`}>
                                            {shop.subscription_status}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-purple-300/50'}`}>Expiry</p>
                                    <p className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                        {shop.subscription_expiry ? new Date(shop.subscription_expiry).toLocaleDateString() : 'N/A'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <Button onClick={() => setShowUserShopsModal(false)} variant="secondary">Close</Button>
                </div>
            </Modal>

            {/* Broadcast Viewers Modal */}
            <Modal
                isOpen={showBroadcastViewersModal}
                onClose={() => setShowBroadcastViewersModal(false)}
                title="Broadcast Reach Analysis"
                className={`backdrop-blur-2xl border transition-colors duration-300 ${theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50 text-slate-900' : 'bg-slate-900/90 border-white/20'}`}
            >
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    {selectedBroadcastStats && (
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className={`p-4 rounded-xl border ${theme === 'light' ? 'bg-indigo-50 border-indigo-100' : 'bg-indigo-500/10 border-indigo-500/20'}`}>
                                <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${theme === 'light' ? 'text-indigo-400' : 'text-indigo-300/60'}`}>Total Impressions</p>
                                <p className={`text-2xl font-black ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>{selectedBroadcastStats.total_impressions}</p>
                            </div>
                            <div className={`p-4 rounded-xl border ${theme === 'light' ? 'bg-emerald-50 border-emerald-100' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                                <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${theme === 'light' ? 'text-emerald-400' : 'text-emerald-300/60'}`}>Unique Viewers</p>
                                <p className={`text-2xl font-black ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}>{selectedBroadcastStats.unique_views}</p>
                            </div>
                        </div>
                    )}

                    <h4 className={`text-xs font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Recent Viewers</h4>

                    {selectedBroadcastViewers.length === 0 ? (
                        <div className="text-center py-8 opacity-40 italic">No one has viewed this yet</div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className={`border-b ${theme === 'light' ? 'border-slate-100' : 'border-white/10'}`}>
                                    <th className={`text-left py-2 px-3 text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>User</th>
                                    <th className={`text-left py-2 px-3 text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Role</th>
                                    <th className={`text-right py-2 px-3 text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Viewed</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-50' : 'divide-white/5'}`}>
                                {selectedBroadcastViewers.map((viewer, idx) => (
                                    <tr key={idx} className={theme === 'light' ? 'hover:bg-slate-50/50' : 'hover:bg-white/5'}>
                                        <td className="py-2 px-3">
                                            <div className={`text-xs font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{viewer.name}</div>
                                            <div className={`text-[9px] ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>{viewer.email}</div>
                                        </td>
                                        <td className="py-2 px-3">
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest border ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                                                {viewer.role}
                                            </span>
                                        </td>
                                        <td className={`py-2 px-3 text-right text-[10px] font-mono font-bold ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>
                                            {new Date(viewer.viewed_at).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
                <div className="mt-6 flex justify-end">
                    <Button onClick={() => setShowBroadcastViewersModal(false)} variant="secondary">Close</Button>
                </div>
            </Modal>
        </section>
    );
}
