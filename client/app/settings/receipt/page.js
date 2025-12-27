'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import {
    AlertTriangle,
    TrendingDown,
    Package,
    Save,
    Eye,
    ArrowLeft
} from 'lucide-react';

export default function ReceiptDesignerPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [settings, setSettings] = useState({
        receipt_header: '',
        receipt_footer: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [preview, setPreview] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'Shop Owner') {
            router.push('/dashboard');
            return;
        }
        fetchSettings();
    }, [user, router]);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/shop/receipt-settings');
            setSettings(response.data.settings);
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
            toast.success('Receipt settings saved!');
        } catch (error) {
            toast.error('Failed to save settings');
        }
        setSaving(false);
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full"></div></div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-indigo-900 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="mb-6">
                    <Button variant="ghost" onClick={() => router.push('/dashboard')}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden">
                    <div className="p-8 border-b border-slate-200 dark:border-slate-700">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">🎨 Receipt Designer</h1>
                        <p className="text-slate-600 dark:text-slate-400 mt-2">Customize your receipt header and footer with your branding</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                        {/* Editor */}
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                                    Receipt Header
                                </label>
                                <textarea
                                    value={settings.receipt_header || ''}
                                    onChange={(e) => setSettings({ ...settings, receipt_header: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl resize-none focus:ring-2 focus:ring-indigo-500"
                                    rows="5"
                                    placeholder="e.g.,\nABC Grocery Store\n123 Main Street\nPhone: +251...\nThank you for shopping!"
                                />
                                <p className="text-xs text-slate-500 mt-2">💡 Add your shop name, address, phone, or slogan</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                                    Receipt Footer
                                </label>
                                <textarea
                                    value={settings.receipt_footer || ''}
                                    onChange={(e) => setSettings({ ...settings, receipt_footer: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl resize-none focus:ring-2 focus:ring-indigo-500"
                                    rows="5"
                                    placeholder="e.g.,\nFollow us on social media!\nFacebook: @ABCGrocery\nInstagram: @abc.grocery\n\nCome back soon! 😊"
                                />
                                <p className="text-xs text-slate-500 mt-2">💡 Add social media links, return policy, or a thank you message</p>
                            </div>

                            <div className="flex gap-4">
                                <Button onClick={handleSave} disabled={saving} className="flex-1">
                                    <Save className="w-4 h-4 mr-2" />
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                                <Button variant="outline" onClick={() => setPreview(!preview)}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    {preview ? 'Hide' : 'Show'} Preview
                                </Button>
                            </div>
                        </div>

                        {/* Preview */}
                        {preview && (
                            <div className="bg-slate-100 dark:bg-slate-900 p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600">
                                <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-sm mx-auto font-mono text-sm">
                                    {/* Header */}
                                    {settings.receipt_header && (
                                        <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-4 whitespace-pre-wrap">
                                            {settings.receipt_header}
                                        </div>
                                    )}

                                    {/* Sample Items */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between">
                                            <span>Product A</span>
                                            <span>100 ETB</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Product B</span>
                                            <span>50 ETB</span>
                                        </div>
                                        <div className="border-t-2 border-slate-300 pt-2 mt-2 flex justify-between font-bold">
                                            <span>TOTAL</span>
                                            <span>150 ETB</span>
                                        </div>
                                    </div>

                                    {/* Footer */}
                                    {settings.receipt_footer && (
                                        <div className="text-center border-t-2 border-dashed border-slate-300 pt-4 mt-4 text-xs whitespace-pre-wrap">
                                            {settings.receipt_footer}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
