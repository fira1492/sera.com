'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import {
    Save,
    Eye,
    ArrowLeft,
    Receipt,
    Printer,
    Type,
    FileText,
    CheckCircle,
    LogOut,
    Moon,
    Sun,
    Upload,
    Image as ImageIcon
} from 'lucide-react';

export default function ReceiptDesignerPage() {
    const { user, loading: authLoading, logout } = useAuth();
    const { theme, toggleTheme, language, changeLanguage, t } = useSettings();
    const router = useRouter();
    const [settings, setSettings] = useState({
        receipt_header: '',
        receipt_footer: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'Shop Owner')) {
            router.push('/dashboard');
            return;
        }
        if (user) {
            fetchSettings();
        }
    }, [user, authLoading, router]);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/shop/receipt-settings');
            if (response.data.settings) {
                setSettings(response.data.settings);
            }
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load settings');
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put('/shop/receipt-settings', settings);
            toast.success('Receipt branding updated!');
        } catch (error) {
            toast.error('Failed to save settings');
        }
        setSaving(false);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            const response = await api.post('/shop/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (response.data.success) {
                // Prepend backend URL if relative path is returned and needed
                // But previously I returned absolute URL from backend if I used req.protocol
                // Wait, I returned absolute URL using req.protocol in backend.
                // However, client/src/lib/api.js might differ.
                // The backend returned 'http://localhost:5000/uploads/...' 
                // Using absolute URL is fine for now.
                setSettings(prev => ({ ...prev, logo_url: response.data.url }));
                toast.success('Logo uploaded successfully!');
            }
        } catch (error) {
            toast.error('Failed to upload logo');
            console.error(error);
        }
        setUploading(false);
    };

    if (loading || authLoading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712] text-white'}`}>
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-indigo-100' : 'bg-indigo-900/20'} blur-[100px] animate-float`} />
                <div className={`absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-purple-100' : 'bg-purple-900/20'} blur-[100px] animate-float-slow`} />
            </div>

            <div className="relative z-10 container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Button
                        variant="ghost"
                        onClick={() => window.location.href = '/dashboard'}
                        className={`mb-4 ${theme === 'light' ? 'hover:bg-slate-200' : 'hover:bg-white/10 text-slate-300 hover:text-white'}`}
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${theme === 'light' ? 'bg-indigo-600 shadow-indigo-200' : 'bg-indigo-500 shadow-indigo-900/30'} shadow-lg`}>
                            <Receipt className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                            <h1 className={`text-3xl font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                {t('receipt_designer') || 'Receipt Designer'}
                            </h1>
                            <p className={`${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} mt-1`}>
                                {t('receipt_designer_desc') || 'Customize how your receipts look for your customers.'}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className={`hidden md:flex items-center gap-1 p-1 rounded-2xl border ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                <button
                                    onClick={toggleTheme}
                                    className={`p-2 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-white text-slate-600 shadow-sm' : 'hover:bg-white/10 text-indigo-300'}`}
                                >
                                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                </button>
                                <div className={`w-[1px] h-4 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                                <div className="flex gap-1 px-1">
                                    {['en', 'am', 'om', 'ti'].map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => changeLanguage(lang)}
                                            className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase transition-all ${language === lang
                                                ? 'bg-indigo-600 text-white shadow-md'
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
                                onClick={logout}
                                className="shadow-lg shadow-rose-500/20"
                            >
                                <LogOut className="w-5 h-5 mr-2" />
                                {t('logout') || 'Logout'}
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Editor Section */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className={`p-8 rounded-3xl border transition-all ${theme === 'light'
                            ? 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'
                            : 'bg-white/5 border-white/10 shadow-2xl backdrop-blur-xl'
                            }`}>

                            <div className="flex items-center gap-3 mb-6">
                                <div className={`p-2 rounded-lg ${theme === 'light' ? 'bg-indigo-50 text-indigo-600' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                    <Type className="w-5 h-5" />
                                </div>
                                <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    Content Editor
                                </h3>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <label className={`text-sm font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                            Header Content
                                        </label>
                                        <span className={`text-xs ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Top of receipt</span>
                                    </div>
                                    <textarea
                                        value={settings.receipt_header || ''}
                                        onChange={(e) => setSettings({ ...settings, receipt_header: e.target.value })}
                                        className={`w-full px-5 py-4 rounded-xl border-2 transition-all duration-200 outline-none resize-none min-h-[140px] font-mono text-sm ${theme === 'light'
                                            ? 'bg-slate-50 border-slate-200 focus:border-indigo-500 focus:bg-white text-slate-800'
                                            : 'bg-black/20 border-white/10 focus:border-indigo-500/50 focus:bg-black/40 text-slate-200'
                                            }`}
                                        placeholder="e.g.,&#10;SUPERMARKET NAME&#10;123 Bole Road, Addis Ababa&#10;Tel: +251 911 000 000&#10;TIN: 0012345678"
                                    />
                                    <p className={`text-xs mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>
                                        💡 Tips: Include Shop Name, Address, Phone Number, and TIN/VAT Number.
                                    </p>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-2">
                                        <label className={`text-sm font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                            Shop Logo URL
                                        </label>
                                        <span className={`text-xs ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Recommended: Black & White</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="flex-1 relative">
                                            <input
                                                type="text"
                                                value={settings.logo_url || ''}
                                                onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                                                className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all duration-200 outline-none font-mono text-sm ${theme === 'light'
                                                    ? 'bg-slate-50 border-slate-200 focus:border-indigo-500 focus:bg-white text-slate-800'
                                                    : 'bg-black/20 border-white/10 focus:border-indigo-500/50 focus:bg-black/40 text-slate-200'
                                                    }`}
                                                placeholder="https://example.com/logo.png"
                                            />
                                            <ImageIcon className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
                                        </div>
                                        <label className={`cursor-pointer px-4 flex items-center justify-center rounded-xl border-2 transition-all hover:scale-105 active:scale-95 ${theme === 'light'
                                            ? 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100'
                                            : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/30'
                                            }`}>
                                            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                                            {uploading ? (
                                                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <Upload className="w-5 h-5" />
                                            )}
                                        </label>
                                    </div>
                                    <p className={`text-xs mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>
                                        💡 Paste a direct link to your logo image.
                                    </p>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-2">
                                        <label className={`text-sm font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                            Footer Content
                                        </label>
                                        <span className={`text-xs ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Bottom of receipt</span>
                                    </div>
                                    <textarea
                                        value={settings.receipt_footer || ''}
                                        onChange={(e) => setSettings({ ...settings, receipt_footer: e.target.value })}
                                        className={`w-full px-5 py-4 rounded-xl border-2 transition-all duration-200 outline-none resize-none min-h-[140px] font-mono text-sm ${theme === 'light'
                                            ? 'bg-slate-50 border-slate-200 focus:border-indigo-500 focus:bg-white text-slate-800'
                                            : 'bg-black/20 border-white/10 focus:border-indigo-500/50 focus:bg-black/40 text-slate-200'
                                            }`}
                                        placeholder="e.g.,&#10;Thank you for shopping with us!&#10;Items are returnable within 24 hours with receipt.&#10;Follow us on Telegram: @myshop"
                                    />
                                    <p className={`text-xs mt-2 ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>
                                        💡 Tips: Include Return Policy, Social Media links, or a Thank You note.
                                    </p>
                                </div>

                                <Button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className={`w-full py-4 text-lg font-bold shadow-xl transition-all hover:scale-[1.02] ${theme === 'light'
                                        ? 'bg-slate-900 text-white hover:bg-slate-800'
                                        : 'bg-indigo-600 hover:bg-indigo-500'
                                        }`}
                                >
                                    {saving ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Saving...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            <Save className="w-5 h-5" />
                                            Save Branding
                                        </span>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Live Preview Section */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-8">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className={`text-lg font-bold flex items-center gap-2 ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
                                    <Eye className="w-5 h-5 text-indigo-500" />
                                    Live Preview
                                </h3>
                                <span className={`text-xs font-mono px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20`}>
                                    Thermal Printer 58/80mm
                                </span>
                            </div>

                            {/* Thermal Receipt Preview */}
                            <div className="relative group perspective-1000">
                                {/* Paper Shadow/Glow */}
                                <div className={`absolute inset-0 bg-white blur-2xl opacity-20 transform translate-y-4 transition-all duration-500 group-hover:opacity-30`} />

                                <div className="relative bg-white text-slate-900 p-6 shadow-2xl transform transition-transform duration-500 group-hover:rotate-x-2 receipt-paper-edge-bottom min-h-[500px]">
                                    {/* Receipt Content */}
                                    <div className="font-mono text-xs leading-relaxed space-y-6 opacity-90">

                                        {/* Logo Preview */}
                                        {settings.logo_url && (
                                            <div className="flex justify-center mb-4">
                                                <img src={settings.logo_url} alt="Shop Logo" className="max-h-32 max-w-[80%] object-contain mx-auto grayscale contrast-125 mix-blend-multiply" />
                                            </div>
                                        )}

                                        {/* Header Preview */}
                                        <div className="text-center space-y-1">
                                            {settings.receipt_header ? (
                                                <div className="whitespace-pre-wrap font-bold text-slate-800 break-words">
                                                    {settings.receipt_header}
                                                </div>
                                            ) : (
                                                <div className="text-slate-300 italic p-4 border-2 border-dashed border-slate-200 rounded-lg">
                                                    Header will appear here...
                                                </div>
                                            )}
                                        </div>

                                        {/* Divider */}
                                        <div className="border-b-2 border-dashed border-slate-300" />

                                        {/* Transaction Details (Fake) */}
                                        <div className="space-y-4">
                                            <div className="flex justify-between text-slate-500 text-[10px] uppercase tracking-wider">
                                                <span>Item</span>
                                                <span>Price</span>
                                            </div>
                                            <div className="space-y-2 font-bold text-slate-700">
                                                <div className="flex justify-between">
                                                    <span>Premium Rice (5kg)</span>
                                                    <span>850.00</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Sunflower Oil (1L)</span>
                                                    <span>220.00</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Pasta Pack x3</span>
                                                    <span>150.00</span>
                                                </div>
                                            </div>

                                            <div className="border-t-2 border-slate-800 pt-2 mt-2">
                                                <div className="flex justify-between font-black text-sm">
                                                    <span>TOTAL</span>
                                                    <span>1,220.00</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer Preview */}
                                        <div className="text-center pt-4 border-t-2 border-dashed border-slate-300">
                                            {settings.receipt_footer ? (
                                                <div className="whitespace-pre-wrap font-bold text-slate-600 break-words text-[10px]">
                                                    {settings.receipt_footer}
                                                </div>
                                            ) : (
                                                <div className="text-slate-300 italic p-4 border-2 border-dashed border-slate-200 rounded-lg">
                                                    Footer will appear here...
                                                </div>
                                            )}
                                        </div>

                                        {/* Barcode Mock */}
                                        <div className="pt-4 flex flex-col items-center gap-1 opacity-50">
                                            <div className="h-8 w-48 bg-slate-900" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, black 2px, black 4px)' }}></div>
                                            <span className="text-[10px] text-slate-400">#REC-2024-8892</span>
                                        </div>

                                    </div>

                                    {/* Jagged Edge Effect */}
                                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-b from-black/5 to-transparent pointer-events-none" />
                                </div>
                            </div>

                            <p className={`text-center text-xs mt-6 ${theme === 'light' ? 'text-slate-400' : 'text-slate-600'}`}>
                                * Actual print quality depends on printer hardware
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
