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
    const isExpired = user?.subscription_status === 'expired';

    // Use 60 days as threshold (A monthly user stacking 2 months would have ~60, Yearly has ~365)
    // Use 90 days as threshold (Monthly users rarely stack 3+ months, Yearly has ~365)
    const isLikelyYearly = isPaid && daysRemaining > 90;
    const isLikelyMonthly = isPaid && !isLikelyYearly;

    // True Current Plan Check
    const isProActive = user?.subscription_plan === 'pro' && !isExpired;
    const isEnterpriseActive = user?.subscription_plan === 'enterprise' && !isExpired;
    const isYearlyActive = isEnterpriseActive && isLikelyYearly;
    const isMonthlyEnterpriseActive = isEnterpriseActive && !isLikelyYearly;

    const [userShops, setUserShops] = useState([]);
    const [showShopSwitcher, setShowShopSwitcher] = useState(false);

    useEffect(() => {
        if (user) {
            if (user.role === 'Admin') router.push('/admin');
            else if (user.role === 'Agent') router.push('/agent');
            else if (user.role === 'Shop Owner') {
                fetchUserShops();
            }
        }
    }, [user, router]);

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

    const handleUpgrade = async (planAmount) => {
        try {
            setLoading(true);

            // Assuming user has name properties or we split the name
            const [firstName, ...lastNameParts] = (user?.name || '').split(' ');
            const lastName = lastNameParts.join(' ') || 'User';

            const payload = {
                amount: planAmount,
                email: user?.email,
                first_name: firstName,
                last_name: lastName,
                phone_number: user?.phone || '0900000000',
            };

            // const { data } = await api.post('/payment/initialize', payload);

            // const { data } = await api.post('/payment/initialize', payload);

            // Temporary Coming Soon Message
            toast.custom((t) => (
                <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
                    <div className="flex-1 w-0 p-4">
                        <div className="flex items-start">
                            <div className="flex-shrink-0 pt-0.5">
                                <Zap className="h-10 w-10 text-indigo-500 text-3xl" />
                            </div>
                            <div className="ml-3 flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                    Payments Coming Soon!
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Our automated payment gateway is in final testing. Please contact our sales team at <b>0960988217 or 0703911769</b> to upgrade manually.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ), { duration: 5000 });

            // Payment logic disabled for now
            // if (data?.success && data?.checkout_url) {
            //     window.location.href = data.checkout_url;
            // }

        } catch (error) {
            console.error('Payment error:', error);
            toast.error(error.response?.data?.message || 'Payment initialization failed');
        } finally {
            setLoading(false);
        }
    };

    const SHOW_COMING_SOON = false;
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

            <div className="max-w-6xl mx-auto p-6 pt-12">
                {SHOW_COMING_SOON ? (
                    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center animate-fade-in-up">
                        <div className={`p-8 rounded-[3rem] mb-10 border transition-all duration-700 hover:rotate-3 ${theme === 'light'
                            ? 'bg-indigo-50 border-indigo-100 shadow-2xl shadow-indigo-200/50'
                            : 'bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-indigo-500/20 border-white/10 shadow-3xl shadow-indigo-900/40'
                            }`}>
                            <Zap className="w-20 h-20 text-indigo-500 animate-pulse" />
                        </div>
                        <h1 className={`text-6xl md:text-8xl font-black mb-8 tracking-tightest ${theme === 'light' ? 'text-slate-900' : 'bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-300 to-gray-500'}`}>
                            COMING SOON
                        </h1>
                        <p className={`text-xl md:text-2xl max-w-2xl mx-auto leading-relaxed font-medium mb-12 ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                            Our premium membership portal and automated payment systems are currently being calibrated for maximum efficiency.
                        </p>
                        <div className="flex flex-wrap justify-center gap-6 opacity-80">
                            <div className={`px-8 py-4 rounded-3xl border backdrop-blur-md flex items-center gap-4 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                <Shield className="w-6 h-6 text-emerald-500" />
                                <span className="text-sm font-black uppercase tracking-widest">Secure Gateway</span>
                            </div>
                            <div className={`px-8 py-4 rounded-3xl border backdrop-blur-md flex items-center gap-4 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                <Zap className="w-6 h-6 text-amber-500" />
                                <span className="text-sm font-black uppercase tracking-widest">Instant Activation</span>
                            </div>
                        </div>
                        <div className="mt-20 flex flex-col items-center gap-4">
                            <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-40">Powered by SERA RetailOS</p>
                            <div className={`w-40 h-[1px] ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="text-center mb-16 animate-fade-in-up">
                            <div className={`inline-flex items-center justify-center p-4 rounded-3xl mb-6 border ${theme === 'light'
                                ? 'bg-indigo-50 border-indigo-100 shadow-xl shadow-indigo-100/50'
                                : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-white/10 shadow-2xl shadow-indigo-900/20'
                                }`}>
                                <Zap className={`w-10 h-10 ${isExpired ? 'text-rose-500' : 'text-indigo-500'}`} />
                            </div>
                            <h1 className={`text-5xl font-black mb-6 tracking-tight ${theme === 'light' ? 'text-slate-900' : 'bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-gray-400'}`}>
                                {isExpired ? 'Account Locked' : 'Choose Your Power Level'}
                            </h1>
                            <p className={`text-xl max-w-2xl mx-auto leading-relaxed ${isExpired
                                ? 'text-rose-500 font-bold'
                                : theme === 'light' ? 'text-slate-600' : 'text-gray-400'
                                }`}>
                                {isExpired
                                    ? 'Your access has expired. Please select a plan below to unlock your dashboard and continue growing your business.'
                                    : 'Scale your business with surgical precision. Choose the plan that fits your vision.'
                                }
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start mb-20">
                            {/* Pro Plan */}
                            <div className={`border rounded-[32px] p-8 relative overflow-hidden backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] ${theme === 'light'
                                ? 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
                                : 'bg-white/5 border-white/10 hover:border-indigo-500/30'
                                }`}>
                                <div className="mb-8">
                                    <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 ${theme === 'light' ? 'text-slate-400' : 'text-indigo-400/60'}`}>Recommended for Growth</h3>
                                    <h2 className={`text-3xl font-black mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Pro Monthly</h2>
                                    <div className="flex items-baseline mt-4">
                                        <span className={`text-5xl font-black tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>1,000</span>
                                        <span className={`ml-2 text-sm font-bold opacity-40 uppercase tracking-widest`}>ETB / Mo</span>
                                    </div>
                                </div>

                                <ul className="space-y-4 mb-10">
                                    {[
                                        'Up to 200 Products',
                                        '2 Staff Accounts',
                                        'Standard Analytics',
                                        'Inventory Tracking',
                                        'Digital Receipts',
                                        'Daily Profit Reports'
                                    ].map((feature, i) => (
                                        <li key={i} className={`flex items-center text-sm font-bold ${theme === 'light' ? 'text-slate-600' : 'text-indigo-100/70'}`}>
                                            <Check className="w-5 h-5 mr-3 text-emerald-500" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    onClick={() => handleUpgrade(1000)}
                                    disabled={loading || isProActive || isEnterpriseActive}
                                    fullWidth
                                    variant={(isProActive || isEnterpriseActive) ? 'secondary' : 'primary'}
                                    className={`py-5 rounded-2xl font-black uppercase tracking-widest transition-all ${(isProActive || isEnterpriseActive) ? 'opacity-50 cursor-default' : 'shadow-xl shadow-indigo-500/30'}`}
                                >
                                    {loading ? 'Processing...' : isProActive ? 'Current Plan' : isEnterpriseActive ? 'Active Access' : 'Get Started'}
                                </Button>
                            </div>

                            {/* Enterprise Pro */}
                            <div className={`border rounded-[40px] p-8 relative overflow-hidden backdrop-blur-xl transition-all duration-500 hover:scale-[1.05] z-10 ${theme === 'light'
                                ? 'bg-slate-900 border-slate-800 text-white shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)]'
                                : 'bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 border-white/20 shadow-[0_32px_64px_-16px_rgba(79,70,229,0.3)]'
                                }`}>
                                <div className="absolute top-0 right-0 bg-white text-slate-900 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-bl-2xl">
                                    Elite Choice
                                </div>

                                <div className="mb-8">
                                    <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 text-indigo-200/60`}>Full Power Locked</h3>
                                    <h2 className={`text-3xl font-black mb-2 text-white`}>Enterprise Pro</h2>
                                    <div className="flex items-baseline mt-4">
                                        <span className={`text-5xl font-black tracking-tighter text-white`}>2,500</span>
                                        <span className={`ml-2 text-sm font-bold opacity-60 uppercase tracking-widest`}>ETB / Mo</span>
                                    </div>
                                </div>

                                <ul className="space-y-4 mb-10">
                                    {[
                                        'Unlimited Products',
                                        'Unlimited Staff Accounts',
                                        'Telegram Smart Alerts',
                                        'Multi-Shop Control',
                                        'Customer Loyalty System',
                                        'Smart Stock Forecast',
                                        '24/7 Priority VIP Support'
                                    ].map((feature, i) => (
                                        <li key={i} className={`flex items-center text-sm font-bold text-indigo-50`}>
                                            <Zap className="w-5 h-5 mr-3 text-amber-400 fill-amber-400" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    onClick={() => handleUpgrade(2500)}
                                    disabled={loading || isEnterpriseActive}
                                    className={`w-full py-6 rounded-2xl font-black uppercase tracking-widest transition-all hover:-translate-y-1 shadow-2xl flex items-center justify-center ${isEnterpriseActive
                                        ? 'bg-white/20 text-white cursor-default'
                                        : 'bg-white text-indigo-600 hover:bg-indigo-50'
                                        }`}
                                >
                                    {loading ? 'Processing...' : isMonthlyEnterpriseActive ? 'Current Plan' : isYearlyActive ? 'Active Access' : 'Go Enterprise'}
                                </button>
                            </div>

                            {/* Enterprise Premium (Yearly) */}
                            <div className={`border rounded-[32px] p-8 relative overflow-hidden backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] ${theme === 'light'
                                ? 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
                                : 'bg-white/5 border-white/10'
                                }`}>
                                <div className="mb-8">
                                    <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 text-emerald-500`}>Maximum Value (Save 50%)</h3>
                                    <h2 className={`text-3xl font-black mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Enterprise Premium</h2>
                                    <div className="flex items-baseline mt-4">
                                        <span className={`text-5xl font-black tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>15,000</span>
                                        <span className={`ml-2 text-sm font-bold opacity-40 uppercase tracking-widest`}>ETB / Yr</span>
                                    </div>
                                    <p className="text-[10px] font-bold text-emerald-500 mt-2">Only 1,250 ETB / month effectively!</p>
                                </div>

                                <ul className="space-y-4 mb-10">
                                    {[
                                        'Everything in Enterprise Pro',
                                        'Full Year Access',
                                        'Brand Customization',
                                        'Advanced Tax Reporting',
                                        'Zero Price Increases',
                                        'Lifetime Analytics Data'
                                    ].map((feature, i) => (
                                        <li key={i} className={`flex items-center text-sm font-bold ${theme === 'light' ? 'text-slate-600' : 'text-indigo-100/70'}`}>
                                            <Check className="w-5 h-5 mr-3 text-emerald-500" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    onClick={() => handleUpgrade(15000)}
                                    disabled={loading || isYearlyActive}
                                    fullWidth
                                    variant="success"
                                    className={`py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 ${isYearlyActive ? 'opacity-50 cursor-default' : ''}`}
                                >
                                    {loading ? 'Processing...' : isYearlyActive ? 'Current Plan' : 'Save with Yearly'}
                                </Button>
                            </div>
                        </div>
                    </>
                )}

                <div className="flex flex-col items-center gap-6 pb-20 border-t border-white/5 pt-12">
                    <div className="flex items-center gap-8 flex-wrap justify-center opacity-60 grayscale hover:grayscale-0 transition-all duration-700">
                        <img src="/chapa-logo.png" alt="Chapa" className={`h-10 w-auto ${theme === 'light' ? '' : 'invert'}`} />
                        <div className={`w-[1px] h-6 bg-slate-500/20`}></div>
                        <span className="text-xs font-black tracking-[0.5em] uppercase">Secured by Chapa</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
