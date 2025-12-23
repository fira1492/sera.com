'use client';
import { useSettings } from '@/context/SettingsContext';

export default function Card({ title, children, className = '', headerAction }) {
    const { theme } = useSettings();
    const isLight = theme === 'light';

    return (
        <div className={`card-hover animate-fade-in transition-all duration-300 ${isLight
                ? 'bg-white border border-slate-200 text-slate-900 shadow-xl'
                : 'bg-white/5 backdrop-blur-xl border border-white/10 text-white shadow-2xl shadow-black/50'
            } rounded-3xl p-6 ${className}`}>
            {title && (
                <div className={`flex items-center justify-between mb-6 pb-4 border-b ${isLight ? 'border-slate-100' : 'border-white/10'
                    }`}>
                    <h3 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-white'
                        }`}>{title}</h3>
                    {headerAction && <div>{headerAction}</div>}
                </div>
            )}
            <div className="relative z-10">{children}</div>
        </div>
    );
}
