'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Send, Link as LinkIcon, Unlink, CheckCircle2, XCircle, Bell, BellOff } from 'lucide-react';

export default function TelegramSettingsPage() {
    const { user } = useAuth();
    const [status, setStatus] = useState(null);
    const [chatId, setChatId] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await fetch(`${BASE_URL}/telegram/status`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const data = await res.json();
            setStatus(data);
            if (data.chatId) {
                setChatId(data.chatId);
            }
        } catch (error) {
            console.error('Error fetching status:', error);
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
            const res = await fetch(`${BASE_URL}/telegram/link`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ chatId: chatId.trim() })
            });

            if (res.ok) {
                setMessage({ text: 'Telegram account linked successfully! Check your Telegram for confirmation.', type: 'success' });
                await fetchStatus();
            } else {
                const data = await res.json();
                setMessage({ text: data.error || 'Failed to link account', type: 'error' });
            }
        } catch (error) {
            setMessage({ text: 'Failed to link account', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleUnlink = async () => {
        if (!confirm('Are you sure you want to unlink your Telegram account?')) return;

        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/telegram/unlink`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (res.ok) {
                setMessage({ text: 'Telegram account unlinked successfully', type: 'success' });
                setChatId('');
                await fetchStatus();
            } else {
                setMessage({ text: 'Failed to unlink account', type: 'error' });
            }
        } catch (error) {
            setMessage({ text: 'Failed to unlink account', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleToggleNotifications = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/telegram/toggle-notifications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ enabled: !status?.notificationsEnabled })
            });

            if (res.ok) {
                setMessage({
                    text: `Notifications ${!status?.notificationsEnabled ? 'enabled' : 'disabled'}`,
                    type: 'success'
                });
                await fetchStatus();
            }
        } catch (error) {
            setMessage({ text: 'Failed to update settings', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleTestNotification = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/telegram/test`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (res.ok) {
                setMessage({ text: 'Test notification sent! Check your Telegram.', type: 'success' });
            } else {
                setMessage({ text: 'Failed to send test notification', type: 'error' });
            }
        } catch (error) {
            setMessage({ text: 'Failed to send test notification', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#030712] text-white selection:bg-indigo-500/30 overflow-x-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[80px] animate-float will-change-transform" />
                <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[80px] animate-float-slow will-change-transform" style={{ animationDelay: '2s' }} />
                <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[80px] animate-float will-change-transform" style={{ animationDelay: '4s' }} />
            </div>

            <main className="relative z-10 container mx-auto px-6 py-12">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="mb-12 animate-slide-up">
                        <h1 className="text-4xl md:text-5xl font-extrabold flex items-center gap-4">
                            <div className="p-3 bg-indigo-500/20 rounded-2xl ring-1 ring-white/10">
                                <LinkIcon className="w-8 h-8 text-indigo-400" />
                            </div>
                            <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
                                Telegram Integration
                            </span>
                        </h1>
                        <p className="text-gray-400 mt-4 text-lg">
                            Connect your shop to Telegram for real-time notifications and remote management.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Status Card */}
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 ${status?.linked
                                            ? 'bg-emerald-500/20 shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)] border border-emerald-500/30'
                                            : 'bg-white/5 border border-white/10'}`}>
                                            {status?.linked ? (
                                                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                                            ) : (
                                                <XCircle className="w-10 h-10 text-gray-500" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold text-white mb-1">
                                                {status?.linked ? 'System Connected' : 'Integration Offline'}
                                            </h3>
                                            <p className="text-gray-400">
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
                                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white'
                                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white'}`}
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
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
                                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                                    {status?.linked ? 'Access Configuration' : 'Establish Connection'}
                                </h3>

                                {message.text && (
                                    <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 animate-fade-in ${message.type === 'success'
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                                        <div className="shrink-0">
                                            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                                        </div>
                                        <p className="text-sm font-medium">{message.text}</p>
                                    </div>
                                )}

                                {!status?.linked ? (
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-400 mb-3 uppercase tracking-widest">Telegram Chat ID</label>
                                            <input
                                                type="text"
                                                value={chatId}
                                                onChange={(e) => setChatId(e.target.value)}
                                                placeholder="e.g. 123456789"
                                                className="w-full px-6 py-4 bg-white/[0.03] border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-gray-600 font-mono"
                                                disabled={loading}
                                            />
                                        </div>
                                        <button
                                            onClick={handleLink}
                                            disabled={loading || !chatId.trim()}
                                            className="w-full py-5 bg-white text-[#030712] rounded-2xl font-bold text-lg hover:shadow-[0_0_40px_-5px_rgba(255,255,255,0.3)] transition-all duration-300 disabled:opacity-50"
                                        >
                                            {loading ? 'Processing...' : 'Securely Link Account'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-8">
                                        <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                                            <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-tight">Active Terminal ID</p>
                                            <p className="text-2xl font-mono text-indigo-400">{status.chatId}</p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <button
                                                onClick={handleTestNotification}
                                                disabled={loading}
                                                className="py-4 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-3"
                                            >
                                                <Send className="w-5 h-5 text-indigo-400" />
                                                Ping Test
                                            </button>
                                            <button
                                                onClick={handleUnlink}
                                                disabled={loading}
                                                className="py-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl font-bold hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-3"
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
                                <div className="bg-indigo-500/10 backdrop-blur-xl border border-indigo-500/20 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.3s' }}>
                                    <h3 className="text-xl font-bold text-white mb-8 italic uppercase tracking-tighter">Connection Procedure</h3>
                                    <div className="space-y-8 relative">
                                        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-indigo-500/20" />
                                        {[
                                            { step: '1', text: 'Locate Bot', bold: '@YourSeraBot' },
                                            { step: '2', text: 'Initialize', bold: '/start' },
                                            { step: '3', text: 'Retrieve Key', bold: 'Chat ID' },
                                            { step: '4', text: 'Authenticate', bold: 'Link' }
                                        ].map((item) => (
                                            <div key={item.step} className="flex gap-6 relative z-10">
                                                <span className="shrink-0 w-6 h-6 bg-indigo-500 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                                                    {item.step}
                                                </span>
                                                <p className="text-gray-400 text-sm">
                                                    {item.text} <span className="text-white font-bold">{item.bold}</span>
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Notification Features */}
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.4s' }}>
                                <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-widest text-xs">Active Modules</h3>
                                <div className="space-y-4">
                                    {[
                                        { title: 'Inventory Shield', desc: 'Critical low stock alerts', icon: Bell },
                                        { title: 'Neural Sales', desc: 'Real-time transaction pings', icon: Send },
                                        { title: 'Analytics Core', desc: 'End-of-day data batching', icon: CheckCircle2 }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-4 p-4 bg-white/[0.03] rounded-2xl border border-white/5 group hover:border-indigo-500/30 transition-all">
                                            <div className="p-2 bg-indigo-500/10 rounded-lg group-hover:scale-110 transition-transform">
                                                <item.icon className="w-4 h-4 text-indigo-400" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-gray-200">{item.title}</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">{item.desc}</p>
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
