'use client';
import { useSettings } from '@/context/SettingsContext';

export default function StatCard({ title, label, value, icon: Icon, trend, color = 'primary' }) {
    const displayTitle = title || label;
    const { theme } = useSettings();
    const isLight = theme === 'light';

    const colors = {
        primary: isLight ? 'bg-indigo-50 text-indigo-600' : 'bg-indigo-500/20 text-indigo-400',
        success: isLight ? 'bg-emerald-50 text-emerald-600' : 'bg-emerald-500/20 text-emerald-400',
        warning: isLight ? 'bg-yellow-50 text-yellow-600' : 'bg-yellow-500/20 text-yellow-400',
        danger: isLight ? 'bg-rose-50 text-rose-600' : 'bg-rose-500/20 text-rose-400',
        purple: isLight ? 'bg-purple-50 text-purple-600' : 'bg-purple-500/20 text-purple-400',
    };

    return (
        <div className={`card-hover animate-fade-in transition-all duration-300 ${isLight
            ? 'bg-white border border-slate-200 shadow-lg'
            : 'bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl  shadow-black/50'
            } rounded-3xl p-6`}>
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className={`text-sm font-medium uppercase tracking-wider mb-2 ${isLight ? 'text-slate-500' : 'text-indigo-200/70'
                        }`}>{displayTitle}</p>
                    <div className="flex items-baseline gap-2">
                        <p className={`text-4xl font-black ${isLight ? 'text-slate-900' : 'text-white'
                            }`}>{value}</p>
                    </div>
                    {trend && (
                        <p className={`text-sm mt-3 font-bold flex items-center gap-1 ${trend.positive ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {trend.positive ? '↑' : '↓'} {trend.value}
                        </p>
                    )}
                </div>
                <div className={`p-4 rounded-2xl ${colors[color]} shadow-inner`}>
                    <Icon className="w-7 h-7" />
                </div>
            </div>
        </div>
    );
}
