'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { Check, Shield, Zap, CreditCard, ArrowLeft, LogOut, ChevronDown, Plus, Sun, Moon } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useSettings } from '@/context/SettingsContext';

export default function SubscriptionPage() {
    const { user, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'yearly'

    // Logic for Plan Recognition
    const expiryDate = new Date(user?.subscription_expiry);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24)));
    const isPaid = user?.subscription_status === 'paid';
    // Use 60 days as threshold (A monthly user stacking 2 months would have ~60, Yearly has ~365)
    const isLikelyYearly = isPaid && daysRemaining > 60;
    const isLikelyMonthly = isPaid && !isLikelyYearly;

    const [userShops, setUserShops] = useState([]);
    const [showShopSwitcher, setShowShopSwitcher] = useState(false);

    useEffect(() => {
        if (user && user.role === 'Shop Owner') {
            fetchUserShops();
        }
    }, [user]);

    const fetchUserShops = async () => {
        try {
            const response = await api.get('/shop/my-shops');
            setUserShops(response.data.shops || []);
        } catch (error) {
            console.error('Error fetching shops:', error);
        }
    };

    const switchShop = async (shopId) => {
        try {
            await api.post('/shop/switch', { shopId });
            toast.success('Switched to shop');
            window.location.reload();
        } catch (error) {
            toast.error('Failed to switch shop');
        }
    };

    const handleCreateShop = async () => {
        const name = prompt('Enter name for your new shop:');
        if (!name) return;

        try {
            await api.post('/shop/create', { name });
            toast.success('Shop created successfully!');
            window.location.reload();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create shop');
        }
    };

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
                            {/* Shop Switcher */}
                            {user.role === 'Shop Owner' && userShops.length > 0 && (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowShopSwitcher(!showShopSwitcher)}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${theme === 'light' ? 'bg-white border-slate-200 hover:bg-slate-50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                    >
                                        <div className="w-5 h-5 rounded bg-indigo-500 flex items-center justify-center text-[10px] text-white font-black">
                                            {user.shop_name?.charAt(0) || 'S'}
                                        </div>
                                        <span className="text-xs font-bold hidden sm:block truncate max-w-[100px]">{user.shop_name}</span>
                                        <ChevronDown className={`w-3 h-3 transition-transform ${showShopSwitcher ? 'rotate-180' : ''}`} />
                                    </button>

                                    {showShopSwitcher && (
                                        <div className={`absolute right-0 mt-2 w-48 p-2 rounded-xl border z-[60] shadow-2xl ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-slate-900 border-white/10'}`}>
                                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-2">Your Shops</div>
                                            <div className="space-y-1 max-h-48 overflow-y-auto no-scrollbar">
                                                {userShops.map(s => (
                                                    <button
                                                        key={s.id}
                                                        onClick={() => switchShop(s.id)}
                                                        className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-all ${s.id === user?.shop_id ? (theme === 'light' ? 'bg-indigo-50 text-indigo-600' : 'bg-indigo-500/20 text-indigo-400') : (theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5')}`}
                                                    >
                                                        <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black ${s.id === user?.shop_id ? 'bg-indigo-500 text-white' : 'bg-slate-500/20'}`}>
                                                            {s.name.charAt(0)}
                                                        </div>
                                                        <span className="text-xs font-bold truncate">{s.name}</span>
                                                    </button>
                                                ))}
                                            </div>
                                            <button
                                                onClick={handleCreateShop}
                                                className="w-full flex items-center gap-2 p-2 rounded-lg text-left hover:bg-emerald-500/10 text-emerald-500 transition-all border border-dashed border-emerald-500/30 mt-2"
                                            >
                                                <Plus className="w-3 h-3" />
                                                <span className="text-xs font-bold">Add New Shop</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <span className={`text-sm md:block hidden ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                                {user.email}
                            </span>
                            <div className={`hidden md:flex items-center gap-2 p-1 rounded-xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                <button
                                    onClick={toggleTheme}
                                    className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-indigo-300'}`}
                                >
                                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                </button>
                                <div className={`w-[1px] h-4 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                                <div className="flex gap-1 px-1">
                                    {['en', 'am', 'om', 'ti'].map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => changeLanguage(lang)}
                                            className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${language === lang
                                                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/10'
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
                                size="sm"
                                onClick={logout}
                                className="shadow-lg shadow-rose-500/20"
                            >
                                <LogOut className="w-4 h-4" />
                            </Button>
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
                                <p className={`text-xs text-center mt-2 font-bold ${isLikelyMonthly ? 'text-indigo-400 animate-pulse' : 'text-green-500'}`}>
                                    {isLikelyMonthly ? '🎁 Monthly Subscriber Offer: Save 500 ETB' : '💰 Save 1,000 ETB compared to monthly'}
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
                            disabled={loading || isCurrentCycle || (isLikelyYearly && !isYearlySelected)}
                            fullWidth
                            className={`font-semibold py-4 rounded-xl shadow-lg ${isCurrentCycle
                                ? 'bg-indigo-600/50 text-white cursor-default'
                                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-600/20'
                                }`}
                        >
                            {loading ? 'Processing...' : isCurrentCycle ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Check className="w-5 h-5" /> Current Plan ({billingCycle})
                                </span>
                            ) : isLikelyMonthly && isYearlySelected ? (
                                <span className="flex items-center justify-center gap-2">
                                    Upgrade to Yearly (4,500 ETB) <Zap className="w-4 h-4 text-amber-400" />
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    {isYearlySelected ? 'Get Yearly Premium' : 'Get Monthly Premium'} <CreditCard className="w-4 h-4" />
                                </span>
                            )}
                        </Button>

                        <div className="mt-8 flex flex-col items-center justify-center gap-3">
                            <img
                                src="/chapa-logo.png"
                                alt="Chapa"
                                className={`h-8 w-auto object-contain transition-all duration-500 hover:scale-110 ${theme === 'light' ? 'opacity-90' : 'invert opacity-80'}`}
                            />
                            <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${theme === 'light' ? 'text-slate-400' : 'text-indigo-300/30'}`}>
                                SECURED BY CHAPA
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
