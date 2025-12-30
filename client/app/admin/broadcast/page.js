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
                    <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl transition-all duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <form onSubmit={handleSendBroadcast} className="space-y-8">
                            {/* Role Filter */}
                            <div>
                                <label className={`block text-[10px] font-black mb-3 uppercase tracking-[0.2em] flex items-center gap-2 ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>
                                    <Users className="w-3 h-3" />
                                    Target Audience
                                </label>
                                <div className="relative">
                                    <select
                                        value={roleFilter}
                                        onChange={(e) => setRoleFilter(e.target.value)}
                                        className={`w-full px-5 py-4 border rounded-2xl transition-all outline-none appearance-none cursor-pointer font-bold ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900 focus:ring-indigo-500/20 focus:border-indigo-500' : 'bg-white/5 border-white/10 text-white focus:ring-purple-500/50 focus:border-purple-500'}`}
                                    >
                                        <option value="" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Everyone (Recommended)</option>
                                        <option value="Shop Owner" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Shop Owners</option>
                                        <option value="Agent" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Agents</option>
                                    </select>
                                </div>
                            </div>

                            {/* Message Input */}
                            <div>
                                <label className={`block text-[10px] font-black mb-3 uppercase tracking-[0.2em] flex items-center gap-2 ${theme === 'light' ? 'text-indigo-600' : 'text-purple-400'}`}>
                                    <Send className="w-3 h-3" />
                                    Transmission Data (Markdown)
                                </label>
                                <div className="relative group">
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="What's the system update?..."
                                        rows={8}
                                        className={`w-full px-6 py-5 border rounded-2xl transition-all outline-none resize-none font-mono text-sm leading-relaxed ${theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-900 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-inner' : 'bg-white/5 border-white/10 text-white focus:ring-purple-500/50 focus:border-purple-500'}`}
                                    />
                                    <div className={`absolute bottom-4 right-4 text-[10px] font-black ${theme === 'light' ? 'text-slate-400' : 'text-purple-400/50'}`}>
                                        {message.length} CHARS
                                    </div>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {['*bold*', '_italic_', '`code`'].map(tag => (
                                        <span key={tag} className={`px-3 py-1 rounded-full border text-[10px] font-black tracking-tighter cursor-default ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/5 border-white/5 text-purple-300/50'}`}>{tag}</span>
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
                        <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl animate-fade-in ${theme === 'light' ? 'bg-emerald-50 border-emerald-100' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                                    <CheckCircle className="w-8 h-8 text-emerald-500" />
                                </div>
                                <div>
                                    <h3 className={`text-xl font-bold mb-1 ${theme === 'light' ? 'text-emerald-900' : 'text-white'}`}>Packet Transmitted Successfully</h3>
                                    <div className="flex items-center gap-4 text-emerald-500 font-bold">
                                        <span className={`flex items-center gap-1.5 bg-emerald-500/10 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest`}>
                                            {result.success} OK
                                        </span>
                                        {result.failed > 0 && (
                                            <span className="bg-rose-500/10 text-rose-500 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest">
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
                    <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl transition-all duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <h3 className={`text-sm font-black mb-6 uppercase tracking-widest flex items-center gap-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                            Transmission Status
                        </h3>
                        <div className="space-y-6">
                            <p className={`text-xs leading-relaxed font-bold ${theme === 'light' ? 'text-slate-500' : 'text-purple-200/50'}`}>
                                Only users with linked <span className="text-purple-500">Telegram 2FA</span> will receive this transmission.
                            </p>
                            <p className={`text-xs leading-relaxed font-bold ${theme === 'light' ? 'text-slate-500' : 'text-purple-200/50'}`}>
                                Ensure Markdown formatting is correct to avoid API rejection.
                            </p>
                        </div>
                        <div className={`mt-8 pt-8 border-t ${theme === 'light' ? 'border-slate-100' : 'border-white/10'}`}>
                            <div className={`flex justify-between text-[10px] font-black mb-2 uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-purple-300/30'}`}>
                                <span>Signal Latency</span>
                                <span>24MS</span>
                            </div>
                            <div className={`h-1 rounded-full overflow-hidden ${theme === 'light' ? 'bg-slate-100' : 'bg-white/5'}`}>
                                <div className="h-full w-[70%] bg-purple-500/50 animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
