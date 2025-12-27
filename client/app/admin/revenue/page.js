'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import {
    DollarSign,
    TrendingUp,
    TrendingDown,
    LogOut,
    CreditCard,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    CheckCircle,
    XCircle,
    Clock,
} from 'lucide-react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Area,
    AreaChart
} from 'recharts';

export default function AdminRevenuePage() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [revenueData, setRevenueData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'Admin') {
            router.push('/login');
            return;
        }
        fetchRevenueData();
    }, [user, router]);

    const fetchRevenueData = async () => {
        try {
            const response = await api.get('/admin/revenue-analytics');
            setRevenueData(response.data.analytics);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load revenue data');
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-400 border-t-transparent"></div>
                    <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-4 border-purple-400 opacity-20"></div>
                </div>
            </div>
        );
    }

    const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white/95 backdrop-blur-xl p-4 rounded-xl shadow-2xl border border-purple-200">
                    <p className="font-semibold text-gray-900 mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: <span className="font-bold">{entry.value.toLocaleString()} ETB</span>
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-700"></div>
            </div>

            {/* Header */}
            <header className="relative bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-xl">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                Revenue Analytics
                            </h1>
                            <p className="text-purple-200 mt-1">Comprehensive financial insights</p>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push('/admin')}
                                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                            >
                                ← Back
                            </Button>
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={logout}
                                className="bg-red-500/20 hover:bg-red-500/30 border-red-400/50 text-red-200"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative container mx-auto px-4 py-8">
                {/* Key Metrics - Glassmorphism Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Revenue */}
                    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl border border-white/20 p-6 hover:scale-105 transition-transform duration-300 shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 to-cyan-600/0 group-hover:from-blue-600/10 group-hover:to-cyan-600/10 transition-all duration-300"></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-blue-200 text-sm font-medium uppercase tracking-wider">Total Revenue</p>
                                <div className="bg-blue-500/30 p-3 rounded-xl">
                                    <DollarSign className="w-6 h-6 text-blue-300" />
                                </div>
                            </div>
                            <h3 className="text-4xl font-bold text-white mb-2">
                                {revenueData?.totalRevenue.toLocaleString()}
                            </h3>
                            <p className="text-blue-200 text-sm">Ethiopian Birr (ETB)</p>
                        </div>
                    </div>

                    {/* MRR */}
                    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-white/20 p-6 hover:scale-105 transition-transform duration-300 shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:to-pink-600/10 transition-all duration-300"></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-purple-200 text-sm font-medium uppercase tracking-wider">MRR</p>
                                <div className="bg-purple-500/30 p-3 rounded-xl">
                                    <Calendar className="w-6 h-6 text-purple-300" />
                                </div>
                            </div>
                            <h3 className="text-4xl font-bold text-white mb-2">
                                {revenueData?.mrr.toLocaleString()}
                            </h3>
                            <p className="text-purple-200 text-sm">Monthly Recurring</p>
                        </div>
                    </div>

                    {/* ARR */}
                    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl border border-white/20 p-6 hover:scale-105 transition-transform duration-300 shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-600/0 to-emerald-600/0 group-hover:from-green-600/10 group-hover:to-emerald-600/10 transition-all duration-300"></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-green-200 text-sm font-medium uppercase tracking-wider">ARR</p>
                                <div className="bg-green-500/30 p-3 rounded-xl">
                                    <TrendingUp className="w-6 h-6 text-green-300" />
                                </div>
                            </div>
                            <h3 className="text-4xl font-bold text-white mb-2">
                                {revenueData?.arr.toLocaleString()}
                            </h3>
                            <p className="text-green-200 text-sm">Annual Recurring</p>
                        </div>
                    </div>

                    {/* Growth Rate */}
                    <div className={`group relative overflow-hidden rounded-2xl backdrop-blur-xl border border-white/20 p-6 hover:scale-105 transition-transform duration-300 shadow-2xl ${revenueData?.growthRate >= 0
                        ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20'
                        : 'bg-gradient-to-br from-red-500/20 to-orange-500/20'
                        }`}>
                        <div className={`absolute inset-0 transition-all duration-300 ${revenueData?.growthRate >= 0
                            ? 'bg-gradient-to-br from-emerald-600/0 to-teal-600/0 group-hover:from-emerald-600/10 group-hover:to-teal-600/10'
                            : 'bg-gradient-to-br from-red-600/0 to-orange-600/0 group-hover:from-red-600/10 group-hover:to-orange-600/10'
                            }`}></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-4">
                                <p className={`text-sm font-medium uppercase tracking-wider ${revenueData?.growthRate >= 0 ? 'text-emerald-200' : 'text-red-200'
                                    }`}>Growth Rate</p>
                                <div className={`p-3 rounded-xl ${revenueData?.growthRate >= 0 ? 'bg-emerald-500/30' : 'bg-red-500/30'
                                    }`}>
                                    {revenueData?.growthRate >= 0 ?
                                        <ArrowUpRight className="w-6 h-6 text-emerald-300" /> :
                                        <ArrowDownRight className="w-6 h-6 text-red-300" />
                                    }
                                </div>
                            </div>
                            <h3 className="text-4xl font-bold text-white mb-2 flex items-center">
                                {revenueData?.growthRate >= 0 ? '+' : ''}{Math.abs(revenueData?.growthRate || 0)}%
                            </h3>
                            <p className={`text-sm ${revenueData?.growthRate >= 0 ? 'text-emerald-200' : 'text-red-200'
                                }`}>Month over Month</p>
                        </div>
                    </div>
                </div>

                {/* Charts Row - Modern Design */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Revenue Trend - Area Chart */}
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-purple-500/30 p-2 rounded-lg mr-3">
                                <TrendingUp className="w-5 h-5 text-purple-300" />
                            </div>
                            Revenue Trend (Last 12 Months)
                        </h3>
                        <ResponsiveContainer width="100%" height={320}>
                            <AreaChart data={revenueData?.revenueByMonth || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                                <XAxis
                                    dataKey="month"
                                    stroke="#ffffff60"
                                    style={{ fontSize: '12px', fill: '#fff' }}
                                />
                                <YAxis
                                    stroke="#ffffff60"
                                    style={{ fontSize: '12px', fill: '#fff' }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                    name="Revenue (ETB)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Revenue by Plan - Donut Chart */}
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-cyan-500/30 p-2 rounded-lg mr-3">
                                <Calendar className="w-5 h-5 text-cyan-300" />
                            </div>
                            Revenue by Plan Type
                        </h3>
                        <ResponsiveContainer width="100%" height={320}>
                            <PieChart>
                                <Pie
                                    data={revenueData?.revenueByPlan || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={110}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="total_revenue"
                                    nameKey="plan_type"
                                    label={({ plan_type, percent }) => `${plan_type} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {(revenueData?.revenueByPlan || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-6 mt-4">
                            {(revenueData?.revenueByPlan || []).map((entry, index) => (
                                <div key={index} className="flex items-center">
                                    <div
                                        className="w-4 h-4 rounded-full mr-2"
                                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                    ></div>
                                    <span className="text-white text-sm">{entry.plan_type}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Payment Stats */}
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-green-500/30 p-2 rounded-lg mr-3">
                                <CreditCard className="w-5 h-5 text-green-300" />
                            </div>
                            Payment Statistics
                        </h3>

                        {/* Success Rate */}
                        <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-6 mb-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-green-200 text-sm mb-2">Success Rate</p>
                                    <p className="text-4xl font-bold text-white">{revenueData?.successRate}%</p>
                                </div>
                                <div className="bg-green-500/30 p-4 rounded-xl">
                                    <CheckCircle className="w-10 h-10 text-green-300" />
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center bg-blue-500/20 rounded-xl p-4 border border-blue-400/30">
                                <Clock className="w-6 h-6 text-blue-300 mx-auto mb-2" />
                                <p className="text-xs text-blue-200 mb-1">Total</p>
                                <p className="text-2xl font-bold text-white">{revenueData?.paymentStats?.total || 0}</p>
                            </div>
                            <div className="text-center bg-green-500/20 rounded-xl p-4 border border-green-400/30">
                                <CheckCircle className="w-6 h-6 text-green-300 mx-auto mb-2" />
                                <p className="text-xs text-green-200 mb-1">Success</p>
                                <p className="text-2xl font-bold text-white">{revenueData?.paymentStats?.successful || 0}</p>
                            </div>
                            <div className="text-center bg-red-500/20 rounded-xl p-4 border border-red-400/30">
                                <XCircle className="w-6 h-6 text-red-300 mx-auto mb-2" />
                                <p className="text-xs text-red-200 mb-1">Failed</p>
                                <p className="text-2xl font-bold text-white">{revenueData?.paymentStats?.failed || 0}</p>
                            </div>
                        </div>
                    </div>

                    {/* Top Customers */}
                    <div className="lg:col-span-2 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-yellow-500/30 p-2 rounded-lg mr-3">
                                <DollarSign className="w-5 h-5 text-yellow-300" />
                            </div>
                            Top Paying Customers
                        </h3>
                        <div className="space-y-3">
                            {(revenueData?.topCustomers || []).map((customer, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all duration-300 hover:scale-[1.02]"
                                >
                                    <div className="flex items-center flex-1">
                                        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-full w-10 h-10 flex items-center justify-center mr-4 font-bold text-white shadow-lg">
                                            #{index + 1}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-white">{customer.shop_name}</p>
                                            <p className="text-sm text-gray-400">{customer.owner_name}</p>
                                        </div>
                                    </div>
                                    <div className="text-right mr-6">
                                        <p className="font-bold text-green-400 text-lg">
                                            {customer.total_paid.toLocaleString()} ETB
                                        </p>
                                        <p className="text-xs text-gray-400">{customer.payment_count} payments</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Agent Leaderboard */}
                    <div className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl hover:shadow-purple-500/20 transition-all duration-500">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-purple-500/30 p-2 rounded-lg mr-3">
                                <TrendingUp className="w-5 h-5 text-purple-300" />
                            </div>
                            🏆 Top Agent Leaderboard
                        </h3>
                        <div className="space-y-3">
                            {(revenueData?.agentLeaderboard || []).length > 0 ? (
                                revenueData.agentLeaderboard.map((agent, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all duration-300 hover:scale-[1.02]"
                                    >
                                        <div className="flex items-center flex-1">
                                            <div className={`rounded-full w-10 h-10 flex items-center justify-center mr-4 font-bold text-white shadow-lg ${index === 0 ? 'bg-gradient-to-br from-yellow-500 to-amber-500' :
                                                    index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                                                        index === 2 ? 'bg-gradient-to-br from-amber-600 to-yellow-700' :
                                                            'bg-gradient-to-br from-purple-500 to-pink-500'
                                                }`}>
                                                #{index + 1}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">{agent.name}</p>
                                                <p className="text-sm text-gray-400">{agent.email}</p>
                                            </div>
                                        </div>
                                        <div className="text-right mr-6">
                                            <p className="font-bold text-green-400 text-lg">
                                                {parseFloat(agent.total_earned || 0).toLocaleString()} ETB
                                            </p>
                                            <p className="text-xs text-gray-400">{agent.referral_count} referrals</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <p>No agent commissions data yet</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Live Activity Feed */}
                    <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl hover:shadow-blue-500/20 transition-all duration-500">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-blue-500/30 p-2 rounded-lg mr-3">
                                <Clock className="w-5 h-5 text-blue-300" />
                            </div>
                            📡 Live Activity Feed
                        </h3>
                        <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                            {(revenueData?.recentActivity || []).length > 0 ? (
                                revenueData.recentActivity.map((activity, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all duration-300"
                                    >
                                        <div className="flex items-center flex-1">
                                            <div className="bg-green-500/20 p-3 rounded-lg mr-4">
                                                <DollarSign className="w-5 h-5 text-green-400" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">{activity.shop_name} just made a sale</p>
                                                <p className="text-xs text-gray-400">
                                                    {new Date(activity.created_at).toLocaleString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-green-400 text-lg">
                                                +{parseFloat(activity.total_amount || 0).toLocaleString()} ETB
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <p>No recent sales activity</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
