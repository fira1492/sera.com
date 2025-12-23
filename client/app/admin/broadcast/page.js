'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Send, MessageSquare, Users, CheckCircle } from 'lucide-react';

export default function BroadcastPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [message, setMessage] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    // Check if user is admin
    useEffect(() => {
        if (user && user.role !== 'Admin') {
            router.push('/dashboard');
        }
    }, [user, router]);

    // Show loading while checking auth
    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    // Redirect non-admins
    if (user.role !== 'Admin') {
        return null;
    }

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
                        <button
                            onClick={() => router.push('/admin')}
                            className="group flex items-center text-indigo-400 hover:text-white transition-colors mb-6"
                        >
                            <span className="mr-2 transform group-hover:-translate-x-1 transition-transform">←</span>
                            Back to Admin Dashboard
                        </button>
                        <h1 className="text-4xl md:text-5xl font-extrabold flex items-center gap-4">
                            <div className="p-3 bg-indigo-500/20 rounded-2xl ring-1 ring-white/10 group-hover:scale-110 transition-transform">
                                <MessageSquare className="w-8 h-8 text-indigo-400" />
                            </div>
                            <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
                                Telegram Broadcast
                            </span>
                        </h1>
                        <p className="text-gray-400 mt-4 text-lg">
                            Send instant updates to users with linked Telegram accounts worldwide.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Form Section */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
                                <form onSubmit={handleSendBroadcast} className="space-y-8">
                                    {/* Role Filter */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-3 uppercase tracking-widest flex items-center gap-2">
                                            <Users className="w-4 h-4 text-indigo-400" />
                                            Target Audience
                                        </label>
                                        <div className="relative group">
                                            <select
                                                value={roleFilter}
                                                onChange={(e) => setRoleFilter(e.target.value)}
                                                className="w-full px-5 py-4 bg-white/[0.03] border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="" className="bg-[#0f172a]">Everyone (Recommended)</option>
                                                <option value="Shop Owner" className="bg-[#0f172a]">Shop Owners</option>
                                                <option value="Inventory Manager" className="bg-[#0f172a]">Inventory Managers</option>
                                                <option value="Cashier" className="bg-[#0f172a]">Cashiers</option>
                                            </select>
                                            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                                <CheckCircle className="w-5 h-5" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Message Input */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-3 uppercase tracking-widest flex items-center gap-2">
                                            <Send className="w-4 h-4 text-indigo-400" />
                                            Compose Message
                                        </label>
                                        <div className="relative group">
                                            <textarea
                                                value={message}
                                                onChange={(e) => setMessage(e.target.value)}
                                                placeholder="What's the update today?..."
                                                rows={10}
                                                className="w-full px-6 py-5 bg-white/[0.03] border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all outline-none resize-none font-mono text-sm leading-relaxed"
                                            />
                                            <div className="absolute bottom-4 right-4 text-[10px] text-gray-500 font-mono">
                                                {message.length} characters
                                            </div>
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-3">
                                            <span className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[10px] text-gray-400">*bold*</span>
                                            <span className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[10px] text-gray-400">_italic_</span>
                                            <span className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[10px] text-gray-400">`code`</span>
                                            <span className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[10px] text-gray-400">[link](url)</span>
                                        </div>
                                    </div>

                                    {/* Send Button */}
                                    <button
                                        type="submit"
                                        disabled={loading || !message.trim()}
                                        className="w-full group relative py-5 bg-white text-[#030712] rounded-2xl font-bold text-lg hover:shadow-[0_0_40px_-5px_rgba(255,255,255,0.3)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                                    >
                                        {loading ? (
                                            <div className="flex items-center justify-center gap-3">
                                                <div className="w-5 h-5 border-2 border-[#030712]/30 border-t-[#030712] rounded-full animate-spin" />
                                                Processing Node...
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-center gap-3">
                                                <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                                Transmit to Network
                                            </div>
                                        )}
                                        {/* Hover reflection effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                    </button>
                                </form>
                            </div>

                            {/* Results */}
                            {result && (
                                <div className="bg-emerald-500/10 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-8 shadow-2xl animate-fade-in">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                                            <CheckCircle className="w-8 h-8 text-emerald-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white mb-1">Transmission Success!</h3>
                                            <div className="flex items-center gap-4 text-emerald-400 font-medium">
                                                <span className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full text-sm">
                                                    <Users className="w-4 h-4" /> {result.success} Linked
                                                </span>
                                                {result.failed > 0 && (
                                                    <span className="text-rose-400 flex items-center gap-1.5 bg-rose-500/10 px-3 py-1 rounded-full text-sm">
                                                        ⚠️ {result.failed} Failed
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Information Card */}
                            <div className="bg-blue-500/10 backdrop-blur-xl border border-blue-500/20 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
                                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                                    Protocol Status
                                </h3>
                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                                            <CheckCircle className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <p className="text-sm text-blue-100/70 leading-relaxed">
                                            Only users who completed <span className="text-blue-400 font-bold">2FA Integration</span> will receive the packet.
                                        </p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                                            <MessageSquare className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <p className="text-sm text-blue-100/70 leading-relaxed">
                                            Messages are parsed as <span className="text-blue-400 font-bold">MarkdownV2</span>. Ensure characters like "-" are escaped if needed.
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-8 pt-8 border-t border-white/5">
                                    <div className="flex justify-between text-xs text-gray-500 mb-2 font-mono uppercase">
                                        <span>Current Latency</span>
                                        <span>24ms</span>
                                    </div>
                                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full w-[70%] bg-blue-500/50" />
                                    </div>
                                </div>
                            </div>

                            {/* Usage Card */}
                            <div className="bg-indigo-500/10 backdrop-blur-xl border border-indigo-500/20 rounded-3xl p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.3s' }}>
                                <h3 className="text-lg font-bold text-white mb-4 italic uppercase tracking-tighter">Secure Broadcast</h3>
                                <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                                    Use this for critical maintenance alerts, system updates, or verified business communications.
                                </p>
                                <div className="flex items-center gap-4 px-4 py-3 bg-white/5 rounded-xl border border-white/5 group hover:bg-white/10 transition-colors">
                                    <MessageSquare className="w-5 h-5 text-indigo-400" />
                                    <span className="text-xs font-mono text-indigo-200">BROADCAST_ENABLED: TRUE</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
