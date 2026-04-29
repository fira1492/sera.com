'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import {
    AlertTriangle,
    Zap,
    Clock,
    Phone,
    Mail,
    CheckCircle,
    Store,
    Shield
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AdminEnterpriseControlsPage() {
    const { theme } = useSettings();
    const { user } = useAuth();
    const router = useRouter();
    const [churnWarnings, setChurnWarnings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [grantForm, setGrantForm] = useState({ shopId: '', selection: 'pro|30' });
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'Admin') {
            router.push('/login');
            return;
        }
        fetchChurnWarnings();
    }, [user, router]);

    const fetchChurnWarnings = async () => {
        try {
            const response = await api.get('/admin/churn-warnings');
            setChurnWarnings(response.data.churnWarnings);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load churn warnings');
            setLoading(false);
        }
    };

    const handleGrantAccess = async (e) => {
        e.preventDefault();
        if (!grantForm.shopId || !grantForm.selection) {
            toast.error('Please provide Shop ID and selection');
            return;
        }

        const [plan, days] = grantForm.selection.split('|');

        setProcessing(true);
        try {
            const response = await api.post('/admin/grant-access', {
                shopId: grantForm.shopId,
                plan,
                days
            });
            toast.success(response.data.message);
            setGrantForm({ shopId: '', selection: 'pro|30' });
            fetchChurnWarnings();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to grant access');
        }
        setProcessing(false);
    };

    const handleQuickGrant = async (shopId, plan = 'pro', days = 30) => {
        setProcessing(true);
        try {
            const response = await api.post('/admin/grant-access', { shopId, plan, days });
            toast.success(response.data.message);
            fetchChurnWarnings();
        } catch (error) {
            toast.error('Failed to grant access');
        }
        setProcessing(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <section className="px-4 md:px-8 py-8 w-full max-w-[1600px] mx-auto text-white">
            <div className="flex flex-col mb-12">
                <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Enterprise <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 animate-gradient">Controls</span>
                </h1>
                <p className={`text-sm font-bold uppercase tracking-[0.2em] mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-purple-300/50'}`}>
                    Administrative Privilege • God Mode Access
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* God Mode - Manual Subscription Override */}
                <div className={`backdrop-blur-xl p-8 rounded-3xl border shadow-2xl relative overflow-hidden group transition-all duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <div className={`absolute top-0 right-0 p-8 transition-opacity ${theme === 'light' ? 'opacity-5 group-hover:opacity-10' : 'opacity-10 group-hover:opacity-20'}`}>
                        <Shield className={`w-32 h-32 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`} />
                    </div>
                    <h2 className={`text-2xl font-black mb-8 flex items-center gap-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        <div className="bg-amber-500/20 p-2 rounded-xl">
                            <Zap className="w-6 h-6 text-amber-500" />
                        </div>
                        GOD MODE ACCESS
                    </h2>
                    <form onSubmit={handleGrantAccess} className="space-y-6 relative z-10">
                        <div>
                            <label className={`block text-[10px] font-black mb-3 uppercase tracking-[0.2em] ${theme === 'light' ? 'text-amber-600' : 'text-amber-400'}`}>Shop Identifier</label>
                            <input
                                type="number"
                                value={grantForm.shopId}
                                onChange={(e) => setGrantForm({ ...grantForm, shopId: e.target.value })}
                                className={`w-full px-6 py-4 border rounded-2xl outline-none transition-all font-mono ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500' : 'bg-white/5 border-white/10 text-white focus:border-amber-500'}`}
                                placeholder="ENTER SHOP ID"
                                required
                            />
                        </div>
                        <div>
                            <label className={`block text-[10px] font-black mb-3 uppercase tracking-[0.2em] ${theme === 'light' ? 'text-amber-600' : 'text-amber-400'}`}>Subscription Package</label>
                            <select
                                value={grantForm.selection}
                                onChange={(e) => setGrantForm({ ...grantForm, selection: e.target.value })}
                                className={`w-full px-6 py-4 border rounded-2xl outline-none transition-all font-bold ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500' : 'bg-white/5 border-white/10 text-white focus:border-amber-500'}`}
                            >
                                <option value="pro|30" className={theme === 'light' ? 'bg-white' : 'bg-slate-900 font-bold'}>MONTHLY (WITH LIMITATION)</option>
                                <option value="enterprise|30" className={theme === 'light' ? 'bg-white' : 'bg-slate-900 font-bold'}>MONTHLY (FULL ACCESS)</option>
                                <option value="enterprise|365" className={theme === 'light' ? 'bg-white' : 'bg-slate-900 font-bold'}>YEARLY (FULL ACCESS)</option>
                            </select>
                        </div>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full py-5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 border-0 text-white font-black text-lg uppercase tracking-widest rounded-2xl shadow-xl shadow-amber-500/20"
                        >
                            {processing ? 'EXECUTING...' : '⚡ GRANT ACCESS NOW'}
                        </Button>
                    </form>
                </div>

                {/* Churn Analytics Summary */}
                <div className={`backdrop-blur-xl p-8 rounded-3xl border shadow-2xl transition-all duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <h2 className={`text-2xl font-black mb-8 flex items-center gap-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        <div className="bg-rose-500/20 p-2 rounded-xl">
                            <AlertTriangle className="w-6 h-6 text-rose-500" />
                        </div>
                        CHURN WARNINGS
                    </h2>
                    <div className="grid grid-cols-1 gap-6">
                        <div className={`p-8 rounded-3xl border text-center ${theme === 'light' ? 'bg-rose-50 border-rose-100' : 'bg-rose-500/10 border-rose-500/20'}`}>
                            <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2">EXPIRED / EXPIRING (24H)</p>
                            <p className={`text-7xl font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{churnWarnings.length}</p>
                        </div>
                        <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-slate-50 border-slate-100' : 'bg-white/5 border-white/5'}`}>
                            <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>RECOMMENDED PROTOCOLS</h4>
                            <div className="grid grid-cols-2 gap-3">
                                {['RETENTION EMAIL', 'DISCOUNT OFFER', 'SUPPORT SYNC', 'TEMP ACCESS'].map(protocol => (
                                    <div key={protocol} className={`px-3 py-2 rounded-lg border text-[9px] font-black flex items-center gap-2 ${theme === 'light' ? 'bg-white border-slate-200 text-slate-500' : 'bg-white/5 border-white/5 text-purple-200/50'}`}>
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                        {protocol}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Expiring Shops List */}
            <div className={`backdrop-blur-xl p-8 rounded-3xl border shadow-2xl transition-all duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <h2 className={`text-2xl font-black mb-8 flex items-center gap-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    <div className="bg-purple-500/20 p-2 rounded-xl">
                        <Clock className="w-6 h-6 text-purple-500" />
                    </div>
                    LIVE RISK MONITOR
                </h2>
                {churnWarnings.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="bg-emerald-500/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-12 h-12 text-emerald-500" />
                        </div>
                        <p className={`text-2xl font-black uppercase tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>NETWORK HEALTH OPTIMAL</p>
                        <p className={`text-sm font-bold mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-purple-300/40'}`}>No active shops are currently at risk of churn.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {churnWarnings.map((shop) => (
                            <div
                                key={shop.id}
                                className={`group p-6 rounded-2xl border transition-all duration-300 ${theme === 'light' ? 'bg-slate-50 border-slate-100 hover:bg-white hover:border-indigo-200' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                            >
                                <div className="flex items-start justify-between mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                                            <Store className="w-6 h-6 text-indigo-500" />
                                        </div>
                                        <div>
                                            <h3 className={`text-lg font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{shop.name}</h3>
                                            <p className={`text-[10px] font-black uppercase tracking-tighter ${theme === 'light' ? 'text-slate-400' : 'text-purple-300/50'}`}>ID: #{shop.id}</p>
                                        </div>
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${shop.subscription_status === 'trial' ? 'bg-blue-500/10 text-blue-500' : 'bg-purple-500/10 text-purple-600'
                                        }`}>
                                        {shop.subscription_status}
                                    </div>
                                </div>
                                <div className="space-y-3 mb-8">
                                    <div className={`flex items-center gap-3 transition-colors ${theme === 'light' ? 'text-slate-600' : 'text-purple-200/60 group-hover:text-purple-100'}`}>
                                        <Mail className="w-4 h-4" />
                                        <span className="text-xs font-bold">{shop.email}</span>
                                    </div>
                                    <div className={`flex items-center gap-3 transition-colors ${theme === 'light' ? 'text-slate-600' : 'text-purple-200/60 group-hover:text-purple-100'}`}>
                                        <Clock className="w-4 h-4 text-rose-500" />
                                        <span className="text-xs font-black uppercase">EXPIRES: {new Date(shop.subscription_expiry).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={() => handleQuickGrant(shop.id, 'pro', 30)}
                                        disabled={processing}
                                        className={`flex-1 py-3 border-0 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all ${theme === 'light' ? 'bg-slate-200 text-slate-900 hover:bg-slate-300' : 'bg-white/10 text-white hover:bg-white/20'}`}
                                    >
                                        {processing ? 'GRANTING...' : 'QUICK GRANT (30D)'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => window.open(`mailto:${shop.email}`, '_blank')}
                                        className={`px-4 ${theme === 'light' ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : 'border-white/10 text-white hover:bg-white/10'}`}
                                    >
                                        <Mail className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
