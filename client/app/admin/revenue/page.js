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
import { useSettings } from '@/context/SettingsContext';

export default function AdminRevenuePage() {
    const { user, logout } = useAuth();
    const { theme } = useSettings();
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
            <div className="min-h-screen flex items-center justify-center">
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
                <div className={`${theme === 'light' ? 'bg-white/95 border-slate-200' : 'bg-slate-900/95 border-purple-500/30'} backdrop-blur-xl p-4 rounded-xl shadow-2xl border text-slate-900`}>
                    <p className={`font-semibold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{label}</p>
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
        <section className="px-4 md:px-8 py-8 w-full max-w-[1600px] mx-auto">
            <div className="flex flex-col mb-12">
                <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Revenue <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient">Analytics</span>
                </h1>
                <p className={`text-sm font-bold uppercase tracking-[0.2em] mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-purple-300/50'}`}>
                    Comprehensive Financial Insights • System Performance
                </p>
            </div>

            {/* Key Metrics - Glassmorphism Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Revenue */}
                <div className={`group relative overflow-hidden rounded-3xl backdrop-blur-xl border p-6 hover:scale-[1.02] transition-all duration-300 shadow-2xl ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="relative">
                        <div className="flex items-center justify-between mb-4">
                            <p className={theme === 'light' ? 'text-slate-500 text-[10px] font-black uppercase tracking-widest' : 'text-purple-300 text-[10px] font-black uppercase tracking-widest'}>Total Revenue</p>
                            <div className="bg-blue-500/20 p-3 rounded-2xl">
                                <DollarSign className="w-6 h-6 text-blue-400" />
                            </div>
                        </div>
                        <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {revenueData?.totalRevenue.toLocaleString()}
                        </h3>
                        <p className={theme === 'light' ? 'text-slate-400 text-[10px] font-bold uppercase tracking-tighter' : 'text-purple-300/50 text-[10px] font-bold uppercase tracking-tighter'}>Ethiopian Birr (ETB)</p>
                    </div>
                </div>

                {/* MRR */}
                <div className={`group relative overflow-hidden rounded-3xl backdrop-blur-xl border p-6 hover:scale-[1.02] transition-all duration-300 shadow-2xl ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="relative">
                        <div className="flex items-center justify-between mb-4">
                            <p className={theme === 'light' ? 'text-slate-500 text-[10px] font-black uppercase tracking-widest' : 'text-purple-300 text-[10px] font-black uppercase tracking-widest'}>MRR</p>
                            <div className="bg-purple-500/20 p-3 rounded-2xl">
                                <Calendar className="w-6 h-6 text-purple-400" />
                            </div>
                        </div>
                        <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {revenueData?.mrr.toLocaleString()}
                        </h3>
                        <p className={theme === 'light' ? 'text-slate-400 text-[10px] font-bold uppercase tracking-tighter' : 'text-purple-300/50 text-[10px] font-bold uppercase tracking-tighter'}>Monthly Recurring</p>
                    </div>
                </div>

                {/* ARR */}
                <div className={`group relative overflow-hidden rounded-3xl backdrop-blur-xl border p-6 hover:scale-[1.02] transition-all duration-300 shadow-2xl ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="relative">
                        <div className="flex items-center justify-between mb-4">
                            <p className={theme === 'light' ? 'text-slate-500 text-[10px] font-black uppercase tracking-widest' : 'text-purple-300 text-[10px] font-black uppercase tracking-widest'}>ARR</p>
                            <div className="bg-emerald-500/20 p-3 rounded-2xl">
                                <TrendingUp className="w-6 h-6 text-emerald-400" />
                            </div>
                        </div>
                        <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {revenueData?.arr.toLocaleString()}
                        </h3>
                        <p className={theme === 'light' ? 'text-slate-400 text-[10px] font-bold uppercase tracking-tighter' : 'text-purple-300/50 text-[10px] font-bold uppercase tracking-tighter'}>Annual Recurring</p>
                    </div>
                </div>

                {/* Growth Rate */}
                <div className={`group relative overflow-hidden rounded-3xl backdrop-blur-xl border p-6 hover:scale-[1.02] transition-all duration-300 shadow-2xl ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`}>
                    <div className="relative">
                        <div className="flex items-center justify-between mb-4">
                            <p className={theme === 'light' ? 'text-slate-500 text-[10px] font-black uppercase tracking-widest' : 'text-purple-300 text-[10px] font-black uppercase tracking-widest'}>Growth Rate</p>
                            <div className={`p-3 rounded-2xl ${revenueData?.growthRate >= 0 ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
                                {revenueData?.growthRate >= 0 ?
                                    <ArrowUpRight className="w-6 h-6 text-emerald-400" /> :
                                    <ArrowDownRight className="w-6 h-6 text-rose-400" />
                                }
                            </div>
                        </div>
                        <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {revenueData?.growthRate >= 0 ? '+' : ''}{Math.abs(revenueData?.growthRate || 0)}%
                        </h3>
                        <p className={theme === 'light' ? 'text-slate-400 text-[10px] font-bold uppercase tracking-tighter' : 'text-purple-300/50 text-[10px] font-bold uppercase tracking-tighter'}>Month over Month</p>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Revenue Trend */}
                <div className={`backdrop-blur-xl rounded-3xl border p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-6 flex items-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                            <TrendingUp className="w-5 h-5 text-purple-400" />
                        </div>
                        Revenue Trend (12M)
                    </h3>
                    <ResponsiveContainer width="100%" height={320}>
                        <AreaChart data={revenueData?.revenueByMonth || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'light' ? '#00000010' : '#ffffff10'} />
                            <XAxis dataKey="month" stroke={theme === 'light' ? '#00000040' : '#ffffff40'} style={{ fontSize: '10px', fontWeight: 'bold' }} />
                            <YAxis stroke={theme === 'light' ? '#00000040' : '#ffffff40'} style={{ fontSize: '10px', fontWeight: 'bold' }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue (ETB)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Revenue by Plan */}
                <div className={`backdrop-blur-xl rounded-3xl border p-6 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-6 flex items-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        <div className="bg-cyan-500/20 p-2 rounded-lg mr-3">
                            <Calendar className="w-5 h-5 text-cyan-400" />
                        </div>
                        Revenue by Plan
                    </h3>
                    <ResponsiveContainer width="100%" height={320}>
                        <PieChart>
                            <Pie
                                data={revenueData?.revenueByPlan || []}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="total_revenue"
                                nameKey="plan_type"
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
                            <div key={index} className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                <span className={`text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-purple-300'}`}>{entry.plan_type}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Payment Stats */}
                <div className={`backdrop-blur-xl rounded-3xl border p-8 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-8 flex items-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        <div className="bg-emerald-500/20 p-2 rounded-lg mr-3 shadow-inner">
                            <CreditCard className="w-5 h-5 text-emerald-400" />
                        </div>
                        Payment Health
                    </h3>
                    <div className="relative flex flex-col items-center justify-center mb-8">
                        <div className={`text-6xl font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{revenueData?.successRate}%</div>
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 mt-2">Success Rate</div>
                        <div className={`mt-4 w-full h-2 rounded-full overflow-hidden ${theme === 'light' ? 'bg-slate-100' : 'bg-white/5'}`}>
                            <div className="h-full bg-emerald-500" style={{ width: `${revenueData?.successRate}%` }}></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <p className={`text-[10px] font-black uppercase mb-1 ${theme === 'light' ? 'text-slate-400' : 'text-purple-300'}`}>Total</p>
                            <p className={`text-xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{revenueData?.paymentStats?.total || 0}</p>
                        </div>
                        <div className="text-center">
                            <p className={`text-[10px] font-black uppercase mb-1 ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}>OK</p>
                            <p className={`text-xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{revenueData?.paymentStats?.successful || 0}</p>
                        </div>
                        <div className="text-center">
                            <p className={`text-[10px] font-black uppercase mb-1 ${theme === 'light' ? 'text-rose-600' : 'text-rose-400'}`}>Fail</p>
                            <p className={`text-xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{revenueData?.paymentStats?.failed || 0}</p>
                        </div>
                    </div>
                </div>

                {/* Top Customers */}
                <div className={`lg:col-span-2 backdrop-blur-xl rounded-3xl border p-8 shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h3 className={`text-xl font-bold mb-8 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Top Revenue Sources</h3>
                    <div className="space-y-4">
                        {(revenueData?.topCustomers || []).map((customer, index) => (
                            <div key={index} className={`flex items-center justify-between p-4 border transition-all ${theme === 'light' ? 'bg-slate-50 border-slate-100 hover:bg-white hover:border-indigo-200' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center font-black text-white shadow-lg">#{index + 1}</div>
                                    <div>
                                        <p className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{customer.shop_name}</p>
                                        <p className={`text-[10px] font-bold uppercase tracking-tighter ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>{customer.owner_name}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-lg font-black ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}>{customer.total_paid.toLocaleString()} ETB</p>
                                    <p className={`text-[10px] font-bold uppercase ${theme === 'light' ? 'text-slate-400' : 'text-purple-300'}`}>{customer.payment_count} TXNs</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
