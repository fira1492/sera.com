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
    FileText
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AdminDashboard() {
    const { user, loading: authLoading, logout } = useAuth();
    const { theme, mounted } = useSettings();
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

    if (!mounted || loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <section className="px-4 md:px-8 py-8 w-full max-w-[1600px] mx-auto">
            <div className="hidden md:flex flex-col mb-12">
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

            {/* System Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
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

                <div className="relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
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
                <StatCard label="Total Shops" value={stats?.totalShops || 0} icon={Store} color="blue" />
                <StatCard label="Total Users" value={stats?.totalUsers || 0} icon={Users} color="emerald" />
                <StatCard label="Monthly Active" value={stats?.monthlyActiveUsers || 0} icon={Activity} color="amber" />
                <StatCard label="Revenue" value={`${revenueData?.totalRevenue?.toLocaleString()} ETB`} icon={DollarSign} color="purple" />
            </div>

            {/* Revenue Overview Section */}
            {revenueData && (
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-8 shadow-2xl">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-bold text-white flex items-center">
                            <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                                <TrendingUp className="w-5 h-5 text-purple-400" />
                            </div>
                            Revenue Overview
                        </h3>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push('/admin/revenue')}
                            className="bg-white/5 hover:bg-white/10 border-white/10 text-white"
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
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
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
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center text-center">
                    <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider text-purple-300">Churn Rate</h3>
                    <div className="relative">
                        <div className="text-6xl font-black text-white mb-2">{stats?.churnRate || '0%'}</div>
                        <div className="w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
                    </div>
                    <p className="text-purple-200 mt-4 font-medium">Last 30 days retention impact</p>
                </div>
            </div>

            {/* Commission Management Table */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl mb-8">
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
                                                <Button size="sm" variant="success" onClick={() => updateCommissionStatus(c.id, 'paid')}>Pay</Button>
                                                <Button size="sm" variant="danger" onClick={() => updateCommissionStatus(c.id, 'cancelled')}>Cancel</Button>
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

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl mb-8">
                <h3 className="text-xl font-bold text-white mb-6">Recent Users</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Name</th>
                                <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Email</th>
                                <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Role</th>
                                <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest">Status</th>
                                <th className="text-left py-4 px-4 text-xs font-bold text-purple-300 uppercase tracking-widest text-right text-indigo-300">Shop ID</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {users.slice(0, 5).map((u) => (
                                <tr key={u.id} className="group hover:bg-white/5 transition-all duration-300">
                                    <td className="py-4 px-4 text-sm text-white font-medium">{u.name}</td>
                                    <td className="py-4 px-4 text-sm text-purple-200">{u.email}</td>
                                    <td className="py-4 px-4 text-sm text-purple-200">{u.role}</td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tighter ${u.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                            {u.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-sm text-right font-mono text-indigo-300">#{u.shop_id || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
                    <h3 className="text-xl font-bold text-white mb-6">Recent Broadcasts</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {broadcasts.map((b, idx) => (
                            <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/10">
                                <div className="flex items-start justify-between mb-2">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${b.type === 'info' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                        {b.type}
                                    </span>
                                    <span className="text-[10px] text-purple-300 font-medium">{new Date(b.sent_at).toLocaleDateString()}</span>
                                </div>
                                <p className="text-sm text-purple-100 leading-relaxed">{b.message}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
                    <h3 className="text-xl font-bold text-white mb-6">Activity Logs</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {logs.map((l, idx) => (
                            <div key={idx} className="flex items-start space-x-4 p-3 rounded-xl hover:bg-white/5 transition-all">
                                <div className="bg-purple-500/20 p-2 rounded-lg mt-1 border border-purple-500/30">
                                    <Activity className="w-4 h-4 text-purple-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-white font-medium">
                                        <span className="text-purple-300 font-black">{l.user_name || 'System'}</span> {l.action}
                                    </p>
                                    <p className="text-xs text-purple-200/60 mt-0.5 uppercase tracking-tighter font-bold">{l.description}</p>
                                    <p className="text-[10px] text-purple-400 mt-2 font-mono">{new Date(l.created_at).toLocaleString()}</p>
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
                className="bg-slate-900/90 backdrop-blur-2xl border border-white/20"
            >
                <div className="space-y-6 p-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-black text-purple-400 mb-2 uppercase tracking-[0.2em]">Priority</label>
                            <select
                                value={broadcastData.type}
                                onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-500"
                            >
                                <option value="info" className="bg-slate-900">Info</option>
                                <option value="warning" className="bg-slate-900">Warning</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-black text-purple-400 mb-2 uppercase tracking-[0.2em]">Target</label>
                            <select
                                value={broadcastData.target_role || ''}
                                onChange={(e) => setBroadcastData({ ...broadcastData, target_role: e.target.value || null })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-500"
                            >
                                <option value="" className="bg-slate-900">All</option>
                                <option value="Agent" className="bg-slate-900">Agents</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-black text-purple-400 mb-2 uppercase tracking-[0.2em]">Message</label>
                        <textarea
                            value={broadcastData.message}
                            onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
                            rows={4}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-purple-500 resize-none"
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
                className="bg-slate-900/90 backdrop-blur-2xl border border-white/20"
            >
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-3 px-4 text-[10px] font-black text-purple-300 uppercase tracking-widest">User</th>
                                <th className="text-left py-3 px-4 text-[10px] font-black text-purple-300 uppercase tracking-widest">Email</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {users.filter(u => u.subscription_status === selectedSubscription).map((u) => (
                                <tr key={u.id}>
                                    <td className="py-3 px-4 text-sm text-white">{u.shop_name || u.name}</td>
                                    <td className="py-3 px-4 text-sm text-purple-200">{u.email}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex justify-end">
                    <Button onClick={() => setShowSubscriptionModal(false)} variant="secondary">Close</Button>
                </div>
            </Modal>
        </section>
    );
}
