'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { Search, Plus, Minus, Trash2, ShoppingCart, LogOut, X, Check, Sun, Moon, TrendingUp, Megaphone, Menu, LayoutDashboard, RotateCcw, Languages, Printer, Bluetooth, Cable, Eye, EyeOff } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { ESCPOSEncoder, PrinterService } from '@/lib/printer';

export default function POSPage() {
    const { user, loading: authLoading, logout } = useAuth();
    const { t, theme, toggleTheme, language, changeLanguage, mounted } = useSettings();
    const router = useRouter();
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [discount, setDiscount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);
    const [lastSale, setLastSale] = useState(null);
    const [offline, setOffline] = useState(false);
    const [broadcasts, setBroadcasts] = useState([]);
    const [showBroadcastsModal, setShowBroadcastsModal] = useState(false);
    const [hasUnreadBroadcasts, setHasUnreadBroadcasts] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showOfflineQueue, setShowOfflineQueue] = useState(false);
    const [offlineQueueItems, setOfflineQueueItems] = useState([]);
    const [customerPhone, setCustomerPhone] = useState('');
    const [customer, setCustomer] = useState(null);
    const [loyaltyLoading, setLoyaltyLoading] = useState(false);
    const [shopData, setShopData] = useState(null);

    // Printer states
    const [showPrinterModal, setShowPrinterModal] = useState(false);
    const [printerConnected, setPrinterConnected] = useState(false);
    const [printerType, setPrinterType] = useState(null);
    const [autoPrint, setAutoPrint] = useState(false);

    useEffect(() => {
        const storedAutoPrint = localStorage.getItem('auto_print') === 'true';
        setAutoPrint(storedAutoPrint);
        setPrinterType(localStorage.getItem('printer_type'));
    }, []);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }

        if (user) {
            // Load cached products first for instant start
            const cachedProducts = localStorage.getItem('pos_products_cache');
            if (cachedProducts) {
                setProducts(JSON.parse(cachedProducts));
                setLoading(false);
            }

            fetchProducts();
            fetchShopDetails();
        }

        // Online/Offline listeners
        window.addEventListener('online', () => setOffline(false));
        window.addEventListener('offline', () => setOffline(true));
        setOffline(!navigator.onLine);

        return () => {
            window.removeEventListener('online', () => setOffline(false));
            window.removeEventListener('offline', () => setOffline(true));
        };
    }, [user, authLoading, router]);

    const fetchShopDetails = async () => {
        try {
            const response = await api.get('/shop/details');
            setShopData(response.data.shop);
        } catch (error) {
            console.error('Failed to fetch shop details');
        }
    };

    const fetchProducts = async () => {
        try {
            const [productsRes, broadcastsRes] = await Promise.all([
                api.get('/products'),
                api.get('/dashboard/data').catch(() => ({ data: { data: { broadcasts: [] } } }))
            ]);

            setProducts(productsRes.data.products);
            const fetchedBroadcasts = broadcastsRes.data.data?.broadcasts || [];
            setBroadcasts(fetchedBroadcasts);

            // Check if there are new broadcasts
            if (fetchedBroadcasts.length > 0) {
                const lastSeenId = localStorage.getItem('last_seen_broadcast_id');
                if (lastSeenId !== fetchedBroadcasts[0].id.toString()) {
                    setHasUnreadBroadcasts(true);
                }
            }

            localStorage.setItem('pos_products_cache', JSON.stringify(productsRes.data.products));
            setLoading(false);
        } catch (error) {
            if (!navigator.onLine) {
                setOffline(true);
            } else {
                toast.error('Failed to update system data');
            }
            setLoading(false);
        }
    };

    const filteredProducts = products.filter(
        (p) =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.barcode?.includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleProductVisibility = async (productId, currentStatus) => {
        try {
            const newStatus = currentStatus ? 0 : 1;
            
            // Optimistic update
            setProducts(prevProducts =>
                prevProducts.map(p =>
                    p.id === productId ? { ...p, is_public: newStatus } : p
                )
            );

            // Update backend
            await api.put(`/products/${productId}`, {
                is_public: newStatus
            });

            toast.success(newStatus ? 'Product is now visible in public search' : 'Product hidden from public search');
        } catch (error) {
            // Revert on error
            setProducts(prevProducts =>
                prevProducts.map(p =>
                    p.id === productId ? { ...p, is_public: currentStatus } : p
                )
            );
            toast.error('Failed to update product visibility');
            console.error('Toggle visibility error:', error);
        }
    };

    const lookupCustomer = async (phone) => {
        if (phone.length >= 10 && !loyaltyLoading) {
            setLoyaltyLoading(true);
            try {
                const response = await api.get(`/shop/customers/${phone}`);
                if (response.data.customer) {
                    setCustomer(response.data.customer);
                    if (response.data.customer.loyaltyDiscount > 0) {
                        toast.success(response.data.customer.message);
                        const total = calculateTotal();
                        const discountAmount = total * (response.data.customer.loyaltyDiscount / 100);
                        setDiscount(discountAmount);
                    }
                } else {
                    setCustomer(null);
                }
            } catch (error) {
                console.error('Customer lookup failed:', error);
            }
            setLoyaltyLoading(false);
        }
    };

    const addToCart = (product) => {
        const existingItem = cart.find((item) => item.product_id === product.id);

        if (existingItem) {
            if (existingItem.quantity >= product.quantity) {
                toast.error('Insufficient stock');
                return;
            }
            setCart(
                cart.map((item) =>
                    item.product_id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            );
        } else {
            if (product.quantity < 1) {
                toast.error('Out of stock');
                return;
            }
            setCart([...cart, { product_id: product.id, name: product.name, price: product.price, quantity: 1, max_quantity: product.quantity }]);
        }
    };

    const updateQuantity = (productId, change) => {
        setCart(
            cart.map((item) => {
                if (item.product_id === productId) {
                    const newQuantity = item.quantity + change;
                    if (newQuantity < 1) return item;
                    if (newQuantity > item.max_quantity) {
                        toast.error('Insufficient stock');
                        return item;
                    }
                    return { ...item, quantity: newQuantity };
                }
                return item;
            })
        );
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter((item) => item.product_id !== productId));
    };

    const calculateTotal = () => {
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        return Math.max(0, subtotal - discount);
    };

    const [pendingCount, setPendingCount] = useState(0);

    // Update pending count on load/change
    useEffect(() => {
        const queue = JSON.parse(localStorage.getItem('pending_sales') || '[]');
        setPendingCount(queue.length);
    }, [cart, lastSale]);

    const openOfflineQueue = () => {
        const rawQueue = localStorage.getItem('pending_sales');
        const queue = rawQueue ? JSON.parse(rawQueue) : [];
        setOfflineQueueItems(queue);
        setShowOfflineQueue(true);
    };

    const [syncingIds, setSyncingIds] = useState(new Set());

    const syncIndividualSale = async (sale) => {
        if (!sale?.offline_id) return;
        if (syncingIds.has(sale.offline_id)) return;

        setSyncingIds(prev => new Set(prev).add(sale.offline_id));
        const toastId = toast.loading("Syncing selected sale...");

        try {
            // Validate
            if (!sale.items || sale.items.length === 0) {
                removeSaleFromQueue(sale.offline_id);
                toast.error("Removed corrupt data", { id: toastId });
                return;
            }

            const payload = {
                items: sale.items.map(it => ({ product_id: it.product_id, quantity: it.quantity })),
                payment_method: sale.payment_method || 'cash',
                discount: parseFloat(sale.discount || 0),
                offline_id: sale.offline_id
            };

            await api.post('/sales', payload);

            // Success: Remove from queue
            removeSaleFromQueue(sale.offline_id);
            toast.success("Sale synced successfully!", { id: toastId });
            fetchProducts();

        } catch (error) {
            const errMsg = error.response?.data?.message || '';
            if (errMsg.includes('already synced')) {
                removeSaleFromQueue(sale.offline_id);
                toast.success("Already synced (Removed duplicate)", { id: toastId });
            } else {
                console.error('Sync failed:', error);
                toast.error(`Failed: ${errMsg || 'Connection Error'}`, { id: toastId });
            }
        } finally {
            setSyncingIds(prev => {
                const next = new Set(prev);
                next.delete(sale.offline_id);
                return next;
            });
        }
    };

    const removeSaleFromQueue = (offlineId) => {
        const currentQueue = JSON.parse(localStorage.getItem('pending_sales') || '[]');
        const updatedQueue = currentQueue.filter(s => s.offline_id !== offlineId);
        localStorage.setItem('pending_sales', JSON.stringify(updatedQueue));
        setPendingCount(updatedQueue.length);
        setOfflineQueueItems(updatedQueue); // Update UI list
    };

    const syncSales = async () => {
        if (processing) return;

        // 1. Get current queue
        const rawQueue = localStorage.getItem('pending_sales');
        if (!rawQueue) {
            setPendingCount(0);
            return;
        }

        const queue = JSON.parse(rawQueue);
        if (queue.length === 0) {
            setPendingCount(0);
            return;
        }

        // STRICT ONE-BY-ONE MODE
        setProcessing(true);
        const currentSale = queue[0]; // Take only the first item
        const toastId = toast.loading(`Syncing 1 of ${queue.length}...`);

        try {
            // Validate
            if (!currentSale || !currentSale.items || currentSale.items.length === 0) {
                // If corrupt, remove it and recurse
                const nextQueue = queue.slice(1);
                localStorage.setItem('pending_sales', JSON.stringify(nextQueue));
                setPendingCount(nextQueue.length);
                toast.dismiss(toastId);
                setProcessing(false);
                setTimeout(syncSales, 500);
                return;
            }

            const payload = {
                items: currentSale.items.map(it => ({ product_id: it.product_id, quantity: it.quantity })),
                payment_method: currentSale.payment_method || 'cash',
                discount: parseFloat(currentSale.discount || 0),
                offline_id: currentSale.offline_id
            };

            await api.post('/sales', payload);

            // SUCCESS: Remove ONLY this item
            const nextQueue = queue.slice(1);
            localStorage.setItem('pending_sales', JSON.stringify(nextQueue));
            setPendingCount(nextQueue.length);

            toast.success("Item synced!");
            fetchProducts();

            // Wait 500ms then trigger next one
            toast.dismiss(toastId);
            setProcessing(false);
            if (nextQueue.length > 0) {
                setTimeout(syncSales, 500);
            }

        } catch (error) {
            // Check for "Already Synced"
            const errMsg = error.response?.data?.message || '';
            if (errMsg.includes('already synced')) {
                const nextQueue = queue.slice(1);
                localStorage.setItem('pending_sales', JSON.stringify(nextQueue));
                setPendingCount(nextQueue.length);
                toast.success("Skipped duplicate.");

                toast.dismiss(toastId);
                setProcessing(false);
                if (nextQueue.length > 0) {
                    setTimeout(syncSales, 500);
                }
                return;
            }

            console.error('Sync failed:', error);
            toast.error(`Sync Stuck: ${errMsg || 'Connection Error'}`, { id: toastId, duration: 5000 });
            setProcessing(false);
            // STOP HERE. Do not continue. User must fix or retry.
        }
    };

    const recordOfflineSale = (saleData) => {
        const queue = JSON.parse(localStorage.getItem('pending_sales') || '[]');
        const offlineId = `OFF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const saleWithId = {
            ...saleData,
            offline_id: offlineId
        };

        queue.push(saleWithId);
        localStorage.setItem('pending_sales', JSON.stringify(queue));
        setPendingCount(queue.length);

        toast.success('Offline: Sale recorded and queued for sync!');
        setLastSale({
            saleId: offlineId,
            items: saleData.items,
            total: saleData.total,
            discount: saleData.discount,
            date: new Date(),
            isOffline: true
        });

        // Auto-print if enabled
        if (autoPrint) {
            printReceipt({
                saleId: offlineId,
                items: saleData.items,
                total: saleData.total,
                discount: saleData.discount,
                date: new Date(),
                isOffline: true
            });
        }

        setShowReceipt(true);
        setCart([]);
        setDiscount(0);
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;

        setProcessing(true);
        const total = calculateTotal();
        const saleData = {
            items: cart,
            payment_method: paymentMethod,
            discount: discount,
            total: total,
            customer_id: customer?.id || null
        };

        try {
            // Force offline if navigator says so
            if (!navigator.onLine || offline) {
                recordOfflineSale(saleData);
                setProcessing(false);
                return;
            }

            const { data } = await api.post('/sales', saleData);
            const saleResult = { ...data, items: cart, total: total, discount: discount, date: new Date() };
            setLastSale(saleResult);

            // Auto-print if enabled
            if (autoPrint) {
                printReceipt(saleResult);
            }

            setShowReceipt(true);
            setCart([]);
            setDiscount(0);
            setCustomer(null);
            setCustomerPhone('');
            fetchProducts();
        } catch (error) {
            // If the server is closed or unreachable, fallback to offline
            if (!error.response || error.code === 'ECONNABORTED') {
                recordOfflineSale(saleData);
            } else {
                toast.error(error.response?.data?.message || 'Sale failed');
            }
        } finally {
            setProcessing(false);
        }
    };

    if (!mounted) return null;

    const handleConnectBluetooth = async () => {
        const result = await PrinterService.connectBluetooth();
        if (result.success) {
            setPrinterConnected(true);
            setPrinterType('bluetooth');
            toast.success('Bluetooth Printer Connected');
        } else {
            toast.error(result.message || 'Failed to connect Bluetooth printer');
        }
    };

    const handleConnectUSB = async () => {
        const result = await PrinterService.connectUSB();
        if (result.success) {
            setPrinterConnected(true);
            setPrinterType('usb');
            toast.success('USB Printer Connected');
        } else {
            toast.error(result.message || 'Failed to connect USB printer');
        }
    };

    const printReceipt = async (sale) => {
         const dataToPrint = sale || lastSale;
         if (!dataToPrint) return;

         if (!PrinterService.isConnected()) {
             // Fallback to standard browser printing if no thermal printer is connected
             window.print();
             return;
         }

         try {
            const encoder = new ESCPOSEncoder();
            encoder.initialize()
                .align('center')
                .size(2, 2)
                .bold(true)
                .line(shopData?.name || 'SERA POS')
                .size(1, 1)
                .bold(false);

            if (shopData?.receipt_header) {
                encoder.line(shopData.receipt_header);
            }

            encoder.line('--------------------------------')
                .align('left')
                .bold(true)
                .line(`Receipt #: ${dataToPrint.saleId}`)
                .line(`Date: ${new Date(dataToPrint.date).toLocaleString()}`)
                .line(`Cashier: ${user?.name}`)
                .bold(false)
                .line('--------------------------------');

            dataToPrint.items.forEach(item => {
                encoder.line(item.name)
                    .align('right')
                    .line(`${item.quantity} x ${parseFloat(item.price).toLocaleString()} = ${(item.quantity * item.price).toLocaleString()}`)
                    .align('left');
            });

            encoder.line('--------------------------------')
                .align('right')
                .bold(true)
                .line(`Subtotal: ${(dataToPrint.total + (dataToPrint.discount || 0)).toLocaleString()} ETB`);

            if (dataToPrint.discount > 0) {
                encoder.line(`Discount: -${dataToPrint.discount.toLocaleString()} ETB`);
            }

            encoder.size(2, 2)
                .line(`TOTAL: ${dataToPrint.total.toLocaleString()} ETB`)
                .size(1, 1)
                .bold(false)
                .line('--------------------------------')
                .align('center');

            if (shopData?.receipt_footer) {
                encoder.line(shopData.receipt_footer);
            }

            encoder.line('Thank you for your business!')
                .line('Powered by Sera')
                .feed(4)
                .cut();

            await PrinterService.print(encoder.encode());
            toast.success('Receipt Printed');
        } catch (error) {
            console.error('Print failed:', error);
            toast.error('Print failed. Check connection.');
        }
    };

    const toggleAutoPrint = () => {
        const newValue = !autoPrint;
        setAutoPrint(newValue);
        localStorage.setItem('auto_print', newValue.toString());
        toast.success(`Auto-print ${newValue ? 'Enabled' : 'Disabled'}`);
    };

    const openBroadcasts = () => {
        setShowBroadcastsModal(true);
        setHasUnreadBroadcasts(false);
        if (broadcasts.length > 0) {
            localStorage.setItem('last_seen_broadcast_id', broadcasts[0].id.toString());
        }
    };

    if (!mounted || loading || authLoading || !user) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'} selection:bg-indigo-500/30 overflow-x-hidden`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none print:hidden">
                <div className={`absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full ${theme === 'light' ? 'bg-indigo-200/40' : 'bg-blue-600/10'} blur-[80px] animate-float will-change-transform shadow-2xl`} />
            </div>

            {/* Active Broadcast Notification */}
            {hasUnreadBroadcasts && broadcasts.length > 0 && (
                <div onClick={openBroadcasts} className={`py-2 px-4 cursor-pointer transition-all animate-in slide-in-from-top duration-500 overflow-hidden ${broadcasts[0].type === 'warning' ? 'bg-amber-500 hover:bg-amber-600' : broadcasts[0].type === 'error' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}>
                    <div className="flex items-center justify-center gap-3">
                        <Megaphone className="w-4 h-4 text-white animate-bounce" />
                        <p className="text-sm font-black text-white uppercase tracking-tighter">
                            <span className="opacity-70 mr-2">NEW ANNOUNCEMENT:</span> {broadcasts[0].message}
                        </p>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className={`relative z-50 border-b transition-colors duration-300 ${theme === 'light' ? 'bg-white/80 border-slate-200' : 'bg-white/5 border-white/10'} backdrop-blur-xl print:hidden shadow-2xl`}>
                <div className="container mx-auto px-6 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {shopData?.logo_url ? (
                                <img
                                    src={shopData.logo_url}
                                    alt="Shop Logo"
                                    className="h-10 w-auto max-w-[150px] object-contain rounded-lg shadow-sm"
                                />
                            ) : (
                                <div className={`p-2 rounded-xl ${theme === 'light' ? 'bg-indigo-600' : 'bg-indigo-500'} shadow-lg shadow-indigo-500/30`}>
                                    <ShoppingCart className="w-5 h-5 text-white" />
                                </div>
                            )}
                            <div>
                                <h1 className={`text-xl font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    {shopData?.name || t('pos')} <span className="text-[9px] opacity-20 font-mono">v17 v2</span>
                                </h1>
                                <div className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    <p className={`text-[10px] font-bold ${theme === 'light' ? 'text-slate-500' : 'text-indigo-200/60'}`}>
                                        {offline ? t('offline_mode') : 'SYSTEM ONLINE'}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="hidden lg:flex items-center gap-2 flex-wrap justify-end">
                            {pendingCount > 0 && (
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={openOfflineQueue}
                                        className={`px-3 py-2 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 animate-pulse shadow-lg ${theme === 'light' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-emerald-50 text-emerald-500 hover:bg-emerald-100'}`}
                                    >
                                        <TrendingUp className="w-3.5 h-3.5" />
                                        {t('sync_data')} ({pendingCount})
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (confirm('Are you sure you want to clear these pending syncs? This will delete the offline sales permanently.')) {
                                                localStorage.setItem('pending_sales', '[]');
                                                setPendingCount(0);
                                                toast.success('Offline queue cleared');
                                            }
                                        }}
                                        className={`p-2 rounded-xl border transition-all ${theme === 'light' ? 'bg-rose-50 border-rose-100 text-rose-500 hover:bg-rose-100' : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'}`}
                                        title="Clear Offline Queue"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}

                            <button
                                onClick={() => setShowPrinterModal(true)}
                                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border shadow-md ${printerConnected ? 'bg-indigo-600 text-white border-indigo-700' : (theme === 'light' ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white')}`}
                            >
                                <Printer className={`w-3.5 h-3.5 ${printerConnected ? 'animate-pulse' : ''}`} />
                                {printerConnected ? `PRINTER: ${printerType?.toUpperCase()}` : 'CONNECT PRINTER'}
                            </button>

                            <button
                                onClick={() => window.location.href = '/dashboard'}
                                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border shadow-md ${theme === 'light' ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'}`}
                            >
                                <LayoutDashboard className="w-3.5 h-3.5" />
                                {t('dashboard')}
                            </button>

                            <button
                                onClick={() => router.push('/returns')}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border-2 shadow-lg ${theme === 'light' ? 'bg-amber-500 hover:bg-amber-600 border-amber-600 text-white shadow-amber-200' : 'bg-amber-500 hover:bg-amber-600 border-amber-400 text-white shadow-amber-500/30'}`}
                            >
                                <RotateCcw className="w-4 h-4" />
                                RETURNS
                            </button>


                            <div className="flex items-center gap-2 p-1 rounded-xl border border-white/10 bg-white/5 shadow-inner">
                                <button
                                    onClick={toggleTheme}
                                    className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-indigo-300'}`}
                                >
                                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                </button>
                                <div className="w-[1px] h-4 bg-white/10"></div>
                                <div className="flex gap-0.5 px-0.5">
                                    {['en', 'am', 'om', 'ti'].map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => changeLanguage(lang)}
                                            className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${language === lang
                                                ? 'bg-indigo-500 text-white shadow-lg'
                                                : theme === 'light' ? 'text-slate-400 hover:text-slate-600' : 'text-gray-500 hover:text-white'
                                                }`}
                                        >
                                            {lang === 'om' ? 'oro' : lang === 'ti' ? 'ti' : lang}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={logout}
                                className={`px-3 py-2 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 border ${theme === 'light' ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100' : 'bg-rose-600 text-white border-0 shadow-lg shadow-rose-500/30'}`}
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                {t('logout') || 'Exit'}
                            </button>
                        </div>

                        {/* Mobile Menu Toggle */}
                        <div className="lg:hidden flex items-center gap-2">
                            {pendingCount > 0 && (
                                <button
                                    onClick={syncSales}
                                    className="p-2 rounded-xl bg-emerald-500 text-white animate-pulse"
                                >
                                    <TrendingUp className="w-5 h-5" />
                                </button>
                            )}
                            <button
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                                className={`p-2 rounded-xl border transition-all ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/10 border-white/30 text-white'}`}
                            >
                                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {showMobileMenu && (
                    <div className={`lg:hidden border-t border-white/10 ${theme === 'light' ? 'bg-white' : 'bg-[#030712]'} animate-in slide-in-from-top duration-300 shadow-2xl overflow-hidden`}>
                        <div className="container mx-auto px-6 py-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => window.location.href = '/dashboard'}
                                    className={`px-3 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-start gap-2 border ${theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white'}`}
                                >
                                    <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                                    {t('dashboard')}
                                </button>
                                <button
                                    onClick={() => { setShowPrinterModal(true); setShowMobileMenu(false); }}
                                    className={`px-3 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-start gap-2 border ${printerConnected ? 'border-indigo-500 text-indigo-500 bg-indigo-50' : (theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white')}`}
                                >
                                    <Printer className="w-4 h-4" />
                                    {printerConnected ? `Printer: ${printerType.toUpperCase()}` : 'Connect Printer'}
                                </button>
                                <button
                                    onClick={() => router.push('/returns')}
                                    className={`px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-start gap-2 border-2 shadow-lg ${theme === 'light' ? 'bg-amber-500 hover:bg-amber-600 border-amber-600 text-white shadow-amber-200' : 'bg-amber-500 hover:bg-amber-600 border-amber-400 text-white shadow-amber-500/30'}`}
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    RETURNS
                                </button>
                                <button
                                    onClick={() => { openBroadcasts(); setShowMobileMenu(false); }}
                                    className={`px-3 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-start gap-2 border ${hasUnreadBroadcasts ? 'border-amber-500 text-amber-500 bg-amber-50' : (theme === 'light' ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900' : 'bg-white/10 hover:bg-white/20 border-white/30 text-white')}`}
                                >
                                    <Megaphone className="w-4 h-4" />
                                    Announcements
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={toggleTheme}
                                        className="p-2 rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
                                    >
                                        {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                    </button>
                                    <select
                                        value={language}
                                        onChange={(e) => changeLanguage(e.target.value)}
                                        className="bg-transparent text-sm font-black focus:outline-none cursor-pointer uppercase"
                                    >
                                        <option value="en" className="bg-slate-900 text-white">EN</option>
                                        <option value="am" className="bg-slate-900 text-white">አማ</option>
                                        <option value="om" className="bg-slate-900 text-white">ORO</option>
                                        <option value="ti" className="bg-slate-900 text-white">ትግር</option>
                                    </select>
                                </div>
                                <button
                                    onClick={() => { logout(); setShowMobileMenu(false); }}
                                    className="bg-rose-500/20 text-rose-500 border border-rose-500/30 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 hover:bg-rose-500 hover:text-white transition-all"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    {t('logout')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </header>

            <main className="relative z-10 container mx-auto px-6 py-8 print:hidden">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Products Section */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card
                            title={t('product_catalog')}
                            className="bg-transparent"
                            headerAction={
                                <div className="relative group flex-1 max-w-md">
                                    <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${theme === 'light' ? 'text-slate-400' : 'text-gray-500'
                                        }`} />
                                    <input
                                        type="text"
                                        placeholder={t('search')}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className={`w-full pl-12 pr-6 py-4 border rounded-2xl outline-none transition-all ${theme === 'light'
                                            ? 'bg-slate-100/50 border-slate-200 focus:bg-white focus:border-indigo-500 text-slate-900'
                                            : 'bg-white/5 border-white/10 focus:bg-white/10 focus:border-white/20 text-white'
                                            }`}
                                    />
                                </div>
                            }
                        >
                            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar -mx-2 -mb-2 p-2">
                                {filteredProducts.map((product) => (
                                    <button
                                        key={product.id}
                                        onClick={() => addToCart(product)}
                                        disabled={product.quantity < 1}
                                        className={`group relative p-5 border rounded-2xl text-left transition-all duration-300 ${product.quantity < 1
                                            ? (theme === 'light' ? 'bg-slate-50 border-slate-100 opacity-50' : 'bg-white/[0.02] border-white/5 opacity-50') + ' cursor-not-allowed'
                                            : (theme === 'light'
                                                ? 'bg-white border-slate-200 hover:border-indigo-500 hover:shadow-xl'
                                                : 'bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-white/10 shadow-lg')
                                            }`}
                                    >
                                        {/* Visibility Toggle Button */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleProductVisibility(product.id, product.is_public);
                                            }}
                                            className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all z-10 ${
                                                product.is_public
                                                    ? (theme === 'light' 
                                                        ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                                                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30')
                                                    : (theme === 'light'
                                                        ? 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                                        : 'bg-white/10 text-white/40 hover:bg-white/20')
                                            }`}
                                            title={product.is_public ? 'Public (visible in search)' : 'Private (hidden from search)'}
                                        >
                                            {product.is_public ? <Eye size={14} /> : <EyeOff size={14} />}
                                        </button>

                                        <div className={`font-bold text-base mb-1 truncate pr-8 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{product.name}</div>
                                        <div className={`text-[10px] uppercase font-black tracking-widest mb-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-300/70'}`}>{product.category}</div>
                                        <div className="flex flex-col gap-2">
                                            <span className={`text-xl font-black ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>
                                                {parseFloat(product.price).toLocaleString()} <span className={`text-[10px] ${theme === 'light' ? 'text-slate-400' : 'text-white/40'}`}>{t('etb')}</span>
                                            </span>
                                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                                                <span className={`${product.quantity <= (product.low_stock_threshold || 10) ? 'text-rose-500' : (theme === 'light' ? 'text-slate-500' : 'text-indigo-200/40')}`}>
                                                    {t('stock')}: {product.quantity}
                                                </span>
                                                {product.like_count > 0 && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-400">
                                                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                                                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                                                        </svg>
                                                        {product.like_count}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        {/* Hover Overlay */}
                                        <div className="absolute inset-x-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <div className="bg-indigo-600 text-white text-[10px] font-black py-2 rounded-xl text-center shadow-lg shadow-indigo-600/30 uppercase">
                                                {t('add_product')}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Cart Section */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card title={`${t('cart')} (${cart.length})`}>
                            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar mb-8">
                                {cart.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                            <ShoppingCart className={`w-8 h-8 ${theme === 'light' ? 'text-slate-300' : 'text-gray-600'}`} />
                                        </div>
                                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">{t('search')}...</p>
                                    </div>
                                ) : (
                                    cart.map((item) => (
                                        <div key={item.product_id} className={`group p-4 border rounded-2xl transition-all ${theme === 'light'
                                            ? 'bg-slate-50 border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-lg'
                                            : 'bg-white/[0.03] border-white/5 hover:border-white/10'
                                            }`}>
                                            <div className="flex items-start justify-between gap-4 mb-4">
                                                <div className="flex-1 min-w-0">
                                                    <p className={`font-bold truncate ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.name}</p>
                                                    <p className={`text-xs font-mono ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>{parseFloat(item.price).toLocaleString()} {t('etb')}</p>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(item.product_id)}
                                                    className="p-2 text-rose-500 hover:text-rose-600 transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className={`flex items-center gap-2 rounded-xl p-1 ${theme === 'light' ? 'bg-white border border-slate-200' : 'bg-white/5'}`}>
                                                    <button
                                                        onClick={() => updateQuantity(item.product_id, -1)}
                                                        className={`p-1.5 rounded-lg transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-900' : 'hover:bg-white/10 text-gray-400 hover:text-white'}`}
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="w-8 text-center font-black text-xs">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.product_id, 1)}
                                                        className={`p-1.5 rounded-lg transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-900' : 'hover:bg-white/10 text-gray-400 hover:text-white'}`}
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">{t('subtotal')}</p>
                                                    <p className={`font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{(item.price * item.quantity).toLocaleString()} <span className="text-[10px]">{t('etb')}</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {cart.length > 0 && (
                                <div className={`space-y-6 pt-6 border-t animate-fade-in ${theme === 'light' ? 'border-slate-100' : 'border-white/10'}`}>
                                    {/* Customer Loyalty */}
                                    <div className="space-y-2">
                                        <label className={`text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-400'}`}>
                                            Customer Phone (Optional)
                                        </label>
                                        <Input
                                            type="tel"
                                            value={customerPhone}
                                            onChange={(e) => {
                                                setCustomerPhone(e.target.value);
                                                lookupCustomer(e.target.value);
                                            }}
                                            placeholder="+251..."
                                            className="font-mono"
                                        />
                                        {customer && (
                                            <div className={`p-3 rounded-xl border animate-fade-in ${customer.loyaltyDiscount > 0
                                                ? 'bg-green-50 border-green-300 dark:bg-green-500/10 dark:border-green-500/30'
                                                : 'bg-blue-50 border-blue-300 dark:bg-blue-500/10 dark:border-blue-500/30'
                                                }`}>
                                                <p className={`font-bold text-sm ${customer.loyaltyDiscount > 0 ? 'text-green-700 dark:text-green-400' : 'text-blue-700 dark:text-blue-400'
                                                    }`}>
                                                    ✅ {customer.name}
                                                </p>
                                                <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-white/70'}`}>
                                                    Visits: {customer.visits} {customer.visits >= 5 ? '🎉' : ''}
                                                </p>
                                                {customer.loyaltyDiscount > 0 && (
                                                    <p className="text-green-600 dark:text-green-400 font-bold text-sm mt-1">
                                                        💰 {customer.loyaltyDiscount}% Discount Applied!
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className={`text-[10px] font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-400'}`}>{t('discount')}</span>
                                            <div className="flex-1 max-w-[120px]">
                                                <Input
                                                    type="number"
                                                    value={discount}
                                                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                                    placeholder="0.00"
                                                    className="text-right font-black"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5'
                                        } mb-6`}>
                                        <span className={`text-xs font-black uppercase tracking-widest ${theme === 'light' ? 'text-slate-500' : 'text-indigo-300/60'}`}>{t('total_bill')}</span>
                                        <span className={`text-3xl font-black ${theme === 'light' ? 'text-indigo-600' : 'text-white'}`}>
                                            {calculateTotal().toLocaleString()} <span className={`text-xs font-normal ${theme === 'light' ? 'text-slate-400' : 'text-white/40'}`}>{t('etb')}</span>
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        <label className={`block text-xs font-black uppercase tracking-widest px-1 ${theme === 'light' ? 'text-slate-500' : 'text-indigo-400'}`}>{t('settings')}</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[
                                                { id: 'cash', label: 'CASH' },
                                                { id: 'card', label: 'CARD' },
                                                { id: 'mobile_money', label: 'MOBILE' }
                                            ].map((method) => (
                                                <button
                                                    key={method.id}
                                                    onClick={() => setPaymentMethod(method.id)}
                                                    className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${paymentMethod === method.id
                                                        ? (theme === 'light' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 scale-[1.02]' : 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/40 scale-[1.02]')
                                                        : (theme === 'light' ? 'bg-white text-slate-400 border border-slate-200 hover:border-indigo-500 hover:text-indigo-600' : 'bg-white/5 text-indigo-200/40 hover:bg-white/10 border border-white/5')
                                                        }`}
                                                >
                                                    {method.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-4">
                                        <Button
                                            fullWidth
                                            onClick={handleCheckout}
                                            disabled={processing}
                                            className={`py-4 rounded-xl text-sm font-black transition-all shadow-lg ${theme === 'light'
                                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
                                                }`}
                                        >
                                            {processing ? (
                                                <div className="w-5 h-5 border-3 border-white/10 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <>
                                                    <Check className="w-5 h-5 mr-2" />
                                                    {t('execute_transaction')}
                                                </>
                                            )}
                                        </Button>
                                        <button
                                            onClick={() => setCart([])}
                                            className="w-full py-3 text-rose-500 font-bold uppercase tracking-widest text-xs hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                        >
                                            {t('cancel')} {t('cart')}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </main>

            {/* Receipt Modal */}
            {
                showReceipt && lastSale && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 print:p-0 bg-black/80 backdrop-blur-md print:bg-white overflow-y-auto">
                        <div className="bg-white text-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-md p-8 animate-scale-in print:shadow-none print:rounded-none relative">
                            {/* Close button */}
                            <button
                                onClick={() => setShowReceipt(false)}
                                className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 transition-colors print:hidden"
                            >
                                <X className="w-6 h-6 text-slate-400" />
                            </button>

                            <div className="text-center mb-8">
                                {/* Logo */}
                                {shopData?.logo_url && (
                                    <div className="flex justify-center mb-4">
                                        <img
                                            src={shopData.logo_url}
                                            alt="Shop Logo"
                                            className="max-h-20 max-w-[180px] object-contain grayscale-0"
                                        />
                                    </div>
                                )}

                                {shopData?.receipt_header ? (
                                    <div className="mb-4 whitespace-pre-wrap font-bold text-slate-800 border-b border-dashed border-slate-200 pb-4 text-xs leading-relaxed">
                                        {shopData.receipt_header}
                                    </div>
                                ) : (
                                    !shopData?.logo_url && (
                                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200">
                                            <div className="text-3xl font-black">{shopData?.name?.charAt(0) || 'S.'}</div>
                                        </div>
                                    )
                                )}
                                <h2 className="text-2xl font-black uppercase tracking-tighter">{t('transaction_success')}</h2>
                                <p className="text-sm font-bold text-slate-400 mt-1 italic">{t('record')} #{lastSale.saleId}</p>
                                <div className={`mt-4 inline-block px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${lastSale.isOffline ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                    {lastSale.isOffline ? 'Offline Record' : t('verified_by_sera')}
                                </div>
                            </div>

                            <div className="space-y-4 mb-8 border-y-2 border-dashed border-slate-200 py-6">
                                {lastSale.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <p className="font-bold text-slate-800">{item.name}</p>
                                            <p className="text-xs font-bold text-slate-400">{item.quantity} {t('items')} @ {parseFloat(item.price).toLocaleString()} {t('etb')}</p>
                                        </div>
                                        <p className="font-black text-slate-900">{(item.quantity * item.price).toLocaleString()} <span className="text-[10px]">{t('etb')}</span></p>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 mb-8">
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between items-center text-sm font-bold text-slate-400 uppercase tracking-widest">
                                        <span>{t('subtotal')}</span>
                                        <span>{(lastSale.total + (lastSale.discount || 0)).toLocaleString()} {t('etb')}</span>
                                    </div>
                                    {lastSale.discount > 0 && (
                                        <div className="flex justify-between items-center text-sm font-bold text-rose-500 uppercase tracking-widest">
                                            <span>{t('discount')}</span>
                                            <span>- {lastSale.discount.toLocaleString()} {t('etb')}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center">
                                        <span className="text-xl font-black uppercase tracking-tighter">{t('total_bill')}</span>
                                        <span className="text-3xl font-black text-indigo-600">{lastSale.total.toLocaleString()} {t('etb')}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <span>{t('timestamp')}</span>
                                    <span>{lastSale?.date?.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <span>{t('cashier')}</span>
                                    <span>{user?.name}</span>
                                </div>
                            </div>

                            {shopData?.receipt_footer && (
                                <div className="text-center text-xs font-bold text-slate-500 mt-6 pt-6 border-t-2 border-dashed border-slate-100 whitespace-pre-wrap">
                                    {shopData.receipt_footer}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 print:hidden mt-8">
                                <Button
                                    variant="secondary"
                                    onClick={() => setShowReceipt(false)}
                                    className="py-4"
                                >
                                    Next Sale
                                </Button>
                                <Button
                                    onClick={printReceipt}
                                    className="py-4"
                                >
                                    {t('print_receipt')}
                                </Button>
                            </div>
                        </div>
                    </div>
                )
            }
            {/* Printer Modal */}
            <Modal
                isOpen={showPrinterModal}
                onClose={() => setShowPrinterModal(false)}
                title={t('printer_settings')}
                maxWidth="md"
            >
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={handleConnectBluetooth}
                            className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${printerType === 'bluetooth' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-500' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                        >
                            <Bluetooth className="w-8 h-8" />
                            <span className="font-bold text-sm">Bluetooth</span>
                        </button>
                        <button
                            onClick={handleConnectUSB}
                            className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${printerType === 'usb' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-500' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                        >
                            <Cable className="w-8 h-8" />
                            <span className="font-bold text-sm">Cable (USB)</span>
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                        <div>
                            <p className="font-bold text-sm">Auto-print Receipts</p>
                            <p className="text-xs text-gray-500">Automatically print after every sale</p>
                        </div>
                        <button
                            onClick={toggleAutoPrint}
                            className={`w-12 h-6 rounded-full transition-all relative ${autoPrint ? 'bg-indigo-600' : 'bg-gray-600'}`}
                        >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${autoPrint ? 'right-1' : 'left-1'}`} />
                        </button>
                    </div>

                    {printerConnected && (
                        <div className="space-y-2">
                            <Button
                                fullWidth
                                onClick={async () => {
                                    const encoder = new ESCPOSEncoder();
                                    encoder.initialize()
                                        .align('center')
                                        .size(2, 2)
                                        .line('PRINTER TEST')
                                        .size(1, 1)
                                        .line('----------------')
                                        .line(`Type: ${printerType.toUpperCase()}`)
                                        .line(`Status: Connected`)
                                        .line(`Time: ${new Date().toLocaleTimeString()}`)
                                        .line('----------------')
                                        .feed(4)
                                        .cut();
                                    try {
                                        await PrinterService.print(encoder.encode());
                                        toast.success('Test Page Printed');
                                    } catch (e) {
                                        toast.error('Test Print Failed');
                                    }
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                                <Check className="w-4 h-4 mr-2" />
                                Test Print
                            </Button>

                            <Button
                                variant="danger"
                                fullWidth
                                onClick={() => {
                                    PrinterService.disconnect();
                                    setPrinterConnected(false);
                                    setPrinterType(null);
                                    toast.success('Printer Disconnected');
                                }}
                            >
                                Disconnect Printer
                            </Button>
                        </div>
                    )}
                </div>
            </Modal>
            {/* Broadcasts Modal */}
            <Modal
                isOpen={showBroadcastsModal}
                onClose={() => setShowBroadcastsModal(false)}
                title="System Announcements"
                maxWidth="2xl"
            >
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                    {broadcasts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 opacity-40">
                            <Megaphone className="w-16 h-16 mb-4" />
                            <p className="font-black italic uppercase tracking-widest text-sm">No Active Announcements</p>
                        </div>
                    ) : (
                        broadcasts.map((bc) => (
                            <div key={bc.id} className={`p-5 rounded-2xl border-2 transition-all ${bc.type === 'warning'
                                ? (theme === 'light' ? 'bg-amber-50 border-amber-200' : 'bg-amber-500/10 border-amber-500/50')
                                : bc.type === 'error'
                                    ? (theme === 'light' ? 'bg-rose-50 border-rose-200' : 'bg-rose-500/10 border-rose-500/50')
                                    : (theme === 'light' ? 'bg-indigo-50 border-indigo-200' : 'bg-indigo-500/10 border-indigo-500/50')
                                }`}>
                                <div className="flex items-start gap-4">
                                    <div className={`p-3 rounded-xl ${bc.type === 'warning' ? 'bg-amber-500' : bc.type === 'error' ? 'bg-rose-500' : 'bg-indigo-500'} text-white shadow-lg`}>
                                        <Megaphone className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`text-[10px] font-black uppercase tracking-widest opacity-60`}>
                                                Sent {new Date(bc.sent_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className={`text-base font-bold leading-relaxed`}>
                                            {bc.message}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="mt-8 flex justify-end">
                    <Button onClick={() => setShowBroadcastsModal(false)} variant="secondary" className="px-10 font-black uppercase tracking-widest">
                        Close
                    </Button>
                </div>
            </Modal>

            {/* Offline Queue Modal */}
            <Modal
                isOpen={showOfflineQueue}
                onClose={() => setShowOfflineQueue(false)}
                title={`Pending Offline Sales (${offlineQueueItems.length})`}
                maxWidth="3xl"
            >
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar p-2">
                    {offlineQueueItems.length === 0 ? (
                        <div className="text-center py-10 opacity-50">
                            <p>All clean! No pending sales.</p>
                        </div>
                    ) : (
                        offlineQueueItems.map((sale, idx) => (
                            <div key={idx} className={`p-4 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'} flex items-center justify-between`}>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="text-xs font-mono opacity-50">{sale.offline_id}</div>
                                        <div className="text-xs font-bold bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">Pending</div>
                                    </div>
                                    <h3 className="font-bold text-lg">
                                        {(sale.total || 0).toLocaleString()} <span className="text-xs font-normal opacity-50">ETB</span>
                                    </h3>
                                    <p className="text-xs opacity-60 font-bold uppercase tracking-wider">
                                        {sale.items?.length || 0} Items • {new Date().toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button
                                        size="sm"
                                        disabled={syncingIds.has(sale.offline_id)}
                                        onClick={() => syncIndividualSale(sale)}
                                        className={theme === 'light' ? 'bg-indigo-600 text-white' : 'bg-indigo-500 text-white'}
                                    >
                                        <TrendingUp className={`w-4 h-4 mr-2 ${syncingIds.has(sale.offline_id) ? 'animate-spin' : ''}`} />
                                        {syncingIds.has(sale.offline_id) ? 'Syncing...' : 'Sync Now'}
                                    </Button>
                                    <button
                                        onClick={() => {
                                            if (confirm('Delete this offline sale forever?')) removeSaleFromQueue(sale.offline_id);
                                        }}
                                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="mt-6 flex justify-end">
                    <Button
                        variant="secondary"
                        onClick={() => setShowOfflineQueue(false)}
                    >
                        Close Manager
                    </Button>
                </div>
            </Modal>

        </div >
    );
}
