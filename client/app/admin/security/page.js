'use client';

import { useState, useEffect } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { Shield, AlertTriangle, CheckCircle, XCircle, RefreshCw, Activity, Lock, Zap, Users, TrendingUp, Clock, AlertCircle, Ban } from 'lucide-react';
import api from '@/lib/api';

export default function SecurityPage() {
    const { theme } = useSettings();
    const [activeTab, setActiveTab] = useState('scanner'); // 'scanner', 'attacks', 'timeline'
    const [scanning, setScanning] = useState(false);
    const [scanResults, setScanResults] = useState(null);
    const [securityScore, setSecurityScore] = useState(null);
    const [liveAttackers, setLiveAttackers] = useState(null);
    const [attackTimeline, setAttackTimeline] = useState(null);
    const [securityEvents, setSecurityEvents] = useState([]);
    const [autoRefresh, setAutoRefresh] = useState(true);

    useEffect(() => {
        loadSecurityScore();
        if (activeTab === 'attacks') {
            loadLiveAttackers();
        } else if (activeTab === 'timeline') {
            loadAttackTimeline();
        }
    }, [activeTab]);

    useEffect(() => {
        if (autoRefresh) {
            const interval = setInterval(() => {
                if (activeTab === 'attacks') {
                    loadLiveAttackers();
                } else if (activeTab === 'timeline') {
                    loadAttackTimeline();
                }
            }, 10000); // Refresh every 10 seconds
            return () => clearInterval(interval);
        }
    }, [autoRefresh, activeTab]);

    const loadSecurityScore = async () => {
        try {
            const response = await api.get('/admin/security/score');
            if (response.data.success) {
                setSecurityScore(response.data);
            }
        } catch (error) {
            console.error('Failed to load security score:', error);
        }
    };

    const runScan = async () => {
        setScanning(true);
        try {
            const response = await api.get('/admin/security/scan');
            if (response.data.success) {
                setScanResults(response.data.results);
                await loadSecurityScore();
            }
        } catch (error) {
            console.error('Security scan failed:', error);
        } finally {
            setScanning(false);
        }
    };

    const loadLiveAttackers = async () => {
        try {
            const response = await api.get('/admin/security/live-attackers');
            if (response.data.success) {
                setLiveAttackers(response.data.data);
            }
        } catch (error) {
            console.error('Failed to load live attackers:', error);
        }
    };

    const loadAttackTimeline = async () => {
        try {
            const response = await api.get('/admin/security/attack-timeline?hours=24');
            if (response.data.success) {
                setAttackTimeline(response.data.timeline);
            }
        } catch (error) {
            console.error('Failed to load attack timeline:', error);
        }
    };

    const getSeverityColor = (severity) => {
        const colors = {
            critical: theme === 'light' ? 'text-red-600 bg-red-50 border-red-200' : 'text-red-400 bg-red-500/10 border-red-500/30',
            high: theme === 'light' ? 'text-orange-600 bg-orange-50 border-orange-200' : 'text-orange-400 bg-orange-500/10 border-orange-500/30',
            medium: theme === 'light' ? 'text-yellow-600 bg-yellow-50 border-yellow-200' : 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
            low: theme === 'light' ? 'text-blue-600 bg-blue-50 border-blue-200' : 'text-blue-400 bg-blue-500/10 border-blue-500/30'
        };
        return colors[severity] || colors.low;
    };

    const getRiskColor = (level) => {
        const colors = {
            CRITICAL: theme === 'light' ? 'text-red-600 bg-red-50' : 'text-red-400 bg-red-500/10',
            HIGH: theme === 'light' ? 'text-orange-600 bg-orange-50' : 'text-orange-400 bg-orange-500/10',
            MEDIUM: theme === 'light' ? 'text-yellow-600 bg-yellow-50' : 'text-yellow-400 bg-yellow-500/10',
            LOW: theme === 'light' ? 'text-blue-600 bg-blue-50' : 'text-blue-400 bg-blue-500/10'
        };
        return colors[level] || colors.LOW;
    };

    const getScoreColor = (score) => {
        if (score >= 90) return theme === 'light' ? 'text-green-600' : 'text-green-400';
        if (score >= 80) return theme === 'light' ? 'text-blue-600' : 'text-blue-400';
        if (score >= 70) return theme === 'light' ? 'text-yellow-600' : 'text-yellow-400';
        if (score >= 60) return theme === 'light' ? 'text-orange-600' : 'text-orange-400';
        return theme === 'light' ? 'text-red-600' : 'text-red-400';
    };

    const formatTimeAgo = (timestamp) => {
        const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    return (
        <div className={`min-h-screen p-6 ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className={`text-3xl font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            Security Center
                        </h1>
                        <p className={`text-sm mt-1 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                            Real-time attack detection and security monitoring
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setAutoRefresh(!autoRefresh)}
                            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
                                autoRefresh
                                    ? 'bg-green-500 text-white'
                                    : theme === 'light'
                                    ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                    : 'bg-white/10 text-white hover:bg-white/20'
                            }`}
                        >
                            <Activity className={`w-4 h-4 ${autoRefresh ? 'animate-pulse' : ''}`} />
                            {autoRefresh ? 'Live' : 'Paused'}
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('scanner')}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                            activeTab === 'scanner'
                                ? theme === 'light'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-purple-500/20 text-purple-400'
                                : theme === 'light'
                                ? 'bg-white text-slate-600 hover:bg-slate-50'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                        }`}
                    >
                        <Shield className="w-4 h-4 inline mr-2" />
                        Vulnerability Scanner
                    </button>
                    <button
                        onClick={() => setActiveTab('attacks')}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                            activeTab === 'attacks'
                                ? theme === 'light'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-red-500/20 text-red-400'
                                : theme === 'light'
                                ? 'bg-white text-slate-600 hover:bg-slate-50'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                        }`}
                    >
                        <Ban className="w-4 h-4 inline mr-2" />
                        Live Attackers
                    </button>
                    <button
                        onClick={() => setActiveTab('timeline')}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                            activeTab === 'timeline'
                                ? theme === 'light'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-blue-500/20 text-blue-400'
                                : theme === 'light'
                                ? 'bg-white text-slate-600 hover:bg-slate-50'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                        }`}
                    >
                        <TrendingUp className="w-4 h-4 inline mr-2" />
                        Attack Timeline
                    </button>
                </div>
            </div>

            {/* Security Score Dashboard */}
            {securityScore && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <div className="flex items-center justify-between mb-4">
                            <Shield className={`w-8 h-8 ${getScoreColor(securityScore.score)}`} />
                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                securityScore.grade === 'A' ? 'bg-green-500/20 text-green-400' :
                                securityScore.grade === 'B' ? 'bg-blue-500/20 text-blue-400' :
                                securityScore.grade === 'C' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-red-500/20 text-red-400'
                            }`}>
                                Grade {securityScore.grade}
                            </span>
                        </div>
                        <h3 className={`text-4xl font-black mb-1 ${getScoreColor(securityScore.score)}`}>
                            {securityScore.score}
                        </h3>
                        <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                            Security Score
                        </p>
                    </div>

                    <StatCard
                        icon={Ban}
                        label="Blocked IPs"
                        value={liveAttackers?.totalBlocked || 0}
                        color="red"
                        theme={theme}
                    />
                    <StatCard
                        icon={AlertTriangle}
                        label="High Risk IPs"
                        value={liveAttackers?.highRisk || 0}
                        color="orange"
                        theme={theme}
                    />
                    <StatCard
                        icon={Activity}
                        label="Total Issues"
                        value={scanResults?.totalIssues || securityScore.totalIssues}
                        color="blue"
                        theme={theme}
                    />
                </div>
            )}

            {/* Scanner Tab */}
            {activeTab === 'scanner' && (
                <ScannerTab
                    theme={theme}
                    scanning={scanning}
                    scanResults={scanResults}
                    runScan={runScan}
                    getSeverityColor={getSeverityColor}
                />
            )}

            {/* Live Attackers Tab */}
            {activeTab === 'attacks' && (
                <LiveAttackersTab
                    theme={theme}
                    liveAttackers={liveAttackers}
                    getRiskColor={getRiskColor}
                    formatTimeAgo={formatTimeAgo}
                />
            )}

            {/* Attack Timeline Tab */}
            {activeTab === 'timeline' && (
                <AttackTimelineTab
                    theme={theme}
                    attackTimeline={attackTimeline}
                />
            )}
        </div>
    );
}

// Scanner Tab Component
function ScannerTab({ theme, scanning, scanResults, runScan, getSeverityColor }) {
    if (!scanResults && !scanning) {
        return (
            <div className={`rounded-2xl border p-12 text-center ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <Shield className={`w-20 h-20 mx-auto mb-4 ${theme === 'light' ? 'text-slate-400' : 'text-slate-600'}`} />
                <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Ready to Scan
                </h3>
                <p className={`text-sm mb-6 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                    Click "Run Scan" to detect security vulnerabilities
                </p>
                <button
                    onClick={runScan}
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                    Start Security Scan
                </button>
            </div>
        );
    }

    if (scanning) {
        return (
            <div className={`rounded-2xl border p-12 text-center ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <RefreshCw className={`w-20 h-20 mx-auto mb-4 animate-spin ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`} />
                <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Scanning...
                </h3>
                <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                    Analyzing security vulnerabilities
                </p>
            </div>
        );
    }

    return (
        <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
            <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-black ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Vulnerability Report
                </h2>
                <div className="flex items-center gap-3">
                    <span className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                        {new Date(scanResults.timestamp).toLocaleString()}
                    </span>
                    <button
                        onClick={runScan}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold text-xs hover:from-purple-600 hover:to-pink-600 transition-all"
                    >
                        <RefreshCw className="w-3 h-3 inline mr-1" />
                        Rescan
                    </button>
                </div>
            </div>

            {scanResults.totalIssues === 0 ? (
                <div className="text-center py-12">
                    <CheckCircle className={`w-16 h-16 mx-auto mb-4 ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`} />
                    <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        All Clear!
                    </h3>
                    <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                        No security vulnerabilities detected
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {scanResults.issues.map((issue, index) => (
                        <div
                            key={index}
                            className={`p-4 rounded-xl border ${getSeverityColor(issue.severity)} transition-all hover:scale-[1.01]`}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${getSeverityColor(issue.severity)}`}>
                                        {issue.severity}
                                    </span>
                                    <h3 className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                        {issue.type}
                                    </h3>
                                </div>
                                <Lock className="w-5 h-5 opacity-50" />
                            </div>
                            <p className={`text-sm mb-3 ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                {issue.description}
                            </p>
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}>
                                <p className={`text-xs font-bold mb-1 ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                    💡 Recommendation:
                                </p>
                                <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                    {issue.recommendation}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Live Attackers Tab Component
function LiveAttackersTab({ theme, liveAttackers, getRiskColor, formatTimeAgo }) {
    if (!liveAttackers) {
        return (
            <div className={`rounded-2xl border p-12 text-center ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <Activity className={`w-20 h-20 mx-auto mb-4 animate-pulse ${theme === 'light' ? 'text-slate-400' : 'text-slate-600'}`} />
                <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                    Loading live attackers...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <Ban className="w-8 h-8 mb-4 text-red-500" />
                    <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        {liveAttackers.totalBlocked}
                    </h3>
                    <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                        Blocked IPs
                    </p>
                </div>
                <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <AlertTriangle className="w-8 h-8 mb-4 text-orange-500" />
                    <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        {liveAttackers.highRisk}
                    </h3>
                    <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                        High Risk
                    </p>
                </div>
                <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                    <AlertCircle className="w-8 h-8 mb-4 text-yellow-500" />
                    <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        {liveAttackers.mediumRisk}
                    </h3>
                    <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                        Medium Risk
                    </p>
                </div>
            </div>

            {/* Blocked IPs List */}
            <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <h2 className={`text-xl font-black mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    Blocked IP Addresses
                </h2>

                {liveAttackers.blockedIPs.length === 0 ? (
                    <div className="text-center py-12">
                        <CheckCircle className={`w-16 h-16 mx-auto mb-4 ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`} />
                        <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            No Active Threats
                        </h3>
                        <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                            No IPs are currently blocked
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {liveAttackers.blockedIPs.map((attacker, index) => (
                            <div
                                key={index}
                                className={`p-4 rounded-xl border ${getRiskColor(attacker.level)} transition-all`}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <Ban className="w-5 h-5" />
                                        <div>
                                            <h3 className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                                {attacker.ip}
                                            </h3>
                                            <p className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                                Last activity: {formatTimeAgo(attacker.lastUpdate)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${getRiskColor(attacker.level)}`}>
                                            {attacker.level}
                                        </span>
                                        <p className={`text-xs mt-1 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                            Score: {attacker.score}
                                        </p>
                                    </div>
                                </div>

                                <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}>
                                    <p className={`text-xs font-bold mb-2 ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                                        Attack Reasons:
                                    </p>
                                    <div className="space-y-1">
                                        {attacker.reasons.slice(-3).map((reason, idx) => (
                                            <div key={idx} className={`text-xs ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                                • {reason.reason} (+{reason.points} points)
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// Attack Timeline Tab Component
function AttackTimelineTab({ theme, attackTimeline }) {
    if (!attackTimeline) {
        return (
            <div className={`rounded-2xl border p-12 text-center ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <TrendingUp className={`w-20 h-20 mx-auto mb-4 animate-pulse ${theme === 'light' ? 'text-slate-400' : 'text-slate-600'}`} />
                <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                    Loading attack timeline...
                </p>
            </div>
        );
    }

    const maxTotal = Math.max(...attackTimeline.map(t => t.total), 1);

    return (
        <div className={`rounded-2xl border p-6 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
            <h2 className={`text-xl font-black mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                Attack Timeline (Last 24 Hours)
            </h2>

            {attackTimeline.length === 0 ? (
                <div className="text-center py-12">
                    <CheckCircle className={`w-16 h-16 mx-auto mb-4 ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`} />
                    <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        No Attacks Detected
                    </h3>
                    <p className={`text-sm ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                        No security events in the last 24 hours
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {attackTimeline.map((entry, index) => (
                        <div key={index} className={`p-4 rounded-xl ${theme === 'light' ? 'bg-slate-50' : 'bg-black/20'}`}>
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-blue-500" />
                                    <span className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                        {new Date(entry.hour).toLocaleString('en-US', { 
                                            month: 'short', 
                                            day: 'numeric', 
                                            hour: '2-digit' 
                                        })}
                                    </span>
                                </div>
                                <span className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                    {entry.total} events
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div className={`h-2 rounded-full mb-3 ${theme === 'light' ? 'bg-slate-200' : 'bg-slate-700'}`}>
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-500"
                                    style={{ width: `${(entry.total / maxTotal) * 100}%` }}
                                ></div>
                            </div>

                            {/* Attack breakdown */}
                            <div className="grid grid-cols-4 gap-2 text-xs">
                                <div className={`p-2 rounded ${theme === 'light' ? 'bg-white' : 'bg-black/20'}`}>
                                    <p className={`font-bold ${theme === 'light' ? 'text-red-600' : 'text-red-400'}`}>
                                        {entry.bruteForce}
                                    </p>
                                    <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                                        Brute Force
                                    </p>
                                </div>
                                <div className={`p-2 rounded ${theme === 'light' ? 'bg-white' : 'bg-black/20'}`}>
                                    <p className={`font-bold ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`}>
                                        {entry.maliciousInput}
                                    </p>
                                    <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                                        SQL/XSS
                                    </p>
                                </div>
                                <div className={`p-2 rounded ${theme === 'light' ? 'bg-white' : 'bg-black/20'}`}>
                                    <p className={`font-bold ${theme === 'light' ? 'text-yellow-600' : 'text-yellow-400'}`}>
                                        {entry.requestFlood}
                                    </p>
                                    <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                                        Flooding
                                    </p>
                                </div>
                                <div className={`p-2 rounded ${theme === 'light' ? 'bg-white' : 'bg-black/20'}`}>
                                    <p className={`font-bold ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                                        {entry.other}
                                    </p>
                                    <p className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>
                                        Other
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Stat Card Component
function StatCard({ icon: Icon, label, value, color, theme }) {
    const colors = {
        red: theme === 'light' ? 'text-red-600 bg-red-50' : 'text-red-400 bg-red-500/10',
        orange: theme === 'light' ? 'text-orange-600 bg-orange-50' : 'text-orange-400 bg-orange-500/10',
        blue: theme === 'light' ? 'text-blue-600 bg-blue-50' : 'text-blue-400 bg-blue-500/10',
        green: theme === 'light' ? 'text-green-600 bg-green-50' : 'text-green-400 bg-green-500/10'
    };

    return (
        <div className={`p-6 rounded-2xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
            <Icon className={`w-8 h-8 mb-4 ${colors[color]}`} />
            <h3 className={`text-3xl font-black mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {value}
            </h3>
            <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                {label}
            </p>
        </div>
    );
}
