'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Send, Link as LinkIcon, Unlink, CheckCircle2, XCircle, Bell, BellOff, ArrowLeft, Activity, LogOut, Moon, Sun } from 'lucide-react';
import Button from '@/components/ui/Button';
import { handleApiError } from '@/lib/errorHandler';

export default function TelegramSettingsPage() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme, language, changeLanguage, t } = useSettings();
    const router = useRouter();
    const [status, setStatus] = useState(null);
    const [chatId, setChatId] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const response = await api.get('/telegram/status');
            const data = response.data;
            setStatus(data);
            if (data.chatId) {
                setChatId(data.chatId);
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    const handleLink = async () => {
        if (!chatId.trim()) {
            setMessage({ text: 'Please enter your Chat ID', type: 'error' });
            return;
        }

        setLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const response = await api.post('/telegram/link', { chatId: chatId.trim() });

            if (response.status === 200) {
                setMessage({ text: 'Telegram account linked successfully! Check your Telegram for confirmation.', type: 'success' });
                await fetchStatus();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUnlink = async () => {
        if (!confirm('Are you sure you want to unlink your Telegram account?')) return;

        setLoading(true);
        try {
            const response = await api.post('/telegram/unlink');

            if (response.status === 200) {
                setMessage({ text: 'Telegram account unlinked successfully', type: 'success' });
                setChatId('');
                await fetchStatus();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleNotifications = async () => {
        setLoading(true);
        try {
            const response = await api.post('/telegram/toggle-notifications', { enabled: !status?.notificationsEnabled });

            if (response.status === 200) {
                setMessage({
                    text: `Notifications ${!status?.notificationsEnabled ? 'enabled' : 'disabled'}`,
                    type: 'success'
                });
                await fetchStatus();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleTestNotification = async () => {
        setLoading(true);
        try {
            const response = await api.post('/telegram/test');
            if (response.status === 200) {
                setMessage({ text: 'Test notification sent! Check your Telegram.', type: 'success' });
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleTestReport = async () => {
        setLoading(true);
        try {
            const { data } = await api.post('/telegram/test-report');
            if (data.success) {
                setMessage({ text: 'Daily report sent to Telegram!', type: 'success' });
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'} selection:bg-indigo-500/30 overflow-x-hidden`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-blue-200' : 'bg-blue-600/10'} blur-[80px] animate-float will-change-transform`} />
                <div className={`absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-purple-200' : 'bg-purple-600/10'} blur-[80px] animate-float-slow will-change-transform`} style={{ animationDelay: '2s' }} />
                <div className={`absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-indigo-200' : 'bg-indigo-600/10'} blur-[80px] animate-float will-change-transform`} style={{ animationDelay: '4s' }} />
            </div>

            <main className="relative z-10 container mx-auto px-6 py-12">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <Button
                            variant="ghost"
                            onClick={() => window.location.href = '/dashboard'}
                            className={`mb-4 ${theme === 'light' ? 'hover:bg-slate-200' : 'hover:bg-white/10 text-slate-300 hover:text-white'}`}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Button>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 animate-slide-up">
                            <div className="flex-1">
                                <h1 className="text-4xl md:text-5xl font-extrabold flex items-center gap-4">
                                    <div className={`p-3 rounded-2xl ring-1 ring-inset ${theme === 'light' ? 'bg-indigo-100 ring-indigo-200' : 'bg-indigo-500/20 ring-white/10'}`}>
                                        <LinkIcon className={`w-8 h-8 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
                                    </div>
                                    <span className={theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent'}>
                                        {t('telegram_integration') || 'Telegram Integration'}
                                    </span>
                                </h1>
                                <p className={`mt-4 text-lg ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                                    {t('telegram_desc') || 'Connect your shop to Telegram for real-time notifications and remote management.'}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className={`hidden md:flex items-center gap-1 p-1 rounded-2xl border ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                    <button
                                        onClick={toggleTheme}
                                        className={`p-2 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-white text-slate-600 shadow-sm' : 'hover:bg-white/10 text-indigo-300'}`}
                                    >
                                        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                    </button>
                                    <div className={`w-[1px] h-4 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                                    <div className="flex gap-1 px-1">
                                        {['en', 'am', 'om', 'ti'].map((lang) => (
                                            <button
                                                key={lang}
                                                onClick={() => changeLanguage(lang)}
                                                className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase transition-all ${language === lang
                                                    ? 'bg-indigo-600 text-white shadow-md'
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
                                    className="shadow-lg shadow-rose-500/20"
                                >
                                    <LogOut className="w-5 h-5 mr-2" />
                                    {t('logout') || 'Logout'}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Status Card */}
                            <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl animate-slide-up ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`} style={{ animationDelay: '0.1s' }}>
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 ${status?.linked
                                            ? 'bg-emerald-500/20 shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)] border border-emerald-500/30'
                                            : theme === 'light' ? 'bg-slate-100 border border-slate-200' : 'bg-white/5 border border-white/10'
                                            }`}>
                                            {status?.linked ? (
                                                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                                            ) : (
                                                <XCircle className={`w-10 h-10 ${theme === 'light' ? 'text-slate-400' : 'text-gray-500'}`} />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className={`text-2xl font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                {status?.linked ? 'System Connected' : 'Integration Offline'}
                                            </h3>
                                            <p className={theme === 'light' ? 'text-slate-500' : 'text-gray-400'}>
                                                {status?.linked
                                                    ? `Direct link established with Telegram Chat`
                                                    : 'Sync your account to activate protocols'
                                                }
                                            </p>
                                        </div>
                                    </div>
                                    {status?.linked && (
                                        <button
                                            onClick={handleToggleNotifications}
                                            disabled={loading}
                                            className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all duration-300 ${status?.notificationsEnabled
                                                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/30 hover:bg-rose-500 hover:text-white'
                                                : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white'}`}
                                        >
                                            {status?.notificationsEnabled ? (
                                                <>
                                                    <BellOff className="w-5 h-5" />
                                                    Mute Alerts
                                                </>
                                            ) : (
                                                <>
                                                    <Bell className="w-5 h-5" />
                                                    Activate Alerts
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Link Account Card */}
                            <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl animate-slide-up ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`} style={{ animationDelay: '0.2s' }}>
                                <h3 className={`text-xl font-bold mb-6 flex items-center gap-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                                    {status?.linked ? 'Access Configuration' : 'Establish Connection'}
                                </h3>

                                {message.text && (
                                    <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 animate-fade-in ${message.type === 'success'
                                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                                        <div className="shrink-0">
                                            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                                        </div>
                                        <p className="text-sm font-medium">{message.text}</p>
                                    </div>
                                )}

                                {!status?.linked ? (
                                    <div className="space-y-6">
                                        <div>
                                            <label className={`block text-sm font-bold mb-3 uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>Telegram Chat ID</label>
                                            <input
                                                type="text"
                                                value={chatId}
                                                onChange={(e) => setChatId(e.target.value)}
                                                placeholder="e.g. 123456789"
                                                className={`w-full px-6 py-4 border rounded-2xl outline-none transition-all font-mono ${theme === 'light'
                                                    ? 'bg-slate-50 border-slate-200 text-slate-900 focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400'
                                                    : 'bg-white/[0.03] border-white/10 text-white focus:ring-2 focus:ring-indigo-500/50 placeholder:text-gray-600'
                                                    }`}
                                                disabled={loading}
                                            />
                                        </div>
                                        <button
                                            onClick={handleLink}
                                            disabled={loading || !chatId.trim()}
                                            className={`w-full py-5 rounded-2xl font-bold text-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 ${theme === 'light'
                                                ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20'
                                                : 'bg-white text-[#030712] hover:shadow-[0_0_40px_-5px_rgba(255,255,255,0.3)]'
                                                }`}
                                        >
                                            {loading ? 'Processing...' : 'Securely Link Account'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-8">
                                        <div className={`p-6 border rounded-2xl ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.03] border-white/10'}`}>
                                            <p className={`text-xs font-bold mb-2 uppercase tracking-tight ${theme === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>Active Terminal ID</p>
                                            <p className={`text-2xl font-mono ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>{status.chatId}</p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <button
                                                onClick={handleTestNotification}
                                                disabled={loading}
                                                className={`py-4 border rounded-2xl font-bold transition-all flex items-center justify-center gap-3 ${theme === 'light'
                                                    ? 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                                                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
                                                    }`}
                                            >
                                                <Send className={`w-5 h-5 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
                                                Ping Test
                                            </button>
                                            <button
                                                onClick={handleTestReport}
                                                disabled={loading}
                                                className={`py-4 border rounded-2xl font-bold transition-all flex items-center justify-center gap-3 ${theme === 'light'
                                                    ? 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                                                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
                                                    }`}
                                            >
                                                <Activity className={`w-5 h-5 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
                                                Daily Report Test
                                            </button>
                                            <button
                                                onClick={handleUnlink}
                                                disabled={loading}
                                                className="py-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl font-bold hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-3"
                                            >
                                                <Unlink className="w-5 h-5" />
                                                Terminate
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Setup Instructions */}
                            {!status?.linked && (
                                <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl animate-slide-up ${theme === 'light'
                                    ? 'bg-indigo-50 border-indigo-100'
                                    : 'bg-indigo-500/10 border-indigo-500/20'
                                    }`} style={{ animationDelay: '0.3s' }}>
                                    <h3 className={`text-xl font-bold mb-8 italic uppercase tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Connection Procedure</h3>
                                    <div className="space-y-8 relative">
                                        <div className={`absolute left-[11px] top-2 bottom-2 w-0.5 ${theme === 'light' ? 'bg-indigo-200' : 'bg-indigo-500/20'}`} />
                                        {[
                                            { step: '1', text: 'Search Telegram', bold: 'Sera Inventory Bot' },
                                            { step: '2', text: 'Initialize', bold: 'Enter /start' },
                                            { step: '3', text: 'Retrieve Key', bold: 'Copy Chat ID' },
                                            { step: '4', text: 'Authenticate', bold: 'Paste & Link' }
                                        ].map((item) => (
                                            <div key={item.step} className="flex gap-6 relative z-10">
                                                <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-lg ${theme === 'light'
                                                    ? 'bg-indigo-600 text-white shadow-indigo-200'
                                                    : 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]'
                                                    }`}>
                                                    {item.step}
                                                </span>
                                                <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                                                    {item.text} <span className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.bold}</span>
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Notification Features */}
                            <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl animate-slide-up ${theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-white/5 border-white/10'}`} style={{ animationDelay: '0.4s' }}>
                                <h3 className={`text-lg font-bold mb-6 uppercase tracking-widest text-xs ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Active Modules</h3>
                                <div className="space-y-4">
                                    {[
                                        { title: 'Inventory Shield', desc: 'Critical low stock alerts', icon: Bell },
                                        { title: 'Neural Sales', desc: 'Real-time transaction pings', icon: Send },
                                        { title: 'Analytics Core', desc: 'End-of-day data batching', icon: CheckCircle2 }
                                    ].map((item, i) => (
                                        <div key={i} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${theme === 'light'
                                            ? 'bg-slate-50 border-slate-100 hover:border-indigo-200'
                                            : 'bg-white/[0.03] border-white/5 hover:border-indigo-500/30'
                                            }`}>
                                            <div className={`p-2 rounded-lg group-hover:scale-110 transition-transform ${theme === 'light' ? 'bg-indigo-100' : 'bg-indigo-500/10'}`}>
                                                <item.icon className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
                                            </div>
                                            <div>
                                                <p className={`font-bold text-sm ${theme === 'light' ? 'text-slate-900' : 'text-gray-200'}`}>{item.title}</p>
                                                <p className={`text-[10px] uppercase font-bold tracking-tight ${theme === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
