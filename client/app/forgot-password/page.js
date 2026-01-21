'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Mail, Lock, Key, ArrowLeft, ShoppingCart, Sun, Moon } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
    const { forgotPassword, resetPassword } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();

    // Stage 1: Request OTP, Stage 2: Reset Password
    const [stage, setStage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const handleRequestOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        const success = await forgotPassword(email);
        if (success) {
            setStage(2);
        }
        setLoading(false);
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        await resetPassword(email, otp, newPassword);
        setLoading(false);
    };

    const getPasswordStrength = (password) => {
        if (!password) return 0;
        let score = 0;
        if (password.length > 7) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        return score;
    };

    const strength = getPasswordStrength(newPassword);
    const strengthColor = ['bg-slate-200', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-400', 'bg-emerald-600'][strength];
    const strengthLabel = ['', t('very_weak'), t('weak'), t('strong'), t('very_strong')][strength];

    if (!mounted) return null;

    return (
        <div className={`min-h-screen transition-colors duration-500 flex items-center justify-center p-4 relative overflow-hidden ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'
            }`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-indigo-200/40' : 'bg-blue-600/10'} blur-[120px] animate-float`} />
                <div className={`absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-purple-200/40' : 'bg-purple-600/10'} blur-[120px] animate-float-slow`} style={{ animationDelay: '2s' }} />
            </div>

            {/* Float Controls */}
            <div className="fixed top-8 right-8 z-50 flex items-center gap-4 animate-fade-in">
                <div className={`flex items-center gap-1 p-1 rounded-xl border ${theme === 'light' ? 'bg-white border-slate-200 shadow-lg' : 'bg-white/10 border-white/10 backdrop-blur-md'}`}>
                    <button onClick={toggleTheme} className="p-2 rounded-lg transition-all text-indigo-500">
                        {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            <div className="w-full max-w-md relative z-10">
                <div className="flex flex-col items-center justify-center mb-8">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${theme === 'light' ? 'bg-indigo-600 shadow-xl' : 'bg-indigo-500/20 backdrop-blur-md border border-white/10'
                        }`}>
                        <Key className={`w-8 h-8 ${theme === 'light' ? 'text-white' : 'text-indigo-400'}`} />
                    </div>
                </div>

                <div className={`backdrop-blur-xl border rounded-3xl shadow-2xl p-8 transition-all ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/[0.03] border-white/10'
                    }`}>
                    {stage === 1 ? (
                        <form onSubmit={handleRequestOTP} className="space-y-6">
                            <h2 className="text-2xl font-bold text-center">{t('forgot_password')}</h2>
                            <p className="text-sm text-center opacity-70">Enter your email and we'll send you a password reset code.</p>

                            <Input
                                label={t('email')}
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@sera.com"
                                required
                                icon={<Mail className="w-5 h-5" />}
                            />

                            <Button type="submit" fullWidth disabled={loading} size="lg">
                                {loading ? t('processing') : 'Send Reset Code'}
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleReset} className="space-y-6">
                            <h2 className="text-2xl font-bold text-center">Set New Password</h2>
                            <p className="text-sm text-center opacity-70">Enter the 6-digit code we sent to your email and your new password.</p>

                            <Input
                                label="Verification Code"
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="123456"
                                required
                                icon={<Key className="w-5 h-5" />}
                            />

                            <div className="space-y-2">
                                <Input
                                    label="New Password"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    icon={<Lock className="w-5 h-5" />}
                                    className="mb-1"
                                />
                                {newPassword && (
                                    <div className="px-1 animate-fade-in">
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className={`text-[10px] font-black uppercase tracking-widest ${strength <= 1 ? 'text-rose-500' : strength === 2 ? 'text-amber-500' : 'text-emerald-500'
                                                }`}>
                                                {strengthLabel}
                                            </span>
                                            <span className="text-[10px] opacity-40 font-bold">{strength * 25}%</span>
                                        </div>
                                        <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme === 'light' ? 'bg-slate-100' : 'bg-white/5'}`}>
                                            <div
                                                className={`h-full transition-all duration-500 ease-out ${strengthColor}`}
                                                style={{ width: `${strength * 25}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Button type="submit" fullWidth disabled={loading} size="lg">
                                {loading ? t('processing') : 'Reset Password'}
                            </Button>

                            <button
                                type="button"
                                onClick={() => setStage(1)}
                                className="w-full text-sm font-bold opacity-60 hover:opacity-100 transition-opacity"
                            >
                                Re-send email
                            </button>
                        </form>
                    )}
                </div>

                <div className="text-center mt-8">
                    <Link href="/login" className={`text-sm font-bold flex items-center justify-center gap-2 ${theme === 'light' ? 'text-slate-400 hover:text-indigo-600' : 'text-gray-500 hover:text-white'
                        }`}>
                        <ArrowLeft className="w-4 h-4" /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}
