'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ShoppingCart, User, Mail, Lock, Sun, Moon, Phone, Landmark, Users } from 'lucide-react';
import Link from 'next/link';
import { useSettings } from '@/context/SettingsContext';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const [agentSystemEnabled, setAgentSystemEnabled] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'Shop Owner',
        phone: '',
        bank_account: '',
        referral_code: '',
        business_type: 'shop',
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get('/auth/settings');
                if (response.data.success) {
                    setAgentSystemEnabled(response.data.settings.agent_system_enabled === 'true');
                }
            } catch (error) {
                console.error('Error fetching settings:', error);
            }
        };
        fetchSettings();

        const ref = searchParams.get('ref');
        if (ref && ref !== 'null') {
            setFormData(prev => ({ ...prev, referral_code: ref }));
        }
    }, [searchParams]);

    const validate = () => {
        const newErrors = {};

        if (formData.password.length < 6) {
            newErrors.password = t('password_too_short');
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = t('passwords_dont_match');
        }

        if (!formData.phone) {
            newErrors.phone = "Phone number is required";
        }

        if (formData.role === 'Agent') {
            if (!formData.bank_account) newErrors.bank_account = "Bank account is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);
        try {
            await register(
                formData.name,
                formData.email,
                formData.password,
                formData.role,
                formData.phone,
                formData.bank_account,
                formData.referral_code,
                formData.business_type
            );
        } catch (error) {
            // Error is handled in AuthContext/toast
        }
        setLoading(false);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const getPasswordStrength = (password) => {
        if (!password) return 0;
        let score = 0;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        return score;
    };

    const strength = getPasswordStrength(formData.password);
    const strengthColor = [
        'bg-slate-200',
        'bg-rose-500',
        'bg-orange-500',
        'bg-amber-500',
        'bg-emerald-400',
        'bg-emerald-600'
    ][strength];
    const strengthLabel = [
        '',
        t('very_weak'),
        t('weak'),
        t('fair'),
        t('strong'),
        t('very_strong')
    ][strength];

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

                {/* Register Card */}
                <div className={`backdrop-blur-xl border transition-all duration-500 rounded-3xl shadow-2xl p-8 animate-scale-in relative group overflow-hidden ${theme === 'light'
                    ? 'bg-white border-slate-200 shadow-slate-200/50'
                    : 'bg-white/[0.03] border-white/10'
                    }`}>
                    <div className="relative z-10">
                        <h2 className={`text-2xl font-bold mb-2 text-center ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{t('create_account')}</h2>
                        <p className={`mb-8 text-center text-sm ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{t('join_thousands')}</p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className={`grid ${agentSystemEnabled ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'Shop Owner' })}
                                    className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.role === 'Shop Owner'
                                        ? 'border-indigo-500 bg-indigo-500/10'
                                        : 'border-white/10 hover:border-white/20'
                                        }`}
                                >
                                    <ShoppingCart className={`w-6 h-6 ${formData.role === 'Shop Owner' ? 'text-indigo-500' : 'opacity-40'}`} />
                                    <span className="text-xs font-bold">{t('shop_owner')}</span>
                                </button>
                                {agentSystemEnabled && (
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: 'Agent' })}
                                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.role === 'Agent'
                                            ? 'border-purple-500 bg-purple-500/10'
                                            : 'border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <Users className={`w-6 h-6 ${formData.role === 'Agent' ? 'text-purple-500' : 'opacity-40'}`} />
                                        <span className="text-xs font-bold">Agent</span>
                                    </button>
                                )}
                            </div>

                            {formData.role === 'Shop Owner' && (
                                <div className="space-y-2 animate-fade-in">
                                    <label className={`block text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>Business Type</label>
                                    <select
                                        name="business_type"
                                        value={formData.business_type}
                                        onChange={handleChange}
                                        className={`w-full px-5 py-4 border rounded-2xl outline-none transition-all appearance-none cursor-pointer ${theme === 'light'
                                            ? 'bg-white border-slate-200 text-slate-900'
                                            : 'bg-white/5 border-white/10 text-white'
                                            }`}
                                    >
                                        <option value="shop" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Retail Shop</option>
                                        <option value="cafe" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Cafe / Restaurant</option>
                                        <option value="hotel" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Hotel</option>
                                        <option value="resort" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Resort</option>
                                        <option value="wholesaler" className={theme === 'light' ? 'bg-white' : 'bg-slate-900'}>Wholesaler</option>
                                    </select>
                                </div>
                            )}

                            <Input
                                label={t('operative_name')}
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="J. Doe"
                                required
                                icon={<User className="w-5 h-5" />}
                            />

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
                                label="Phone Number"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+251..."
                                required
                                icon={<Phone className="w-5 h-5" />}
                                error={errors.phone}
                            />

                            {formData.role === 'Agent' && (
                                <Input
                                    label="Bank Account"
                                    type="text"
                                    name="bank_account"
                                    value={formData.bank_account}
                                    onChange={handleChange}
                                    placeholder="CBE / Telebirr..."
                                    required
                                    icon={<Landmark className="w-5 h-5" />}
                                    error={errors.bank_account}
                                />
                            )}

                            <Input
                                label={t('referral_code') || "Referral Code (Optional)"}
                                type="text"
                                name="referral_code"
                                value={formData.referral_code}
                                onChange={handleChange}
                                placeholder="Enter agent code"
                                icon={<Users className="w-5 h-5" />}
                            />

                            <div className="space-y-2">
                                <Input
                                    label={t('password')}
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    required
                                    icon={<Lock className="w-5 h-5" />}
                                    error={errors.password}
                                    className="mb-1"
                                />
                                {formData.password && (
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

                            <Input
                                label={t('confirm') + ' ' + t('password')}
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                                icon={<Lock className="w-5 h-5" />}
                                error={errors.confirmPassword}
                            />

                            <Button
                                type="submit"
                                fullWidth
                                disabled={loading}
                                size="lg"
                                className="mt-4"
                            >
                                {loading ? t('processing') : t('create_account')}
                            </Button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className={`text-sm ${theme === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
                                {t('already_have_account')}{' '}
                                <Link href="/login" className="text-indigo-500 font-bold hover:text-indigo-600 transition-colors">
                                    {t('sign_in')}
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
