'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { Check, Shield, Zap, CreditCard, ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useSettings } from '@/context/SettingsContext';

export default function SubscriptionPage() {
    const { user } = useAuth();
    const { t, theme, mounted } = useSettings();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'yearly'

    // Logic for Plan Recognition
    const expiryDate = new Date(user?.subscription_expiry);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24)));
    const isPaid = user?.subscription_status === 'paid';
    const isLikelyYearly = isPaid && daysRemaining > 45; // Heuristic: more than 45 days left means they likely have a year
    const isLikelyMonthly = isPaid && !isLikelyYearly;

    if (!mounted) return null;

    const handleUpgrade = async () => {
        try {
            setLoading(true);

            // Plan details based on billing cycle
            // Upgrade Logic: If they are monthly and want yearly, give it for 4500
            let amount = billingCycle === 'monthly' ? 500 : 5000;
            if (isLikelyMonthly && billingCycle === 'yearly') {
                amount = 4500;
            }

            // Assuming user has name properties or we split the name
            const [firstName, ...lastNameParts] = (user?.name || '').split(' ');
            const lastName = lastNameParts.join(' ') || 'User';

            const payload = {
                amount,
                email: user?.email,
                first_name: firstName,
                last_name: lastName,
                phone_number: user?.phone || '0900000000',
            };

            const { data } = await api.post('/payment/initialize', payload);

            if (data.success && data.checkout_url) {
                // Redirect to Chapa
                window.location.href = data.checkout_url;
            } else {
                toast.error('Failed to initialize payment');
            }

        } catch (error) {
            console.error('Payment error:', error);
            toast.error(error.response?.data?.message || 'Payment initialization failed');
        } finally {
            setLoading(false);
        }
    };

    const isExpired = user?.subscription_status === 'expired';
    const isYearlySelected = billingCycle === 'yearly';

    // Determine if the selected cycle is the user's current one
    const isCurrentCycle = (isLikelyMonthly && !isYearlySelected) || (isLikelyYearly && isYearlySelected);

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'}`}>
            {/* Header */}
            <div className={`border-b sticky top-0 z-50 backdrop-blur-xl ${theme === 'light' ? 'bg-white/80 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {!isExpired && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.back()}
                                className={theme === 'light' ? 'text-slate-500 hover:text-slate-900' : 'text-gray-400 hover:text-white'}
                            >
                                <ArrowLeft className="w-5 h-5 mr-2" />
                                Back
                            </Button>
                        )}
                        <span className={`text-xl font-bold ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent'}`}>
                            {t('app_name')}
                        </span>
                    </div>
                    {user && (
                        <div className="flex items-center gap-4">
                            <span className={`text-sm ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                                {user.email}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 pt-12">
                <div className="text-center mb-12 animate-fade-in-up">
                    <div className={`inline-flex items-center justify-center p-3 rounded-2xl mb-6 border ${theme === 'light'
                            ? 'bg-indigo-50 border-indigo-100'
                            : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-white/10'
                        }`}>
                        <Zap className={`w-8 h-8 ${isExpired ? 'text-red-500' : 'text-indigo-500'}`} />
                    </div>
                    <h1 className={`text-4xl font-bold mb-4 ${theme === 'light' ? 'text-slate-900' : 'bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400'}`}>
                        {isExpired ? 'Your Trial Has Ended' : isLikelyMonthly && isYearlySelected ? 'Upgrade to Yearly' : 'Upgrade Your Shop'}
                    </h1>
                    <p className={`text-lg max-w-2xl mx-auto ${isExpired
                            ? 'text-red-500 font-medium'
                            : theme === 'light' ? 'text-slate-600' : 'text-gray-400'
                        }`}>
                        {isExpired
                            ? 'Your access has been locked. Please upgrade to Premium to restore access to your dashboard and data.'
                            : isLikelyMonthly && isYearlySelected
                                ? 'Upgrade to our Yearly Plan for a discounted price and save more in the long run!'
                                : 'Unlock powerful features to grow your business with our Premium Plan. Scale without limits.'
                        }
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-start">
                    {/* Free Plan (Current) */}
                    <div className={`border rounded-3xl p-8 relative overflow-hidden backdrop-blur-xl ${theme === 'light'
                            ? 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
                            : 'bg-white/5 border-white/10'
                        }`}>
                        <div className="mb-6">
                            <h3 className={`text-xl font-semibold ${theme === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>Basic Plan</h3>
                            <div className="flex items-baseline mt-2">
                                <span className={`text-3xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Free</span>
                                <span className={`ml-2 ${theme === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>/ month</span>
                            </div>
                            <p className={`text-sm mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>Essential features for small shops.</p>
                        </div>

                        <ul className="space-y-4 mb-8">
                            {[
                                'Up to 50 Products',
                                'Basic Inventory Tracking',
                                'Simple Sales Reports',
                                '1 Staff Member'
                            ].map((feature, i) => (
                                <li key={i} className={`flex items-center text-sm ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                                    <Check className={`w-5 h-5 mr-3 flex-shrink-0 ${theme === 'light' ? 'text-slate-400' : 'text-gray-600'}`} />
                                    {feature}
                                </li>
                            ))}
                        </ul>

                        <Button
                            disabled
                            variant="secondary"
                            fullWidth
                            className={theme === 'light'
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200 py-3'
                                : 'bg-white/10 text-gray-400 cursor-not-allowed border border-white/5 py-3'
                            }
                        >
                            {user?.subscription_status === 'paid' ? 'Basic' : 'Current Plan'}
                        </Button>
                    </div>


                    {/* Premium Plan */}
                    <div className={`border rounded-3xl p-8 relative overflow-hidden backdrop-blur-xl transform hover:scale-105 transition-transform duration-300 shadow-2xl ${theme === 'light'
                            ? 'bg-gradient-to-b from-white to-slate-50 border-indigo-200 shadow-indigo-200/50 ring-4 ring-indigo-500/10'
                            : 'bg-gradient-to-b from-indigo-900/40 to-black border-indigo-500/30 shadow-indigo-500/10'
                        }`}>
                        <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                            RECOMMENDED
                        </div>

                        <div className="mb-6">
                            <h3 className={`text-xl font-semibold flex items-center gap-2 ${theme === 'light' ? 'text-indigo-700' : 'text-indigo-300'}`}>
                                <Zap className="w-5 h-5" /> Premium Plan
                            </h3>

                            {/* Billing Toggle */}
                            <div className="flex items-center justify-center gap-4 mt-4 mb-4">
                                <button
                                    onClick={() => setBillingCycle('monthly')}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${billingCycle === 'monthly'
                                        ? 'bg-indigo-600 text-white'
                                        : theme === 'light' ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-white/5 text-indigo-300 hover:bg-white/10'
                                        }`}
                                >
                                    Monthly
                                </button>
                                <button
                                    onClick={() => setBillingCycle('yearly')}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all relative ${billingCycle === 'yearly'
                                        ? 'bg-indigo-600 text-white'
                                        : theme === 'light' ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-white/5 text-indigo-300 hover:bg-white/10'
                                        }`}
                                >
                                    Yearly
                                    <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                                        Save 17%
                                    </span>
                                </button>
                            </div>

                            <div className="flex items-baseline justify-center mt-2">
                                <span className={`text-4xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    {billingCycle === 'monthly' ? '500' : (isLikelyMonthly ? '4,500' : '5,000')} ETB
                                </span>
                                <span className={`ml-2 ${theme === 'light' ? 'text-indigo-600/70' : 'text-indigo-200/60'}`}>/ {billingCycle === 'monthly' ? 'month' : 'year'}</span>
                            </div>
                            {billingCycle === 'yearly' && (
                                <p className="text-green-500 text-xs text-center mt-2 font-bold">
                                    💰 Save 1,000 ETB compared to monthly
                                </p>
                            )}
                            <p className={`text-sm mt-2 text-center ${theme === 'light' ? 'text-slate-500' : 'text-indigo-200/50'}`}>Everything you need to scale.</p>
                        </div>

                        <ul className="space-y-4 mb-8">
                            {[
                                'Unlimited Products',
                                'Advanced Analytics & Charts',
                                'Multiple Staff logins',
                                'Telegram Notifications',
                                'Priority Support'
                            ].map((feature, i) => (
                                <li key={i} className={`flex items-center text-sm ${theme === 'light' ? 'text-slate-700' : 'text-indigo-100'}`}>
                                    <div className={`rounded-full p-1 mr-3 ${theme === 'light' ? 'bg-indigo-100' : 'bg-indigo-500/20'}`}>
                                        <Check className={`w-3 h-3 flex-shrink-0 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
                                    </div>
                                    {feature}
                                </li>
                            ))}
                        </ul>

                        <Button
                            onClick={handleUpgrade}
                            disabled={loading || isPaid}
                            fullWidth
                            className={`font-semibold py-4 rounded-xl shadow-lg ${isPaid
                                ? 'bg-green-600 hover:bg-green-600 text-white cursor-default'
                                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-600/20'
                                }`}
                        >
                            {isCurrentCycle ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Check className="w-5 h-5" /> Current Plan
                                </span>
                            ) : isPaid ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Check className="w-5 h-5" /> Active Premium {isLikelyYearly ? '(Yearly)' : '(Monthly)'}
                                </span>
                            ) : loading ? 'Processing...' : (
                                <span className="flex items-center justify-center gap-2">
                                    {isLikelyMonthly && isYearlySelected ? 'Upgrade to Yearly' : 'Upgrade with Chapa'} <CreditCard className="w-4 h-4" />
                                </span>
                            )}
                        </Button>

                        <div className="mt-4 flex items-center justify-center gap-2 opacity-50">
                            <img src="https://chapa.co/assets/img/chapa-logo.svg" alt="Chapa" className={`h-5 grayscale ${theme === 'light' ? '' : 'invert'}`} />
                            <span className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>Secured by Chapa</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
