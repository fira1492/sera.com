'use client';

import { useState, useEffect } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { Users, Eye, Monitor, Smartphone, Globe, TrendingUp, Clock, Activity, Mail, User as UserIcon } from 'lucide-react';
import api from '@/lib/api';

export default function AnalyticsPage() {
    const { theme } = useSettings();
    const [analytics, setAnalytics] = useState(null);
    const [liveVisitors, setLiveVisitors] = useState([]);
    const [userActivity, setUserActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(7);
    const [activeTab, setActiveTab] = useState('visitors'); // 'visitors' or 'users'
    const [isLoadingLive, setIsLoadingLive] = useState(false);
    const [isLoadingUser, setIsLoadingUser] = useState(false);

    useEffect(() => {
        // Initial load
        loadAnalytics();
        loadLiveVisitors();
        loadUserActivity();

        // Only refresh live data every 30 seconds (reduced from 10)
        const liveInterval = setInterval(() => {
            loadLiveVisitors();
        }, 30000);

        // Refresh user activity every 60 seconds (less frequent)
        const userInterval = setInterval(() => {
            loadUserActivity();
        }, 60000);

        return () => {
            clearInterval(liveInterval);
            clearInterval(userInterval);
        };
    }, [days]);

    const loadAnalytics = async () => {
        try {
            const response = await api.get(`/admin/analytics/stats?days=${days}`);
            if (response.data.success) {
                setAnalytics(response.data.analytics);
            }
        } catch (error) {
            console.error('Failed to load analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadLiveVisitors = async () => {
        // Prevent duplicate calls
        if (isLoadingLive) return;
        
        setIsLoadingLive(true);
        try {
            const response = await api.get('/admin/analytics/live');
            if (response.data.success) {
                setLiveVisitors(response.data.visitors);
            }
        } catch (error) {
            console.error('Failed to load live visitors:', error);
        } finally {
            setIsLoadingLive(false);
        }
    };

    const loadUserActivity = async () => {
        // Prevent duplicate calls
        if (isLoadingUser) return;
        
        setIsLoadingUser(true);
        try {
            const response = await api.get(`/admin/analytics/user-activity?days=${days}&limit=50`);
            if (response.data.success) {
                setUserActivity(response.data.data);
            }
        } catch (error) {
            console.error('Failed to load user activity:', error);
        } finally {
            setIsLoadingUser(false);
        }
    };

    const formatTimeAgo = (timestamp) => {
        const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    if (loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen p-6 ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className={`text-3xl font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            Analytics Dashboard
                        </h1>
                        <p className={`text-sm mt-1 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                            Track visitors and user activity in real-time
                        </p>
                    </div>
                    <select
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value))}
                        className={`px-4 py-2 rounded-xl font-bold text-sm border ${
                            theme === 'light'
                                ? 'bg-white border-slate-200 text-slate-900'
                                : 'bg-slate-800 border-slate-700 text-white'
                        }`}
                    >
                        <option value={1}>Last 24 Hours</option>
                        <option value={7}>Last 7 Days</option>
                        <option value={30}>Last 30 Days</option>
                        <option value={90}>Last 90 Days</option>
                    </select>
                </div>

                {/* Tabs */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('visitors')}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                            activeTab === 'visitors'
                                ? theme === 'light'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-purple-500/20 text-purple-400'
                                : theme === 'light'
                                ? 'bg-white text-slate-600 hover:bg-slate-50'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                        }`}
                    >
                        <Globe className="w-4 h-4 inline mr-2" />
                        Anonymous Visitors
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                            activeTab === 'users'
                                ? theme === 'light'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-blue-500/20 text-blue-400'
                                : theme === 'light'
                                ? 'bg-white text-slate-600 hover:bg-slate-50'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                        }`}
                    >
                        <Mail className="w-4 h-4 inline mr-2" />
                        Registered Users
                    </button>
                </div>
            </div>

            {/* Anonymous Visitors Tab */}
            {activeTab === 'visitors' && (
                <>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <StatCard
                            icon={Users}
                            label="Total Visitors"
                            value={analytics?.totalVisitors || 0}
                            color="purple"
                            theme={theme}
                        />
                        <StatCard
                            icon={Eye}
                            label="Page Views"
                            value={analytics?.totalPageViews || 0}
                            color="blue"
                            theme={theme}
                        />
                        <StatCard
                            icon={Activity}
                            label="Live Now"
                            value={liveVisitors.length}
                            color="green"
                            theme={theme}
                            pulse
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Avg. Pages/Visit"
                            value={analytics?.totalVisitors > 0 
                                ? (analytics.totalPageViews / analytics.totalVisitors).toFixed(1)
                                : 0
                            }
                            color="orange"
                            theme={theme}
                        />
                    </div>

                    {/* Live Visitors */}
                    {liveVisitors.length > 0 && (
                        <div className={`rounded-2xl border p-6 mb-8 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="relative">
                                    <Activity className="w-6 h-6 text-green-500" />
                                    <span className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-ping"></span>
                                </div>
                                <h2 className={`text-xl font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    Live Visitors ({liveVisitors.length})
                                </h2>
                            </div>
                            <div className="space-y-2">
                                {liveVisitors.map((visitor, index) => (
                                    <div
                                        key={index}
                                        className={`p-3 rounded-xl ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                {visitor.device_type === 'Mobile' ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
                                                <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                    {visitor.browser} on {visitor.os}
                                                </span>
                                            </div>
                                            <span className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                                {visitor.current_page}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Device Breakdown */}
                        <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <h3 className={`text-lg font-black mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                Device Types
                            </h3>
                            <div className="space-y-3">
                                {analytics?.deviceBreakdown?.map((device, index) => (
                                    <div key={index}>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                                {device.device_type}
                                            </span>
                                            <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                {device.count}
                                            </span>
                                        </div>
                                        <div className={`h-2 rounded-full ${theme === 'light' ? 'bg-slate-100' : 'bg-black/20'}`}>
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                                                style={{ width: `${(device.count / analytics.totalVisitors) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Browser Breakdown */}
                        <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <h3 className={`text-lg font-black mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                Browsers
                            </h3>
                            <div className="space-y-3">
                                {analytics?.browserBreakdown?.map((browser, index) => (
                                    <div key={index}>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                                {browser.browser}
                                            </span>
                                            <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                {browser.count}
                                            </span>
                                        </div>
                                        <div className={`h-2 rounded-full ${theme === 'light' ? 'bg-slate-100' : 'bg-black/20'}`}>
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
                                                style={{ width: `${(browser.count / analytics.totalVisitors) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Top Pages */}
                    <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <h3 className={`text-lg font-black mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            Top Pages
                        </h3>
                        <div className="space-y-2">
                            {analytics?.topPages?.map((page, index) => (
                                <div
                                    key={index}
                                    className={`p-3 rounded-xl flex items-center justify-between ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}
                                >
                                    <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                        {page.page_url}
                                    </span>
                                    <span className={`text-sm font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                        {page.views} views
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {/* Registered Users Tab */}
            {activeTab === 'users' && userActivity && (
                <>
                    {/* User Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <StatCard
                            icon={UserIcon}
                            label="Active Users"
                            value={userActivity.activityByUser?.length || 0}
                            color="blue"
                            theme={theme}
                        />
                        <StatCard
                            icon={Activity}
                            label="Total Actions"
                            value={userActivity.recentActivity?.length || 0}
                            color="purple"
                            theme={theme}
                        />
                        <StatCard
                            icon={Eye}
                            label="Page Views"
                            value={userActivity.activityByType?.find(a => a.action_type === 'page_view')?.count || 0}
                            color="green"
                            theme={theme}
                        />
                    </div>

                    {/* Recent User Activity */}
                    <div className={`rounded-2xl border p-6 mb-8 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <h2 className={`text-xl font-black mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            Recent User Activity
                        </h2>
                        <div className="space-y-3">
                            {userActivity.recentActivity?.slice(0, 20).map((activity, index) => (
                                <div
                                    key={index}
                                    className={`p-4 rounded-xl ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Mail className="w-4 h-4 text-blue-500" />
                                                <span className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                    {activity.user_email}
                                                </span>
                                                <span className={`text-xs px-2 py-1 rounded-full ${
                                                    activity.user_role === 'Admin'
                                                        ? 'bg-purple-500/20 text-purple-400'
                                                        : 'bg-blue-500/20 text-blue-400'
                                                }`}>
                                                    {activity.user_role}
                                                </span>
                                            </div>
                                            <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                                {activity.page_url}
                                            </p>
                                            <div className="flex items-center gap-4 mt-2 text-xs">
                                                <span className={theme === 'light' ? 'text-slate-500' : 'text-slate-500'}>
                                                    {activity.device_type === 'Mobile' ? <Smartphone className="w-3 h-3 inline mr-1" /> : <Monitor className="w-3 h-3 inline mr-1" />}
                                                    {activity.browser} on {activity.os}
                                                </span>
                                            </div>
                                        </div>
                                        <span className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>
                                            {formatTimeAgo(activity.created_at)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Most Active Users */}
                    <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <h3 className={`text-lg font-black mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            Most Active Users
                        </h3>
                        <div className="space-y-2">
                            {userActivity.activityByUser?.map((user, index) => (
                                <div
                                    key={index}
                                    className={`p-3 rounded-xl flex items-center justify-between ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                            {user.user_name?.[0]?.toUpperCase()}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                {user.user_email}
                                            </p>
                                            <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                                {user.user_role} • Last active {formatTimeAgo(user.last_active)}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-sm font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                        {user.activity_count} actions
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color, theme, pulse }) {
    const colors = {
        purple: theme === 'light' ? 'text-purple-600 bg-purple-50' : 'text-purple-400 bg-purple-500/10',
        blue: theme === 'light' ? 'text-blue-600 bg-blue-50' : 'text-blue-400 bg-blue-500/10',
        green: theme === 'light' ? 'text-green-600 bg-green-50' : 'text-green-400 bg-green-500/10',
        orange: theme === 'light' ? 'text-orange-600 bg-orange-50' : 'text-orange-400 bg-orange-500/10'
    };

    return (
        <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
            <div className="relative">
                <Icon className={`w-8 h-8 mb-4 ${colors[color]}`} />
                {pulse && <span className="absolute top-0 left-0 h-2 w-2 bg-green-500 rounded-full animate-ping"></span>}
            </div>
            <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {value}
            </h3>
            <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                {label}
            </p>
        </div>
    );
}
