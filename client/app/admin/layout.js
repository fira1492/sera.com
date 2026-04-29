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
    ChevronLeft,
    Moon,
    Sun,
    Users as UsersIcon,
    Shield,
    BarChart3
} from 'lucide-react';

export default function AdminLayout({ children }) {
    const { user, loading: authLoading, logout } = useAuth();
    const { theme, mounted, toggleTheme } = useSettings();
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
                            icon={UsersIcon}
                            label="Users"
                            onClick={() => router.push('/admin/users')}
                            active={pathname === '/admin/users'}
                            variant="blue"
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
                        <SidebarLink
                            icon={Shield}
                            label="Security"
                            onClick={() => router.push('/admin/security')}
                            active={pathname === '/admin/security'}
                            variant="red"
                            collapsed={isSidebarCollapsed}
                        />
                        <SidebarLink
                            icon={BarChart3}
                            label="Analytics"
                            onClick={() => router.push('/admin/analytics')}
                            active={pathname === '/admin/analytics'}
                            variant="blue"
                            collapsed={isSidebarCollapsed}
                        />
                    </nav>

                    <div className={`mt-auto pt-6 border-t ${theme === 'light' ? 'border-slate-200' : 'border-white/10'} ${isSidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
                        <div className={`flex flex-col gap-3 w-full`}>
                            {/* Theme Toggle Button */}
                            <button
                                onClick={toggleTheme}
                                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${theme === 'light' ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/5 text-purple-300'} ${isSidebarCollapsed ? 'justify-center w-full' : ''}`}
                                title={theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
                            >
                                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                                {!isSidebarCollapsed && <span className="text-xs font-bold">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
                            </button>

                            <div className={`flex items-center gap-3 p-2 rounded-xl ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5'} border group transition-all hover:bg-white/10 ${isSidebarCollapsed ? 'w-12 h-12 justify-center p-0' : 'w-full'}`}>
                                {isSidebarCollapsed ? (
                                    <button onClick={logout} className="p-3 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all" title="Logout">
                                        <LogOut className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <>
                                        <div className="h-8 w-8 min-w-[32px] rounded-full bg-purple-500 flex items-center justify-center font-bold text-xs text-white">
                                            {user?.name?.[0]?.toUpperCase()}
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <p className={`text-[11px] font-black truncate ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{user?.name}</p>
                                            <p className="text-[9px] text-purple-400 uppercase tracking-tighter font-bold">ADMIN</p>
                                        </div>
                                        <button onClick={logout} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all" title="Logout">
                                            <LogOut className="w-4 h-4" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Header - Enhanced with Quick Actions like Client Menu */}
            <header className={`fixed top-0 left-0 w-full z-[60] lg:hidden backdrop-blur-2xl border-b transition-colors duration-300 ${theme === 'light' ? 'bg-white/90 border-slate-200' : 'bg-[#030712]/90 border-white/10'} shadow-2xl`}>
                <div className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-black text-white text-xs shadow-lg">S</div>
                        <h1 className={`text-sm font-black uppercase tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Admin</h1>
                    </div>

                    <button onClick={() => setShowMobileMenu(!showMobileMenu)} className={`p-2 rounded-xl border transition-all ${theme === 'light' ? 'text-slate-900 border-slate-200 bg-slate-50' : 'text-white border-white/10 bg-white/5'}`}>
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
                            <MobileActionButton icon={UsersIcon} label="Users" onClick={() => { router.push('/admin/users'); setShowMobileMenu(false); }} color="blue" />
                            <MobileActionButton icon={DollarSign} label="Revenue" onClick={() => { router.push('/admin/revenue'); setShowMobileMenu(false); }} color="emerald" />
                            <MobileActionButton icon={FileText} label="Sales" onClick={() => { router.push('/admin/sales'); setShowMobileMenu(false); }} color="indigo" />
                        </div>

                        {/* System Management List */}
                        <div className="space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">System Management</p>
                            <div className="grid grid-cols-1 gap-2">
                                <SidebarLink icon={Send} label="Telegram" onClick={() => { router.push('/admin/broadcast'); setShowMobileMenu(false); }} variant="default" />
                                <SidebarLink icon={Zap} label="Controls" onClick={() => { router.push('/admin/controls'); setShowMobileMenu(false); }} variant="amber" />
                                <SidebarLink icon={Shield} label="Security" onClick={() => { router.push('/admin/security'); setShowMobileMenu(false); }} variant="red" />
                                <SidebarLink icon={BarChart3} label="Analytics" onClick={() => { router.push('/admin/analytics'); setShowMobileMenu(false); }} variant="blue" />
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {/* Theme Toggle */}
                            <button
                                onClick={toggleTheme}
                                className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'bg-slate-200 text-slate-600' : 'bg-indigo-500 text-white'}`}
                            >
                                {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                            </button>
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

function SidebarLink({ icon: Icon, label, onClick, active, variant = 'default', hasBadge, collapsed }) {
    const { theme } = useSettings();
    const isLight = theme === 'light';

    const colors = {
        purple: isLight
            ? active ? 'bg-purple-100 text-purple-700' : 'text-slate-600 hover:bg-purple-50 hover:text-purple-600'
            : active ? 'bg-purple-500/20 text-purple-400' : 'text-white/60 hover:bg-white/5 hover:text-white',
        emerald: isLight
            ? active ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-600'
            : active ? 'bg-emerald-500/20 text-emerald-400' : 'text-white/60 hover:bg-white/5 hover:text-white',
        amber: isLight
            ? active ? 'bg-amber-100 text-amber-700' : 'text-slate-600 hover:bg-amber-50 hover:text-amber-600'
            : active ? 'bg-amber-500/20 text-amber-400' : 'text-white/60 hover:bg-white/5 hover:text-white',
        blue: isLight
            ? active ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600'
            : active ? 'bg-blue-500/20 text-blue-400' : 'text-white/60 hover:bg-white/5 hover:text-white',
        red: isLight
            ? active ? 'bg-red-100 text-red-700' : 'text-slate-600 hover:bg-red-50 hover:text-red-600'
            : active ? 'bg-red-500/20 text-red-400' : 'text-white/60 hover:bg-white/5 hover:text-white',
        default: isLight
            ? active ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
            : active ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/60 hover:bg-white/5 hover:text-white'
    };

    const activeBaseStyles = active
        ? `shadow-sm ${collapsed ? '' : 'border-l-4'}`
        : 'border-l-4 border-transparent';

    const activeBorderColors = {
        purple: 'border-purple-500',
        emerald: 'border-emerald-500',
        amber: 'border-amber-500',
        blue: 'border-blue-500',
        red: 'border-red-500',
        default: 'border-indigo-500'
    };

    return (
        <button
            onClick={onClick}
            title={collapsed ? label : ''}
            className={`w-full flex items-center relative transition-all duration-300 group ${collapsed ? 'justify-center p-3' : 'justify-between p-3'} rounded-xl ${colors[variant] || colors.default} ${activeBaseStyles} ${active ? activeBorderColors[variant] || activeBorderColors.default : ''}`}
        >
            <div className="flex items-center gap-3">
                <Icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4'} transition-transform group-hover:scale-110`} />
                {!collapsed && <span className="text-xs font-bold tracking-tight">{label}</span>}
            </div>
            {hasBadge && (
                <span className={`flex h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse ${collapsed ? 'absolute top-2 right-2' : ''}`}></span>
            )}
        </button>
    );
}

function MobileActionButton({ icon: Icon, label, onClick, color, badge }) {
    const { theme } = useSettings();
    const isLight = theme === 'light';

    const bgColors = {
        purple: isLight ? 'bg-purple-50 text-purple-600 border-purple-100 hover:bg-purple-100' : 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        emerald: isLight ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        blue: isLight ? 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100' : 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        amber: isLight ? 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    };

    return (
        <button
            onClick={onClick}
            className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border transition-all active:scale-95 ${bgColors[color] || (isLight ? 'bg-white text-slate-900 border-slate-200' : 'bg-white/5 text-white border-white/10')}`}
        >
            <Icon className="w-6 h-6 mb-2" />
            <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
            {badge && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 shadow-lg shadow-rose-500/50"></span>
            )}
        </button>
    );
}
