'use client';
import { useSettings } from '@/context/SettingsContext';

export default function Button({
    children,
    onClick,
    type = 'button',
    variant = 'primary',
    size = 'md',
    disabled = false,
    fullWidth = false,
    className = ''
}) {
    const { theme } = useSettings();
    const isLight = theme === 'light';

    const baseStyles = 'font-bold rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest flex items-center justify-center';

    const variants = {
        primary: isLight
            ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 focus:ring-indigo-500'
            : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 focus:ring-indigo-400',
        secondary: isLight
            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-300'
            : 'bg-white/10 text-white hover:bg-white/20 border border-white/10 focus:ring-white/20',
        success: 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 shadow-lg shadow-emerald-500/20',
        danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-lg shadow-rose-500/20',
        outline: isLight
            ? 'border-2 border-slate-200 text-slate-700 hover:bg-slate-50 focus:ring-slate-200'
            : 'border-2 border-white/10 text-white hover:bg-white/5 focus:ring-white/10',
    };

    const sizes = {
        sm: 'px-4 py-2 text-xs',
        md: 'px-6 py-3 text-sm',
        lg: 'px-8 py-4 text-base',
    };

    const widthClass = fullWidth ? 'w-full' : '';

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
        >
            {children}
        </button>
    );
}
