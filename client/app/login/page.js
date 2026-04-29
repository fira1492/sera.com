'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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

    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (mounted && user) {
            if (user.role === 'Admin') router.push('/admin');
            else if (user.role === 'Agent') router.push('/agent');
            else router.push('/dashboard');
        }
    }, [user, mounted, router]);

    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(formData.email, formData.password);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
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

                            {/* Error Message Display */}
                            {error && (
                                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm text-center animate-shake">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end -mt-4">
                                <Link
                                    href="/forgot-password"
                                    className={`text-xs font-bold transition-all ${theme === 'light' ? 'text-indigo-600 hover:text-indigo-800' : 'text-indigo-400 hover:text-indigo-300'}`}
                                >
                                    {t('forgot_password')}?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                fullWidth
                                disabled={loading}
                                size="lg"
                            >
                                {loading ? t('processing') : t('sign_in')}
                            </Button>
                        </form>

                        {/* Sign Up Link */}
                        <div className="mt-6 text-center">
                            <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                                {t('dont_have_account') || "Don't have an account?"}{' '}
                                <Link
                                    href="/register"
                                    className={`font-bold transition-all ${theme === 'light' ? 'text-indigo-600 hover:text-indigo-800' : 'text-indigo-400 hover:text-indigo-300'}`}
                                >
                                    {t('sign_up')}
                                </Link>
                            </p>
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
