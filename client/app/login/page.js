'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ShoppingCart, Mail, Lock, Sun, Moon } from 'lucide-react';
import Link from 'next/link';
import { useSettings } from '@/context/SettingsContext';

export default function LoginPage() {
    const { login } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(formData.email, formData.password);
        } catch (error) {
            // Error is handled by AuthContext/toast
        }
        setLoading(false);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (!mounted) return null;

    return (
        <div className={`min-h-screen transition-colors duration-500 flex items-center justify-center p-4 relative overflow-hidden ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'
            }`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-indigo-200/40' : 'bg-blue-600/10'} blur-[120px] animate-float`} />
                <div className={`absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-purple-200/40' : 'bg-purple-600/10'} blur-[120px] animate-float-slow`} style={{ animationDelay: '2s' }} />
                <div className={`absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-indigo-200/40' : 'bg-indigo-600/10'} blur-[120px] animate-float`} style={{ animationDelay: '4s' }} />
            </div>

            {/* Float Controls */}
            <div className="fixed top-8 right-8 z-50 flex items-center gap-4 animate-fade-in">
                <div className={`flex items-center gap-1 p-1 rounded-xl border ${theme === 'light' ? 'bg-white border-slate-200 shadow-lg shadow-slate-200/50' : 'bg-white/10 border-white/10 backdrop-blur-md'}`}>
                    <button
                        onClick={toggleTheme}
                        className={`p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-indigo-600 text-white shadow-sm'}`}
                        title="Toggle Theme"
                    >
                        {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </button>
                    <div className={`w-px h-4 mx-1 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/20'}`} />
                    <select
                        value={language}
                        onChange={(e) => changeLanguage(e.target.value)}
                        className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer pr-2 uppercase"
                    >
                        <option value="en" className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}>EN</option>
                        <option value="am" className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}>አማ</option>
                        <option value="om" className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}>ORO</option>
                        <option value="ti" className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}>ትግር</option>
                    </select>
                </div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="flex flex-col items-center justify-center mb-8 animate-fade-in">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-500 ${theme === 'light'
                        ? 'bg-indigo-600 shadow-xl shadow-indigo-200 rotate-3 hover:rotate-0'
                        : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 backdrop-blur-md border border-white/10 shadow-xl shadow-indigo-500/10'
                        } animate-bounce-in`}>
                        <ShoppingCart className={`w-8 h-8 ${theme === 'light' ? 'text-white' : 'text-indigo-400'}`} />
                    </div>
                    <span className={`text-3xl font-bold transition-colors duration-500 ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent'
                        }`}>{t('app_name')}</span>
                </div>

                {/* Login Card */}
                <div className={`backdrop-blur-xl border transition-all duration-500 rounded-3xl shadow-2xl p-8 animate-scale-in relative group overflow-hidden ${theme === 'light'
                    ? 'bg-white border-slate-200 shadow-slate-200/50'
                    : 'bg-white/[0.03] border-white/10'
                    }`}>
                    <div className="relative z-10">
                        <h2 className={`text-2xl font-bold mb-2 text-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('welcome')}</h2>
                        <p className={`mb-8 text-center text-sm ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{t('sign_in_to_continue')}</p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Input
                                label={t('email')}
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="name@sera.com"
                                required
                                icon={<Mail className="w-5 h-5" />}
                            />

                            <Input
                                label={t('password')}
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                                icon={<Lock className="w-5 h-5" />}
                            />

                            <Button
                                type="submit"
                                fullWidth
                                disabled={loading}
                                size="lg"
                            >
                                {loading ? t('processing') : t('sign_in')}
                            </Button>
                        </form>

                        {/* Demo Accounts */}
                        <div className={`mt-10 pt-6 border-t ${theme === 'light' ? 'border-slate-100' : 'border-white/5'}`}>
                            <p className="text-[10px] text-indigo-500 mb-4 font-black uppercase tracking-[0.2em]">{t('quick_demo_access')}</p>
                            <div className="grid grid-cols-1 gap-3">
                                <div
                                    className={`p-4 rounded-xl text-xs flex justify-between items-center group/demo transition-all cursor-pointer ${theme === 'light' ? 'bg-slate-50 border border-slate-200 hover:bg-white hover:shadow-lg' : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.04]'
                                        }`}
                                    onClick={() => setFormData({ email: 'admin@sera.com', password: 'admin123' })}
                                >
                                    <span className="font-bold">Admin: <span className={theme === 'light' ? 'text-indigo-600' : 'text-gray-300'}>admin@sera.com</span></span>
                                    <span className="text-indigo-500 opacity-0 group-hover/demo:opacity-100 transition-opacity font-bold uppercase tracking-tighter">Click to fill</span>
                                </div>
                                <div
                                    className={`p-4 rounded-xl text-xs flex justify-between items-center group/demo transition-all cursor-pointer ${theme === 'light' ? 'bg-slate-50 border border-slate-200 hover:bg-white hover:shadow-lg' : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.04]'
                                        }`}
                                    onClick={() => setFormData({ email: 'owner@demo.com', password: 'demo123' })}
                                >
                                    <span className="font-bold">Owner: <span className={theme === 'light' ? 'text-indigo-600' : 'text-gray-300'}>owner@demo.com</span></span>
                                    <span className="text-indigo-500 opacity-0 group-hover/demo:opacity-100 transition-opacity font-bold uppercase tracking-tighter">Click to fill</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Back to Home */}
                <div className="text-center mt-8">
                    <Link href="/" className={`text-sm font-bold transition-all flex items-center justify-center gap-2 group ${theme === 'light' ? 'text-slate-400 hover:text-indigo-600' : 'text-gray-500 hover:text-white'
                        }`}>
                        <span className="group-hover:-translate-x-1 transition-transform">←</span> {t('dashboard_nav')}
                    </Link>
                </div>
            </div>
        </div>
    );
}
