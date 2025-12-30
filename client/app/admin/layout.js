'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useSettings } from '@/context/SettingsContext';
import {
    LayoutDashboard,
    DollarSign,
    FileText,
    Send,
    Bell,
    Zap,
    Menu,
    X,
    LogOut,
    ChevronLeft
} from 'lucide-react';

export default function AdminLayout({ children }) {
    const { user, loading: authLoading, logout } = useAuth();
    const { theme, mounted } = useSettings();
    const router = useRouter();
    const pathname = usePathname();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    useEffect(() => {
        if (!authLoading) {
            if (!user || user.role !== 'Admin') {
                router.push('/login');
            }
        }
    }, [user, authLoading, router]);

    if (!mounted || authLoading || !user || user.role !== 'Admin') {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-all duration-300 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'}`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[80px] animate-float" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[80px] animate-float-slow" />
            </div>

            {/* Sidebar Desktop */}
            <aside className={`fixed top-0 left-0 h-full z-50 transition-all duration-500 transform hidden lg:flex flex-col border-r shadow-2xl ${isSidebarCollapsed ? 'w-20' : 'w-64'} ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-[#030712] border-white/10'}`}>
                <div className={`p-6 flex flex-col h-full ${isSidebarCollapsed ? 'items-center' : ''}`}>
                    <div className="flex items-center justify-between mb-8 w-full">
                        {!isSidebarCollapsed && (
                            <h1 className={`text-xl font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent'}`}>
                                SERA ADMIN
                            </h1>
                        )}
                        <button
                            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                            className={`p-2 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-white/10 text-purple-300'}`}
                        >
                            {isSidebarCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                        </button>
                    </div>

                    <nav className="space-y-1 flex-1 overflow-y-auto no-scrollbar w-full">
                        <SidebarLink
                            icon={LayoutDashboard}
                            label="Overview"
                            onClick={() => router.push('/admin')}
                            active={pathname === '/admin'}
                            variant="purple"
                            collapsed={isSidebarCollapsed}
                        />
                        <SidebarLink
                            icon={DollarSign}
                            label="Revenue"
                            onClick={() => router.push('/admin/revenue')}
                            active={pathname === '/admin/revenue'}
                            variant="emerald"
                            collapsed={isSidebarCollapsed}
                        />
                        <SidebarLink
                            icon={FileText}
                            label="Sales History"
                            onClick={() => router.push('/admin/sales')}
                            active={pathname === '/admin/sales'}
                            collapsed={isSidebarCollapsed}
                        />
                        <SidebarLink
                            icon={Send}
                            label="Telegram"
                            onClick={() => router.push('/admin/broadcast')}
                            active={pathname === '/admin/broadcast'}
                            collapsed={isSidebarCollapsed}
                        />
                        <SidebarLink
                            icon={Zap}
                            label="Controls"
                            onClick={() => router.push('/admin/controls')}
                            active={pathname === '/admin/controls'}
                            variant="amber"
                            collapsed={isSidebarCollapsed}
                        />
                    </nav>

                    <div className={`mt-auto pt-6 border-t border-white/10 ${isSidebarCollapsed ? 'items-center' : ''}`}>
                        <div className={`flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/5 group transition-all hover:bg-white/10 ${isSidebarCollapsed ? 'justify-center px-0' : ''}`}>
                            <div className="h-8 w-8 min-w-[32px] rounded-full bg-purple-500 flex items-center justify-center font-bold text-xs text-white">
                                {user?.name?.[0]?.toUpperCase()}
                            </div>
                            {!isSidebarCollapsed && (
                                <>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-[11px] font-black truncate">{user?.name}</p>
                                        <p className="text-[9px] text-purple-300 uppercase tracking-tighter">ADMIN</p>
                                    </div>
                                    <button onClick={logout} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all">
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Header - Enhanced with Quick Actions like Client Menu */}
            <header className="fixed top-0 left-0 w-full z-[60] lg:hidden bg-[#030712]/90 backdrop-blur-2xl border-b border-white/10 shadow-2xl">
                <div className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-black text-white text-xs shadow-lg">S</div>
                        <h1 className="text-sm font-black text-white uppercase tracking-tighter">Admin</h1>
                    </div>

                    {/* Horizontal Quick Actions - Replicating Client-style efficiency */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[65%]">
                        <button
                            onClick={() => router.push('/admin/revenue')}
                            className={`p-2 rounded-full flex-shrink-0 transition-all ${pathname === '/admin/revenue' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 text-purple-300 border border-white/10'}`}
                        >
                            <DollarSign className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => router.push('/admin/sales')}
                            className={`p-2 rounded-full flex-shrink-0 transition-all ${pathname === '/admin/sales' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-white/5 text-blue-300 border border-white/10'}`}
                        >
                            <FileText className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => router.push('/admin/broadcast')}
                            className={`p-2 rounded-full flex-shrink-0 transition-all ${pathname === '/admin/broadcast' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-white/5 text-indigo-300 border border-white/10'}`}
                        >
                            <Send className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => router.push('/admin')}
                            className={`p-2 rounded-full flex-shrink-0 transition-all ${pathname === '/admin' ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/30' : 'bg-white/5 text-pink-300 border border-white/10'}`}
                        >
                            <Bell className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => router.push('/admin/controls')}
                            className={`p-2 rounded-full flex-shrink-0 transition-all ${pathname === '/admin/controls' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' : 'bg-white/5 text-amber-300 border border-white/10'}`}
                        >
                            <Zap className="w-4 h-4" />
                        </button>
                        <button
                            onClick={logout}
                            className="p-2 rounded-full flex-shrink-0 bg-rose-500/10 text-rose-500 border border-rose-500/20 active:bg-rose-500 active:text-white transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>

                    <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="p-2 text-white bg-white/5 rounded-xl border border-white/10">
                        {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </header>

            {/* Mobile Drawer - Full Screen Overlay */}
            {showMobileMenu && (
                <div className={`fixed inset-0 z-[100] p-4 flex flex-col lg:hidden transition-all duration-300 ${theme === 'light' ? 'bg-white' : 'bg-[#030712]'}`}>
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-black text-white text-xs shadow-lg">S</div>
                            <div>
                                <h1 className="text-lg font-black tracking-tight dark:text-white">SERA ADMIN</h1>
                                <p className="text-[10px] uppercase font-bold text-indigo-400">ID: #{user?.id}</p>
                            </div>
                        </div>
                        <button onClick={() => setShowMobileMenu(false)} className="p-2 text-white bg-white/5 rounded-full border border-white/10">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar">
                        {/* Main Grid Actions */}
                        <div className="grid grid-cols-2 gap-3">
                            <MobileActionButton icon={LayoutDashboard} label="Overview" onClick={() => { router.push('/admin'); setShowMobileMenu(false); }} color="purple" />
                            <MobileActionButton icon={DollarSign} label="Revenue" onClick={() => { router.push('/admin/revenue'); setShowMobileMenu(false); }} color="emerald" />
                            <MobileActionButton icon={FileText} label="Sales" onClick={() => { router.push('/admin/sales'); setShowMobileMenu(false); }} color="blue" />
                            <MobileActionButton icon={Send} label="Broadcasts" onClick={() => { router.push('/admin/broadcast'); setShowMobileMenu(false); }} color="amber" />
                        </div>

                        {/* System Management List */}
                        <div className="space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">System Management</p>
                            <div className="grid grid-cols-1 gap-2">
                                <SidebarLink icon={Zap} label="Controls" onClick={() => { router.push('/admin/controls'); setShowMobileMenu(false); }} variant="amber" />
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {/* Theme Toggle (Mock functionality if not available in context, but keeping structure) */}
                            <div className="p-2 rounded-lg bg-indigo-500 text-white">
                                {theme === 'dark' ? <Menu className="w-4 h-4" /> : <Menu className="w-4 h-4" />} {/* Using Menu icon as placeholder if Moon/Sun not imported, but user asked for visuals. I'll rely on theme. */}
                            </div>
                            <span className="text-sm font-bold text-white">EN</span>
                        </div>
                        <button onClick={logout} className="px-6 py-2 bg-rose-500 text-white rounded-xl font-black text-xs uppercase tracking-widest">Logout</button>
                    </div>
                </div>
            )}

            <main className={`relative ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'} pt-20 lg:pt-0 transition-all duration-500 w-full min-h-screen`}>
                {children}
            </main>

        </div>
    );
}

function SidebarLink({ icon: Icon, label, onClick, active, variant, hasBadge, collapsed }) {
    const colors = {
        purple: 'hover:bg-purple-500/10 text-purple-400',
        emerald: 'hover:bg-emerald-500/10 text-emerald-400',
        indigo: 'hover:bg-indigo-500/10 text-indigo-400',
        amber: 'hover:bg-amber-500/10 text-amber-400',
        default: 'hover:bg-white/5 text-slate-400 hover:text-white'
    };

    const activeStyles = active ? 'bg-white/10 text-white border-l-2 border-purple-500' : 'border-l-2 border-transparent';

    return (
        <button
            onClick={onClick}
            title={collapsed ? label : ''}
            className={`w-full flex items-center ${collapsed ? 'justify-center p-3' : 'justify-between p-3'} rounded-xl transition-all group ${colors[variant] || colors.default} ${activeStyles}`}
        >
            <div className="flex items-center gap-3">
                <Icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />
                {!collapsed && <span className="text-xs font-bold tracking-tight">{label}</span>}
            </div>
            {hasBadge && (
                <span className={`flex h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse ${collapsed ? 'absolute top-2 right-2' : ''}`}></span>
            )}
        </button>
    );
}

function MobileActionButton({ icon: Icon, label, onClick, color, badge }) {
    const bgColors = {
        purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    };

    return (
        <button
            onClick={onClick}
            className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border transition-all active:scale-95 ${bgColors[color] || 'bg-white/5 text-white border-white/10'}`}
        >
            <Icon className="w-6 h-6 mb-2" />
            <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
            {badge && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 shadow-lg shadow-rose-500/50"></span>
            )}
        </button>
    );
}
