'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Send, MessageSquare, Users, CheckCircle } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function BroadcastPage() {
    const { user } = useAuth();
    const { theme } = useSettings();
    const router = useRouter();
    const [message, setMessage] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleSendBroadcast = async (e) => {
        e.preventDefault();

        if (!message.trim()) {
            toast.error('Please enter a message');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/telegram/broadcast', {
                message: message.trim(),
                roleFilter: roleFilter || null
            });

            setResult({
                success: response.data.success,
                failed: response.data.failed
            });

            toast.success('Broadcast sent successfully!');
            setMessage('');
        } catch (error) {
            console.error('Broadcast error:', error);
            toast.error(error.response?.data?.error || 'Failed to send broadcast');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="px-4 md:px-8 py-8 w-full max-w-[1600px] mx-auto">
            <div className="flex flex-col mb-12">
                <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Telegram <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient">Broadcast</span>
                </h1>
                <p className={`text-sm font-bold uppercase tracking-[0.2em] mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-purple-300/50'}`}>
                    Direct Network Communication • Protocol 2FA
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                        <form onSubmit={handleSendBroadcast} className="space-y-8">
                            {/* Role Filter */}
                            <div>
                                <label className="block text-[10px] font-black text-purple-400 mb-3 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Users className="w-3 h-3" />
                                    Target Audience
                                </label>
                                <div className="relative">
                                    <select
                                        value={roleFilter}
                                        onChange={(e) => setRoleFilter(e.target.value)}
                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all outline-none appearance-none cursor-pointer font-bold"
                                    >
                                        <option value="" className="bg-slate-900">Everyone (Recommended)</option>
                                        <option value="Shop Owner" className="bg-slate-900">Shop Owners</option>
                                        <option value="Agent" className="bg-slate-900">Agents</option>
                                    </select>
                                </div>
                            </div>

                            {/* Message Input */}
                            <div>
                                <label className="block text-[10px] font-black text-purple-400 mb-3 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Send className="w-3 h-3" />
                                    Transmission Data (Markdown)
                                </label>
                                <div className="relative group">
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="What's the system update?..."
                                        rows={8}
                                        className="w-full px-6 py-5 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all outline-none resize-none font-mono text-sm leading-relaxed"
                                    />
                                    <div className="absolute bottom-4 right-4 text-[10px] text-purple-400/50 font-black">
                                        {message.length} CHARS
                                    </div>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {['*bold*', '_italic_', '`code`'].map(tag => (
                                        <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] font-black text-purple-300/50 tracking-tighter cursor-default">{tag}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Send Button */}
                            <Button
                                type="submit"
                                disabled={loading || !message.trim()}
                                className="w-full py-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border-0 text-white font-black text-lg uppercase tracking-widest rounded-2xl shadow-xl shadow-purple-500/20"
                            >
                                {loading ? 'Transmitting...' : 'Initialize Broadcast'}
                            </Button>
                        </form>
                    </div>

                    {/* Results */}
                    {result && (
                        <div className="bg-emerald-500/10 backdrop-blur-xl border border-emerald-500/20 rounded-3xl p-8 shadow-2xl animate-fade-in">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-1">Packet Transmitted Successfully</h3>
                                    <div className="flex items-center gap-4 text-emerald-400 font-bold">
                                        <span className="flex items-center gap-1.5 bg-emerald-500/10 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest">
                                            {result.success} OK
                                        </span>
                                        {result.failed > 0 && (
                                            <span className="bg-rose-500/10 text-rose-400 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest">
                                                {result.failed} FAIL
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                        <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                            Transmission Status
                        </h3>
                        <div className="space-y-6">
                            <p className="text-xs text-purple-200/50 leading-relaxed font-bold">
                                Only users with linked <span className="text-purple-400">Telegram 2FA</span> will receive this transmission.
                            </p>
                            <p className="text-xs text-purple-200/50 leading-relaxed font-bold">
                                Ensure Markdown formatting is correct to avoid API rejection.
                            </p>
                        </div>
                        <div className="mt-8 pt-8 border-t border-white/10">
                            <div className="flex justify-between text-[10px] font-black text-purple-300/30 mb-2 uppercase tracking-widest">
                                <span>Signal Latency</span>
                                <span>24MS</span>
                            </div>
                            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full w-[70%] bg-purple-500/50 animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
