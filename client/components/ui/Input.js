'use client';
import { useSettings } from '@/context/SettingsContext';

export default function Input({
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    required = false,
    error = '',
    disabled = false,
    name,
    className = '',
    transparent = false,
    labelClassName = ''
}) {
    const { theme } = useSettings();
    const isLight = theme === 'light';

    return (
        <div className={`mb-4 ${className.includes('w-full') ? 'w-full' : ''}`}>
            {label && (
                <label className={`block text-xs font-black mb-3 uppercase tracking-widest transition-colors duration-300 ${labelClassName || (isLight ? 'text-slate-500' : 'text-indigo-400')
                    }`}>
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                className={`w-full px-5 py-4 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 ${error ? 'border-red-500' : (isLight ? 'border-slate-200 focus:border-indigo-500' : 'border-white/10 focus:border-white/20')
                    } ${disabled
                        ? (isLight ? 'bg-slate-100' : 'bg-white/5') + ' opacity-50 cursor-not-allowed'
                        : (isLight ? 'bg-white text-slate-900' : 'bg-white/5 text-white')
                    } ${className}`}
            />
            {error && <p className="mt-2 text-xs font-bold text-red-500 uppercase tracking-tight">{error}</p>}
        </div>
    );
}
