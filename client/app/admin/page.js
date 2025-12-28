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
    Store,
    Users,
    DollarSign,
    TrendingUp,
    LogOut,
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
    FileText
} from 'lucide-react';

export default function AdminDashboard() {
    const { user, loading: authLoading, logout } = useAuth();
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

    const handleShowSubscriptionDetails = (status) => {
        setSelectedSubscription(status);
        setShowSubscriptionModal(true);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
            </div>

            {/* Header */}
            <header className="relative bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-xl">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                Admin Dashboard
                            </h1>
                            <p className="text-purple-200 mt-1">Welcome back, {user?.name}</p>
                        </div>
                        <div className="flex items-center space-x-2 md:space-x-4">
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => router.push('/admin/revenue')}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                            >
                                <DollarSign className="w-4 h-4 md:mr-2" />
                                <span className="hidden md:inline">Revenue</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push('/sales')}
                                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                            >
                                <FileText className="w-4 h-4 md:mr-2" />
                                <span className="hidden md:inline">Sales History</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push('/admin/broadcast')}
                                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                            >
                                <Send className="w-4 h-4 md:mr-2" />
                                <span className="hidden md:inline">Telegram Broadcast</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowBroadcastModal(true)}
                                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                            >
                                <Bell className="w-4 h-4 md:mr-2" />
                                <span className="hidden md:inline">Broadcast</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push('/admin/controls')}
                                className="bg-yellow-500/10 hover:bg-yellow-500/20 border-yellow-400/30 text-yellow-200"
                            >
                                <Zap className="w-4 h-4 md:mr-2" />
                                <span className="hidden md:inline">Enterprise Controls</span>
                            </Button>
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={logout}
                                className="bg-red-500/20 hover:bg-red-500/30 border-red-400/50 text-red-200"
                            >
                                <LogOut className="w-4 h-4 md:mr-2" />
                                <span className="hidden md:inline">Logout</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative container mx-auto px-4 py-8">
                {/* System Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1">Payment Requirement</h3>
                                <p className="text-purple-200 text-sm">Control if clients need to pay for access</p>
                            </div>
                            <button
                                onClick={togglePayment}
                                className={`relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-300 ${paymentEnabled ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30' : 'bg-white/10'}`}
                            >
                                <span className={`inline-block h-7 w-7 transform rounded-full bg-white transition-transform duration-300 ${paymentEnabled ? 'translate-x-8' : 'translate-x-1'}`} />
                            </button>
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1">Agent System</h3>
                                <p className="text-purple-200 text-sm">Enable/Disable referral and commission system</p>
                            </div>
                            <button
                                onClick={toggleAgentSystem}
                                className={`relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-300 ${agentSystemEnabled ? 'bg-gradient-to-r from-indigo-500 to-blue-500 shadow-lg shadow-indigo-500/30' : 'bg-white/10'}`}
                            >
                                <span className={`inline-block h-7 w-7 transform rounded-full bg-white transition-transform duration-300 ${agentSystemEnabled ? 'translate-x-8' : 'translate-x-1'}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Shops */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl group hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-purple-200 text-sm font-medium uppercase tracking-wider">Total Shops</p>
                            <div className="bg-blue-500/20 p-3 rounded-xl">
                                <Store className="w-6 h-6 text-blue-400" />
                            </div>
                        </div>
                        <h3 className="text-4xl font-bold text-white">{stats?.totalShops || 0}</h3>
                    </div>

                    {/* Users */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl group hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-purple-200 text-sm font-medium uppercase tracking-wider">Total Users</p>
                            <div className="bg-green-500/20 p-3 rounded-xl">
                                <Users className="w-6 h-6 text-green-400" />
                            </div>
                        </div>
                        <h3 className="text-4xl font-bold text-white">{stats?.totalUsers || 0}</h3>
                    </div>

                    {/* Active Users */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl group hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-purple-200 text-sm font-medium uppercase tracking-wider">Monthly Active</p>
                            <div className="bg-yellow-500/20 p-3 rounded-xl">
                                <Activity className="w-6 h-6 text-yellow-400" />
                            </div>
                        </div>
                        <h3 className="text-4xl font-bold text-white">{stats?.monthlyActiveUsers || 0}</h3>
                    </div>

                    {/* Revenue */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl group hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-purple-200 text-sm font-medium uppercase tracking-wider">Revenue</p>
                            <div className="bg-purple-500/20 p-3 rounded-xl">
                                <DollarSign className="w-6 h-6 text-purple-400" />
                            </div>
                        </div>
                        <h3 className="text-4xl font-bold text-white">
                            {revenueData?.totalRevenue?.toLocaleString() || 0} <span className="text-lg text-purple-300">ETB</span>
                        </h3>
                    </div>
                </div>

                {/* Revenue Overview Section */}
                {revenueData && (
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 mb-8 shadow-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white flex items-center">
                                <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                                    <TrendingUp className="w-5 h-5 text-purple-400" />
                                </div>
                                Revenue Overview
                            </h3>
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => router.push('/admin/revenue')}
                                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                            >
                                View Detailed Analytics →
                            </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <div className="text-center group p-4 rounded-xl hover:bg-white/5 transition-all duration-300">
                                <p className="text-purple-200 text-sm mb-2">Total Revenue</p>
                                <p className="text-3xl font-bold text-blue-400">
                                    {revenueData.totalRevenue?.toLocaleString() || 0} <span className="text-sm">ETB</span>
                                </p>
                            </div>
                            <div className="text-center group p-4 rounded-xl hover:bg-white/5 transition-all duration-300">
                                <p className="text-purple-200 text-sm mb-2">MRR</p>
                                <p className="text-3xl font-bold text-purple-400">
                                    {revenueData.mrr?.toLocaleString() || 0} <span className="text-sm">ETB</span>
                                </p>
                                <p className="text-[10px] text-purple-300 mt-1 uppercase tracking-tighter">Monthly Recurring</p>
                            </div>
                            <div className="text-center group p-4 rounded-xl hover:bg-white/5 transition-all duration-300">
                                <p className="text-purple-200 text-sm mb-2">ARR</p>
                                <p className="text-3xl font-bold text-green-400">
                                    {revenueData.arr?.toLocaleString() || 0} <span className="text-sm">ETB</span>
                                </p>
                                <p className="text-[10px] text-green-300 mt-1 uppercase tracking-tighter">Annual Recurring</p>
                            </div>
                            <div className="text-center group p-4 rounded-xl hover:bg-white/5 transition-all duration-300">
                                <p className="text-purple-200 text-sm mb-2">Growth Rate</p>
                                <p className={`text-3xl font-bold ${revenueData.growthRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {revenueData.growthRate >= 0 ? '+' : ''}{revenueData.growthRate}%
                                </p>
                                <p className="text-[10px] text-purple-300 mt-1 uppercase tracking-tighter">Month over Month</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Subscription Breakdown */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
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
                                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
                                >
                                    <span className="text-purple-200 capitalize font-medium group-hover:text-white transition-colors">{item.subscription_status}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-white text-lg">{item.count}</span>
                                        <ArrowRight className="w-4 h-4 text-purple-400 opacity-0 group-hover:opacity-100 transition-all" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Churn Rate */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center text-center">
                        <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider text-purple-300">Churn Rate</h3>
                        <div className="relative">
                            <div className="text-6xl font-black text-white mb-2">{stats?.churnRate || '0%'}</div>
                            <div className="w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
                        </div>
                        <p className="text-purple-200 mt-4 font-medium">Last 30 days retention impact</p>
                    </div>
                </div>

                {/* Commission Management Table */}
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl mb-8">
                    <h3 className="text-xl font-bold text-white mb-6">Commission Management</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Agent</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Shop</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Amount</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Status</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {commissions.map((c) => (
                                    <tr key={c.id} className="group hover:bg-white/5 transition-all duration-300">
                                        <td className="py-4 px-4">
                                            <div className="text-sm text-white font-medium">{c.agent_name}</div>
                                            <div className="text-[10px] text-purple-300/60">{c.agent_email}</div>
                                        </td>
                                        <td className="py-4 px-4 text-sm text-purple-200">{c.shop_name}</td>
                                        <td className="py-4 px-4 text-sm font-black text-indigo-400">{c.amount} ETB</td>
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
                                                    <Button
                                                        size="sm"
                                                        variant="success"
                                                        onClick={() => updateCommissionStatus(c.id, 'paid')}
                                                    >
                                                        Pay
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="danger"
                                                        onClick={() => updateCommissionStatus(c.id, 'cancelled')}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {commissions.length === 0 && <div className="text-center py-8 text-purple-300/40 italic">No commission records found</div>}
                    </div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl mb-8">
                    <h3 className="text-xl font-bold text-white mb-6">Recent Users</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Name</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Email</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Role</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Status</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest text-right">Shop ID</th>
                                    <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {users.slice(0, 5).map((user) => (
                                    <tr key={user.id} className="group hover:bg-white/5 transition-all duration-300">
                                        <td className="py-4 px-4 text-sm text-white font-medium">{user.name}</td>
                                        <td className="py-4 px-4 text-sm text-purple-200">{user.email}</td>
                                        <td className="py-4 px-4 text-sm text-purple-200">{user.role}</td>
                                        <td className="py-4 px-4">
                                            <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tighter ${user.status === 'active'
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                }`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-sm text-right font-mono text-indigo-300">
                                            #{user.shop_id || 'N/A'}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <Button
                                                size="sm"
                                                variant={user.status === 'active' ? 'danger' : 'success'}
                                                onClick={() =>
                                                    toggleUserStatus(user.id, user.status === 'active' ? 'banned' : 'active')
                                                }
                                                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                            >
                                                {user.status === 'active' ? 'Ban' : 'Activate'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Active Agents Management */}
                {agentSystemEnabled && (
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl mb-8">
                        <h3 className="text-xl font-bold text-white mb-6">Active Agents</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Agent</th>
                                        <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Contact</th>
                                        <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Status</th>
                                        <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {users.filter(u => u.role === 'Agent').map((agent) => (
                                        <tr key={agent.id} className="group hover:bg-white/5 transition-all duration-300">
                                            <td className="py-4 px-4">
                                                <div className="text-sm text-white font-medium">{agent.name}</div>
                                                <div className="text-[10px] text-purple-300/60">Joined: {new Date(agent.created_at).toLocaleDateString()}</div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="text-sm text-purple-200">{agent.email}</div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tighter ${agent.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                                    {agent.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-right space-x-2">
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={() => sendAgentReport(agent.id)}
                                                    className="bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 border-indigo-500/30"
                                                >
                                                    <Send className="w-3 h-3 mr-2" />
                                                    Send Report
                                                </Button>
                                                <Button size="sm" variant="danger" onClick={() => toggleUserStatus(agent.id, agent.status === 'active' ? 'banned' : 'active')}>
                                                    {agent.status === 'active' ? 'Ban' : 'Unban'}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {users.filter(u => u.role === 'Agent').length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="py-8 text-center text-purple-300/50 italic">
                                                No agents found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Broadcasts */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6">Recent Broadcasts</h3>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {broadcasts.map((broadcast, idx) => (
                                <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                                    <div className="flex items-start justify-between mb-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${broadcast.type === 'info' ? 'bg-blue-500/20 text-blue-400' :
                                            broadcast.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                                                'bg-red-500/20 text-red-400'
                                            }`}>
                                            {broadcast.type}
                                        </span>
                                        <span className="text-[10px] text-purple-300 font-medium">
                                            {new Date(broadcast.sent_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-purple-100 leading-relaxed">{broadcast.message}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Activity Logs */}
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6">Activity Logs</h3>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {logs.map((log, idx) => (
                                <div key={idx} className="flex items-start space-x-4 p-3 rounded-xl hover:bg-white/5 transition-all duration-300">
                                    <div className="bg-purple-500/20 p-2 rounded-lg mt-1">
                                        <Activity className="w-4 h-4 text-purple-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-white font-medium">
                                            <span className="text-purple-300">{log.user_name || 'System'}</span> {log.action}
                                        </p>
                                        <p className="text-xs text-purple-200/60 mt-0.5">{log.description}</p>
                                        <p className="text-[10px] text-purple-400 mt-2 font-mono">
                                            {new Date(log.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            {/* Broadcast Modal */}
            <Modal
                isOpen={showBroadcastModal}
                onClose={() => setShowBroadcastModal(false)}
                title="System Broadcast Protocol"
                className="bg-slate-900/90 backdrop-blur-2xl border border-white/20 shadow-[0_0_50px_-12px_rgba(168,85,247,0.3)]"
            >
                <div className="space-y-8 p-4">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="animate-slide-up">
                            <label className="block text-xs font-black text-purple-400 mb-3 uppercase tracking-[0.2em]">Priority Level</label>
                            <select
                                value={broadcastData.type}
                                onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
                                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all outline-none appearance-none cursor-pointer"
                            >
                                <option value="info" className="bg-slate-900">Normal (Info)</option>
                                <option value="warning" className="bg-slate-900">High (Warning)</option>
                                <option value="maintenance" className="bg-slate-900">Critical (Maintenance)</option>
                            </select>
                        </div>
                        <div className="animate-slide-up delay-75">
                            <label className="block text-xs font-black text-purple-400 mb-3 uppercase tracking-[0.2em]">Target Audience</label>
                            <select
                                value={broadcastData.target_role || ''}
                                onChange={(e) => setBroadcastData({ ...broadcastData, target_role: e.target.value || null })}
                                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all outline-none appearance-none cursor-pointer"
                            >
                                <option value="" className="bg-slate-900">All Users</option>
                                <option value="Agent" className="bg-slate-900">Agents Only</option>
                                <option value="Shop Owner" className="bg-slate-900">Shop Owners Only</option>
                            </select>
                        </div>
                    </div>

                    <div className="animate-slide-up delay-150">
                        <label className="block text-xs font-black text-purple-400 mb-3 uppercase tracking-[0.2em]">Transmission Data</label>
                        <textarea
                            value={broadcastData.message}
                            onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
                            rows={5}
                            className="w-full px-6 py-5 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all outline-none resize-none placeholder:text-gray-600 font-medium"
                            placeholder="Describe the system event or update..."
                        />
                    </div>

                    <div className="flex gap-4 animate-slide-up delay-200">
                        <Button
                            variant="secondary"
                            onClick={() => setShowBroadcastModal(false)}
                            className="flex-1 py-4 bg-white/5 hover:bg-white/10 border-white/10 text-white font-bold rounded-2xl"
                        >
                            Abort
                        </Button>
                        <Button
                            onClick={sendBroadcast}
                            disabled={!broadcastData.message}
                            className="flex-[2] py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border-0 text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-purple-500/20"
                        >
                            Initialize Broadcast
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Subscription Details Modal */}
            <Modal
                isOpen={showSubscriptionModal}
                onClose={() => setShowSubscriptionModal(false)}
                title={`${selectedSubscription ? selectedSubscription.charAt(0).toUpperCase() + selectedSubscription.slice(1) : ''} Subscribers`}
                className="bg-slate-900/90 backdrop-blur-2xl border border-white/20"
            >
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-1">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-3 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Shop/User</th>
                                <th className="text-left py-3 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Contact</th>
                                <th className="text-left py-3 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {users.filter(u => u.subscription_status === selectedSubscription).length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="py-8 text-center text-purple-300/50 italic">
                                        No users found with this subscription status.
                                    </td>
                                </tr>
                            ) : (
                                users.filter(u => u.subscription_status === selectedSubscription).map((u) => (
                                    <tr key={u.id} className="group hover:bg-white/5 transition-all">
                                        <td className="py-3 px-4">
                                            <div className="text-sm text-white font-medium">{u.shop_name || u.name}</div>
                                            {u.shop_name && <div className="text-[10px] text-purple-300/60">Owner: {u.name}</div>}
                                        </td>
                                        <td className="py-3 px-4 text-sm text-purple-200">{u.email}</td>
                                        <td className="py-3 px-4 text-xs text-purple-300/60">
                                            {new Date(u.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex justify-end">
                    <Button onClick={() => setShowSubscriptionModal(false)} variant="secondary">
                        Close
                    </Button>
                </div>
            </Modal>
        </div>
    );
}

