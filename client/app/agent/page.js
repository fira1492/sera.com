'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import {
    Users,
    DollarSign,
    Link as LinkIcon,
    Copy,
    History,
    TrendingUp,
    CheckCircle,
    Clock,
    LogOut,
    Sun,
    Moon,
    Bell,
    Send,
    Megaphone,
    Languages
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AgentDashboard() {
    const { user, loading: authLoading, logout, refreshProfile } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chatIdInput, setChatIdInput] = useState('');
    const [linking, setLinking] = useState(false);
    const [showBroadcasts, setShowBroadcasts] = useState(false);
    const [hasUnreadBroadcasts, setHasUnreadBroadcasts] = useState(false);

    useEffect(() => {
        const init = async () => {
            if (!authLoading) {
                if (!user || user.role !== 'Agent') {
                    router.push('/login');
                    return;
                }
                // Refresh profile to ensure we have referral code
                if (!user.referral_code) {
                    await refreshProfile();
                }
                fetchStats();
            }
        };
        init();
    }, [user, authLoading]);

    const fetchStats = async () => {
        try {
            const response = await api.get('/agent/stats');
            setData(response.data.data);

            // Check for new broadcasts
            const broadcasts = response.data.data.broadcasts;
            if (broadcasts && broadcasts.length > 0) {
                const lastSeenId = localStorage.getItem('last_seen_broadcast_id_agent');
                if (lastSeenId !== broadcasts[0].id.toString()) {
                    setHasUnreadBroadcasts(true);
                }
            }

            setLoading(false);
        } catch (error) {
            console.error('Error fetching agent stats:', error);
            // toast.error('Failed to load dashboard data');
            setLoading(false);
        }
    };

    // Record broadcast views when modal opens
    const recordBroadcastViews = async (broadcastList) => {
        if (!broadcastList || broadcastList.length === 0) return;

        // Record view for each broadcast (will be ignored if already viewed)
        for (const bc of broadcastList) {
            try {
                await api.post(`/dashboard/broadcast/${bc.id}/view`);
            } catch (error) {
                console.warn('Failed to record view:', error.message);
            }
        }
    };

    const openBroadcasts = () => {
        setShowBroadcasts(true);
        setHasUnreadBroadcasts(false);
        if (data?.broadcasts && data.broadcasts.length > 0) {
            localStorage.setItem('last_seen_broadcast_id_agent', data.broadcasts[0].id.toString());
            recordBroadcastViews(data.broadcasts);
        }
    };

    const copyReferralLink = () => {
        const link = `${window.location.origin}/register?ref=${user.referral_code || ''}`;
        navigator.clipboard.writeText(link);
        toast.success('Referral link copied!');
    };

    const copyReferralCode = () => {
        if (user.referral_code) {
            navigator.clipboard.writeText(user.referral_code);
            toast.success('Code copied!');
        }
    };

    const handleLinkTelegram = async () => {
        if (!chatIdInput.trim()) return toast.error('Please enter Chat ID');
        setLinking(true);
        try {
            await api.post('/telegram/link', { chatId: chatIdInput });
            toast.success('Telegram linked! Check your messages.');
            fetchStats(); // Refresh to update status
            setChatIdInput('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to link Telegram');
        } finally {
            setLinking(false);
        }
    };

    const handleUnlinkTelegram = async () => {
        if (!confirm('Unlink Telegram?')) return;
        setLinking(true);
        try {
            await api.post('/telegram/unlink');
            toast.success('Telegram unlinked');
            fetchStats();
        } catch (error) {
            toast.error('Failed to unlink');
        } finally {
            setLinking(false);
        }
    };

    if (!mounted || loading || !user) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    const { stats, referrals, commissions, broadcasts, telegramConnected, telegramChatId } = data;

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
                            <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent'}`}>
                                {t('agent_dashboard')}
                            </h1>
                            <p className={`${theme === 'light' ? 'text-slate-500' : 'text-indigo-200'} mt-1`}>{t('happy_referring')}, {user?.name}!</p>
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

                            <button
                                onClick={openBroadcasts}
                                className={`relative p-2 rounded-xl border transition-all ${theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white'} shadow-sm`}
                                title={t('announcements')}
                            >
                                <Megaphone className="w-5 h-5" />
                                {hasUnreadBroadcasts && (
                                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                                    </span>
                                )}
                            </button>
                            <Button variant="danger" size="sm" onClick={logout}>
                                <LogOut className="w-4 h-4 mr-2" />
                                {t('logout')}
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative z-10 container mx-auto px-4 py-8 space-y-8">

                {/* Referral Link Card */}
                <div className={`p-8 rounded-[32px] border transition-all duration-500 ${theme === 'light' ? 'bg-white border-slate-200 shadow-xl' : 'bg-white/5 border-white/10 backdrop-blur-md'}`}>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-2 text-center md:text-left">
                            <h3 className="text-xl font-bold uppercase tracking-tight opacity-70">{t('referral_code_title')}</h3>
                            <div className="flex items-center gap-3">
                                <p className="text-4xl font-black text-indigo-500 tracking-widest">{user.referral_code}</p>
                                <button onClick={copyReferralCode} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors" title="Copy Code">
                                    <Copy className="w-5 h-5 opacity-50 hover:opacity-100" />
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 max-w-xl w-full">
                            <p className="text-sm font-bold mb-3 opacity-60">{t('referral_link_share')}</p>
                            <div className="flex items-center gap-2 p-2 rounded-2xl bg-white/5 border border-white/10">
                                <span className="flex-1 px-4 py-2 text-sm font-mono truncate text-indigo-300">
                                    {window.location.host}/register?ref={user.referral_code || ''}
                                </span>
                                <Button onClick={copyReferralLink} size="sm" className="bg-indigo-600 hover:bg-indigo-700 h-10 px-6 rounded-xl">
                                    <Copy className="w-4 h-4 mr-2" />
                                    {t('copy_link')}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Telegram Integration */}
                <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-full ${telegramConnected ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 opacity-50'}`}>
                                <Send className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{t('telegram_notifications')}</h3>
                                <p className="text-sm opacity-60 max-w-md">
                                    {telegramConnected
                                        ? `Connected to Chat ID: ${telegramChatId}. You will receive commission alerts and announcements directly via Telegram.`
                                        : 'Link your Telegram account to receive instant notifications about your commissions and announcements.'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto">
                            {telegramConnected ? (
                                <Button onClick={handleUnlinkTelegram} variant="secondary" disabled={linking} className="w-full md:w-auto">
                                    {linking ? t('processing') : t('unlink_account')}
                                </Button>
                            ) : (
                                <div className="flex gap-2 w-full md:w-auto">
                                    <Input
                                        value={chatIdInput}
                                        onChange={(e) => setChatIdInput(e.target.value)}
                                        placeholder={t('enter_chat_id')}
                                        className="h-10"
                                    />
                                    <Button onClick={handleLinkTelegram} disabled={linking}>
                                        {linking ? '...' : t('link')}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Agent Rules & Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-blue-50 border-blue-100' : 'bg-blue-500/10 border-blue-500/20'}`}>
                        <h4 className="font-bold flex items-center gap-2 mb-2 text-blue-400">
                            <DollarSign className="w-4 h-4" />
                            {t('commission_structure')}
                        </h4>
                        <ul className="text-sm space-y-1 opacity-80">
                            <li>• <strong>100 ETB</strong> for Pro Monthly (1,000 ETB)</li>
                            <li>• <strong>250 ETB</strong> for Enterprise Pro (2,500 ETB)</li>
                            <li>• <strong>1,500 ETB</strong> for Enterprise Premium (15,000 ETB)</li>
                            <li>• Commissions are credited once the shop owner pays.</li>
                        </ul>
                    </div>
                    <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-red-50 border-red-100' : 'bg-red-500/10 border-red-500/20'}`}>
                        <h4 className="font-bold flex items-center gap-2 mb-2 text-red-400">
                            <Bell className="w-4 h-4" />
                            {t('anti_fraud_policy')}
                        </h4>
                        <p className="text-sm opacity-80">
                            Fraudulent registrations or fake accounts will lead to immediate <strong>cancellation of all pending payments</strong> and a <strong>permanent ban</strong> of your agent account.
                        </p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title={t('total_referrals')}
                        value={stats.total_referrals}
                        icon={Users}
                        description={t('successful_registrations')}
                        color="indigo"
                    />
                    <StatCard
                        title={t('pending_commission')}
                        value={`${parseFloat(stats.pending_commissions).toLocaleString()} ETB`}
                        icon={Clock}
                        description={t('waiting_payout')}
                        color="amber"
                    />
                    <StatCard
                        title={t('earned_commission')}
                        value={`${parseFloat(stats.earned_commissions).toLocaleString()} ETB`}
                        icon={DollarSign}
                        description={t('paid_to_account')}
                        color="emerald"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Referrals List */}
                    <Card title={t('my_referrals')} icon={<TrendingUp className="w-5 h-5" />}>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {referrals.length === 0 ? (
                                <div className="text-center py-12 opacity-40 italic">{t('no_referrals')}</div>
                            ) : (
                                referrals.map((ref, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                                        <div>
                                            <p className="font-bold">{ref.name}</p>
                                            <p className="text-xs opacity-50">{ref.email}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest ${ref.subscription_status === 'paid' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-white/10 text-white/60'
                                                }`}>
                                                {ref.subscription_status}
                                            </span>
                                            <p className="text-[10px] mt-1 opacity-40">{new Date(ref.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    {/* Commissions History */}
                    <Card title={t('commission_history')} icon={<History className="w-5 h-5" />}>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {commissions.length === 0 ? (
                                <div className="text-center py-12 opacity-40 italic">{t('no_commissions')}</div>
                            ) : (
                                commissions.map((c, idx) => (
                                    <div key={idx} className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${c.status === 'paid' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-amber-500/5 border-amber-500/20'
                                        }`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${c.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-500'} text-white`}>
                                                <DollarSign className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-black text-lg">{c.amount} ETB</p>
                                                <p className="text-xs opacity-60">From {c.shop_name}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-1 justify-end">
                                                {c.status === 'paid' ? <CheckCircle className="w-3 h-3 text-emerald-500" /> : <Clock className="w-3 h-3 text-amber-500" />}
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${c.status === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                    {c.status}
                                                </span>
                                            </div>
                                            <p className="text-[10px] mt-2 opacity-50">{new Date(c.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>
            </main>

            {/* Broadcasts Modal */}
            <Modal
                isOpen={showBroadcasts}
                onClose={() => setShowBroadcasts(false)}
                title={t('system_announcements')}
                maxWidth="2xl"
            >
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                    {!broadcasts || broadcasts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 opacity-40">
                            <Megaphone className="w-16 h-16 mb-4" />
                            <p className="font-black italic uppercase tracking-widest text-sm">{t('no_announcements')}</p>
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
                                                {t('sent')} {new Date(bc.sent_at).toLocaleDateString()} at {new Date(bc.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                        {t('close')}
                    </Button>
                </div>
            </Modal >
        </div >
    );
}
