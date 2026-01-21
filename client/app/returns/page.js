'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import {
    ArrowLeft,
    Search,
    RotateCcw,
    Calendar,
    Filter,
    Eye,
    Plus,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Package,
    ArrowRight,
    LogOut,
    Sun,
    Moon,
    Languages
} from 'lucide-react';

export default function ReturnsPage() {
    const { user, loading: authLoading, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialSaleId = searchParams.get('saleId');

    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showProcessModal, setShowProcessModal] = useState(false);
    const [searchingSale, setSearchingSale] = useState(false);
    const [selectedSale, setSelectedSale] = useState(null);
    const [saleSearchTerm, setSaleSearchTerm] = useState('');
    const [shopData, setShopData] = useState(null);

    // Form state
    const [returnForm, setReturnForm] = useState({
        sale_id: '',
        product_id: '',
        quantity: 1,
        refund_amount: 0,
        reason: '',
        condition: 'restockable',
        unit_price: 0,
        max_quantity: 0
    });

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login');
                return;
            }
            fetchReturns();
            fetchShopDetails();

            if (initialSaleId) {
                setSaleSearchTerm(initialSaleId);
                setShowProcessModal(true);
            }
        }
    }, [user, authLoading, initialSaleId]);

    const fetchShopDetails = async () => {
        try {
            const response = await api.get('/shop/details');
            setShopData(response.data.shop);
        } catch (error) {
            console.error('Failed to fetch shop details');
        }
    };

    // Auto-search if saleId is provided and modal opens
    useEffect(() => {
        // Only trigger if saleSearchTerm is a valid string/number and NOT an object
        const isValidId = saleSearchTerm && typeof saleSearchTerm !== 'object' && saleSearchTerm !== '[object Object]';
        if (showProcessModal && isValidId && !selectedSale) {
            handleSearchSale(saleSearchTerm);
        }
    }, [showProcessModal, saleSearchTerm, selectedSale]);

    const fetchReturns = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/returns');
            if (data.success) {
                setReturns(data.returns);
            }
        } catch (error) {
            console.error('Error fetching returns:', error);
            toast.error('Failed to load return history');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchSale = async (idToSearch) => {
        // Correctly handle if idToSearch is a React event or undefined
        let id = (typeof idToSearch === 'string' || typeof idToSearch === 'number') ? idToSearch : saleSearchTerm;

        // Paranoid safety check: ensure we never send an object or the string "[object Object]"
        if (!id || typeof id === 'object' || String(id) === '[object Object]' || String(id).includes('object Object')) {
            return;
        }

        // Ensure ID is a clean string/number for the URL
        const cleanId = String(id).trim();
        if (!cleanId) return;

        setSearchingSale(true);
        try {
            const { data } = await api.get(`/sales/${cleanId}`);
            if (data.success) {
                setSelectedSale(data.sale);

                // Auto-select if there is only one product in the sale
                if (data.sale.items && data.sale.items.length === 1) {
                    handleSelectProduct(data.sale.items[0], data.sale.id);
                } else {
                    setReturnForm(prev => ({
                        ...prev,
                        sale_id: data.sale.id
                    }));
                }
            }
        } catch (error) {
            toast.error('Sale not found or access denied');
        } finally {
            setSearchingSale(false);
        }
    };

    const handleSelectProduct = (item, explicitSaleId = null) => {
        setReturnForm(prev => ({
            ...prev,
            sale_id: explicitSaleId || selectedSale?.id || prev.sale_id,
            product_id: item.product_id,
            quantity: 1,  // Default to 1 item for return
            refund_amount: item.price_at_sale * 1,  // Calculate for 1 item
            unit_price: item.price_at_sale,  // Store unit price for auto-calculation
            max_quantity: item.quantity  // Store original quantity for validation
        }));
    };

    const handleQuantityChange = (newQuantity) => {
        const qty = parseInt(newQuantity) || 0;
        setReturnForm(prev => ({
            ...prev,
            quantity: qty,
            refund_amount: prev.unit_price ? (prev.unit_price * qty) : prev.refund_amount
        }));
    };

    const handleSubmitReturn = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/returns', returnForm);
            if (data.success) {
                toast.success('Return processed and inventory updated!');
                setShowProcessModal(false);
                resetForm();
                fetchReturns();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to process return');
        }
    };

    const resetForm = () => {
        setReturnForm({
            sale_id: '',
            product_id: '',
            quantity: 1,
            refund_amount: 0,
            reason: '',
            condition: 'restockable',
            unit_price: 0,
            max_quantity: 0
        });
        setSelectedSale(null);
        setSaleSearchTerm('');
    };

    if (!mounted || authLoading || !user) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'}`}>
            {/* Header */}
            <div className={`sticky top-0 z-40 backdrop-blur-xl border-b ${theme === 'light' ? 'bg-white/80 border-slate-200' : 'bg-[#030712]/80 border-white/10'}`}>
                <div className="container mx-auto px-4 py-4 md:py-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    if (user?.role_name === 'Cashier') {
                                        window.location.href = '/pos';
                                    } else {
                                        window.location.href = '/dashboard';
                                    }
                                }}
                                className={theme === 'light' ? 'hover:bg-slate-100' : 'hover:bg-white/10'}
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                            {shopData?.logo_url && (
                                <img
                                    src={shopData.logo_url}
                                    alt="Shop Logo"
                                    className="h-10 w-auto max-w-[150px] object-contain rounded-lg hidden md:block"
                                />
                            )}
                            <div>
                                <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                                    {shopData?.name || 'Returns Center'}
                                </h1>
                                <p className={`text-sm font-medium ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                                    Track items, process refunds, and manage restocks
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                onClick={() => setShowProcessModal(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white border-0 shadow-lg shadow-indigo-500/20"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Process New Return</span>
                                <span className="sm:hidden">New Return</span>
                            </Button>
                            <div className="flex items-center gap-4">
                                {/* Desktop Settings Shortcuts */}
                                <div className={`hidden md:flex items-center gap-2 p-1.5 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'}`}>
                                    <button
                                        onClick={toggleTheme}
                                        className={`p-2.5 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-indigo-300'}`}
                                    >
                                        {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                                    </button>
                                    <div className={`w-[1px] h-6 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}></div>
                                    <div className="flex gap-1 px-1">
                                        {['en', 'am', 'om', 'ti'].map((lang) => (
                                            <button
                                                key={lang}
                                                onClick={() => changeLanguage(lang)}
                                                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${language === lang
                                                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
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
                                    <LogOut className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="container mx-auto px-4 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Total Returns</p>
                        <p className="text-3xl font-black">{returns.length}</p>
                    </div>
                    <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10 text-emerald-400'}`}>
                        <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1 text-slate-500">Restocked Items</p>
                        <p className="text-3xl font-black">{returns.filter(r => r.condition === 'restockable').length}</p>
                    </div>
                    <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10 text-red-400'}`}>
                        <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1 text-slate-500">Damaged Items</p>
                        <p className="text-3xl font-black">{returns.filter(r => r.condition === 'damaged').length}</p>
                    </div>
                </div>

                {/* Returns Table */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className={`border-b ${theme === 'light' ? 'border-slate-100 bg-slate-50/50' : 'border-white/5 bg-white/5'}`}>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">ID</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Product</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60 text-center">Qty</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Refund</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Condition</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Processed By</th>
                                    <th className="p-4 text-xs font-black uppercase tracking-widest opacity-60">Date</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-100' : 'divide-white/5'}`}>
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="p-8 text-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
                                        </td>
                                    </tr>
                                ) : returns.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="p-12 text-center opacity-50 font-bold">
                                            No returns found in history.
                                        </td>
                                    </tr>
                                ) : (
                                    returns.map((r) => (
                                        <tr key={r.id} className={`group transition-colors ${theme === 'light' ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                            <td className="p-4 font-mono font-bold text-xs opacity-60">#{r.id}</td>
                                            <td className="p-4">
                                                <p className="text-sm font-bold">{r.product_name}</p>
                                                <div className="flex flex-col gap-0.5 mt-1">
                                                    {r.sale_id && <p className="text-[10px] opacity-60 font-medium">Sale: #{r.sale_id}</p>}
                                                    {r.reason && (
                                                        <p className={`text-[10px] italic ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'} font-bold`}>
                                                            "{r.reason}"
                                                        </p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm font-black text-center">{r.quantity}</td>
                                            <td className="p-4 text-sm font-bold">{parseFloat(r.refund_amount).toLocaleString()} ETB</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-[10px] font-black uppercase flex items-center w-fit gap-1 ${r.condition === 'restockable'
                                                    ? (theme === 'light' ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-400')
                                                    : (theme === 'light' ? 'bg-red-100 text-red-700' : 'bg-red-500/20 text-red-400')
                                                    }`}>
                                                    {r.condition === 'restockable' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                                    {r.condition}
                                                </span>
                                            </td>
                                            <td className="p-4 text-sm font-medium">{r.processed_by_name}</td>
                                            <td className="p-4 text-sm opacity-80">
                                                {new Date(r.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </main>

            {/* Process Return Modal */}
            <Modal
                isOpen={showProcessModal}
                onClose={() => { setShowProcessModal(false); resetForm(); }}
                title="Process Product Return"
                maxWidth="md"
            >
                <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                    {/* Step 1: Find Sale */}
                    <div className={`p-4 rounded-xl border-2 transition-all ${selectedSale ? 'border-emerald-500/30 bg-emerald-500/5 shadow-inner' : 'border-dashed border-slate-200 dark:border-white/10'}`}>
                        <p className="text-[10px] uppercase font-black tracking-widest mb-3 opacity-60">Step 1: Link to Sale (Optional but recommended)</p>
                        <div className="flex gap-2">
                            <Input
                                placeholder="Enter Sale ID (e.g. 104)"
                                value={saleSearchTerm}
                                onChange={(e) => setSaleSearchTerm(e.target.value)}
                                className="flex-1"
                            />
                            <Button onClick={() => handleSearchSale()} loading={searchingSale} variant="outline">
                                <Search className="w-4 h-4" />
                            </Button>
                        </div>

                        {selectedSale && (
                            <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/5 animate-in fade-in slide-in-from-top-2">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <p className="text-xs font-bold">Sale #{selectedSale.id}</p>
                                        <p className="text-[10px] opacity-60">{new Date(selectedSale.created_at).toLocaleString()}</p>
                                    </div>
                                    <p className="text-sm font-black text-indigo-500">{parseFloat(selectedSale.total_amount).toLocaleString()} ETB</p>
                                </div>

                                <p className="text-[10px] uppercase font-bold opacity-40 mb-2">Select Item to Return:</p>
                                <div className="space-y-1">
                                    {selectedSale.items?.map((item) => (
                                        <button
                                            key={item.product_id}
                                            type="button"
                                            onClick={() => handleSelectProduct(item)}
                                            className={`w-full flex justify-between items-center p-2 rounded text-xs transition-all border ${returnForm.product_id === item.product_id ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'hover:bg-white/10 border-transparent'}`}
                                        >
                                            <span className="font-bold flex items-center gap-2">
                                                {returnForm.product_id === item.product_id && <CheckCircle2 className="w-3 h-3 text-white" />}
                                                {item.product_name}
                                            </span>
                                            <span className="opacity-80">Qty: {item.quantity}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Step 2: Return Details */}
                    <form onSubmit={handleSubmitReturn} className="space-y-5">
                        <div className="flex items-center justify-between">
                            <p className="text-[10px] uppercase font-black tracking-widest opacity-60">Step 2: Return information</p>
                            {selectedSale && (
                                <button type="button" onClick={() => setSelectedSale(null)} className="text-[10px] font-bold text-rose-500 hover:underline">
                                    Clear Sale Link
                                </button>
                            )}
                        </div>

                        {/* Product Selection Display */}
                        {returnForm.product_id ? (
                            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-indigo-500 text-white">
                                    <Package className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase font-black opacity-50 leading-none mb-1">Returning Product</p>
                                    <p className="text-sm font-black text-indigo-500">
                                        {selectedSale?.items?.find(i => i.product_id === returnForm.product_id)?.product_name || `Product ID: ${returnForm.product_id}`}
                                    </p>
                                </div>
                            </div>
                        ) : !selectedSale ? (
                            <div className="space-y-1">
                                <label className="text-xs font-bold opacity-70">Manual Product ID</label>
                                <Input
                                    type="number"
                                    required
                                    placeholder="Enter Product Database ID"
                                    value={returnForm.product_id}
                                    onChange={(e) => setReturnForm({ ...returnForm, product_id: e.target.value })}
                                />
                            </div>
                        ) : (
                            <div className="p-4 rounded-xl border-2 border-dashed border-amber-500/30 bg-amber-500/5 text-amber-500 text-center animate-pulse">
                                <AlertCircle className="w-5 h-5 mx-auto mb-2" />
                                <p className="text-xs font-black uppercase">Please select a product from step 1 above</p>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold opacity-70">Quantity to Return</label>
                                <Input
                                    type="number"
                                    required
                                    min="1"
                                    max={returnForm.max_quantity || 999}
                                    value={returnForm.quantity}
                                    onChange={(e) => handleQuantityChange(e.target.value)}
                                />
                                {returnForm.max_quantity && (
                                    <p className="text-[10px] opacity-60 mt-1">
                                        Max: {returnForm.max_quantity} items
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold opacity-70">Refund Amount (ETB)</label>
                                <Input
                                    type="number"
                                    required
                                    step="0.01"
                                    value={returnForm.refund_amount}
                                    onChange={(e) => setReturnForm({ ...returnForm, refund_amount: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold opacity-70">Condition & Action</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setReturnForm({ ...returnForm, condition: 'restockable' })}
                                    className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${returnForm.condition === 'restockable' ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-200 dark:border-white/10 opacity-50'}`}
                                >
                                    <Package className="w-5 h-5 " />
                                    <span className="text-[10px] font-black uppercase">Restock Item</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReturnForm({ ...returnForm, condition: 'damaged' })}
                                    className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${returnForm.condition === 'damaged' ? 'border-red-500 bg-red-500/10' : 'border-slate-200 dark:border-white/10 opacity-50'}`}
                                >
                                    <AlertCircle className="w-5 h-5" />
                                    <span className="text-[10px] font-black uppercase">Damaged Loss</span>
                                </button>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold opacity-70">Reason for Return</label>
                            <textarea
                                value={returnForm.reason}
                                onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })}
                                className={`w-full p-3 rounded-xl border font-medium text-sm outline-none transition-all min-h-[80px] ${theme === 'light' ? 'bg-white border-slate-200 focus:border-indigo-500' : 'bg-white/5 border-white/10 focus:border-indigo-500'}`}
                                placeholder="e.g. Defective item, Customer changed mind, Wrong size..."
                            ></textarea>
                        </div>

                        <div className="pt-4 flex gap-3 sticky bottom-0 bg-inherit pb-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="flex-1"
                                onClick={() => { setShowProcessModal(false); resetForm(); }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className={`flex-1 border-0 shadow-lg ${!returnForm.product_id ? 'bg-slate-500' : 'bg-indigo-600 shadow-indigo-500/30'}`}
                                disabled={!returnForm.product_id || returnForm.quantity < 1}
                            >
                                {!returnForm.product_id
                                    ? 'Select Product First'
                                    : returnForm.quantity < 1
                                        ? 'Enter Quantity'
                                        : 'Complete Return'}
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    );
}
