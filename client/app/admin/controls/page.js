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
    LogOut,
    ArrowLeft,
    CheckCircle
} from 'lucide-react';

export default function AdminEnterpriseControlsPage() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [churnWarnings, setChurnWarnings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [grantForm, setGrantForm] = useState({ shopId: '', days: '7' });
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
        if (!grantForm.shopId || !grantForm.days) {
            toast.error('Please provide Shop ID and days');
            return;
        }

        setProcessing(true);
        try {
            const response = await api.post('/admin/grant-access', grantForm);
            toast.success(response.data.message);
            setGrantForm({ shopId: '', days: '7' });
            fetchChurnWarnings(); // Refresh list
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to grant access');
        }
        setProcessing(false);
    };

    const handleQuickGrant = async (shopId, days = 7) => {
        setProcessing(true);
        try {
            const response = await api.post('/admin/grant-access', { shopId, days });
            toast.success(response.data.message);
            fetchChurnWarnings();
        } catch (error) {
            toast.error('Failed to grant access');
        }
        setProcessing(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-400 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-700"></div>
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-xl sticky top-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push('/admin')}
                            className="text-white/70 hover:text-white"
                        >
                            <ArrowLeft className="w-5 h-5 mr-2" />
                            Back to Dashboard
                        </Button>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                            <div className="bg-gradient-to-br from-yellow-500 to-amber-500 p-2 rounded-lg">
                                <Zap className="w-6 h-6 text-white" />
                            </div>
                            ⚡ Enterprise Admin Controls
                        </h1>
                    </div>
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={logout}
                        className="bg-red-500/20 border-red-400/50 text-red-200"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                    </Button>
                </div>
            </header>

            <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* God Mode - Manual Subscription Override */}
                    <div className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-yellow-500/30 p-2 rounded-lg mr-3">
                                <Zap className="w-5 h-5 text-yellow-300" />
                            </div>
                            🎯 God Mode - Grant Free Access
                        </h2>
                        <p className="text-gray-400 text-sm mb-6">
                            Override subscriptions for shops having payment issues. Grant Pro access for free.
                        </p>
                        <form onSubmit={handleGrantAccess} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-2">
                                    Shop ID
                                </label>
                                <input
                                    type="number"
                                    value={grantForm.shopId}
                                    onChange={(e) => setGrantForm({ ...grantForm, shopId: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-all"
                                    placeholder="Enter Shop ID"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-2">
                                    Number of Days
                                </label>
                                <select
                                    value={grantForm.days}
                                    onChange={(e) => setGrantForm({ ...grantForm, days: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-all"
                                >
                                    <option value="7" className="bg-slate-900">7 Days (1 Week)</option>
                                    <option value="14" className="bg-slate-900">14 Days (2 Weeks)</option>
                                    <option value="30" className="bg-slate-900">30 Days (1 Month)</option>
                                    <option value="90" className="bg-slate-900">90 Days (3 Months)</option>
                                </select>
                            </div>
                            <Button
                                type="submit"
                                disabled={processing}
                                fullWidth
                                className="bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-white font-bold py-3 shadow-lg"
                            >
                                {processing ? 'Processing...' : '⚡ Grant Access Now'}
                            </Button>
                        </form>
                    </div>

                    {/* Churn Warnings Stats */}
                    <div className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center">
                            <div className="bg-red-500/30 p-2 rounded-lg mr-3">
                                <AlertTriangle className="w-5 h-5 text-red-300" />
                            </div>
                            🚨 Churn Alert Summary
                        </h2>
                        <div className="space-y-4">
                            <div className="bg-gradient-to-br from-red-500/20 to-orange-500/20 p-6 rounded-2xl border border-red-500/30">
                                <p className="text-sm text-gray-400 mb-2">Shops Expiring in 24 Hours</p>
                                <p className="text-4xl font-black text-white">{churnWarnings.length}</p>
                            </div>
                            {churnWarnings.length > 0 && (
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                    <p className="text-sm text-gray-400 mb-2">⚡ Quick Actions Recommended:</p>
                                    <ul className="text-xs text-gray-300 space-y-1">
                                        <li>• Send personalized retention email</li>
                                        <li>• Offer a discount code</li>
                                        <li>• Schedule a support call</li>
                                        <li>• Grant temporary free access</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Churn Warnings List */}
                <div className="mt-8 bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center">
                        <div className="bg-orange-500/30 p-2 rounded-lg mr-3">
                            <Clock className="w-5 h-5 text-orange-300" />
                        </div>
                        ⏰ Shops Expiring Today or Tomorrow
                    </h2>
                    {churnWarnings.length === 0 ? (
                        <div className="text-center py-12">
                            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                            <p className="text-gray-400 text-lg">No shops at risk of churning! 🎉</p>
                            <p className="text-gray-500 text-sm mt-2">All shops are active or have time remaining.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {churnWarnings.map((shop) => (
                                <div
                                    key={shop.id}
                                    className="flex items-center justify-between p-6 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all"
                                >
                                    <div className="flex-1">
                                        <h3 className="font-bold text-white text-lg mb-1">{shop.name}</h3>
                                        <div className="flex items-center gap-4 text-sm text-gray-400">
                                            <span className="flex items-center gap-1">
                                                <Mail className="w-4 h-4" />
                                                {shop.email}
                                            </span>
                                            {shop.phone && (
                                                <span className="flex items-center gap-1">
                                                    <Phone className="w-4 h-4" />
                                                    {shop.phone}
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-2 flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${shop.subscription_status === 'trial'
                                                    ? 'bg-blue-500/20 text-blue-300'
                                                    : 'bg-purple-500/20 text-purple-300'
                                                }`}>
                                                {shop.subscription_status.toUpperCase()}
                                            </span>
                                            <span className="text-xs text-red-400 font-semibold">
                                                Expires: {new Date(shop.subscription_expiry).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => handleQuickGrant(shop.id, 7)}
                                            disabled={processing}
                                            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                                        >
                                            Grant 7 Days
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => window.open(`mailto:${shop.email}`, '_blank')}
                                            className="border-white/20 text-white hover:bg-white/10"
                                        >
                                            <Mail className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
