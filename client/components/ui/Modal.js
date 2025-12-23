'use client';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useSettings } from '@/context/SettingsContext';

export default function Modal({ isOpen, onClose, title, children, size = 'md', className = '' }) {
    const { theme } = useSettings();
    const isLight = theme === 'light';

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const sizes = {
        sm: 'max-w-md',
        md: 'max-w-2xl',
        lg: 'max-w-4xl',
        xl: 'max-w-6xl',
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
                onClick={onClose}
            ></div>

            <div className={`relative w-full ${sizes[size]} animate-scale-in max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl transition-colors duration-300 ${className || (isLight ? 'bg-white text-slate-900 border border-slate-200' : 'bg-[#0b0f1a] text-white border border-white/10')
                }`}>
                <div className={`flex items-center justify-between p-6 border-b transition-colors duration-300 ${isLight ? 'border-slate-100' : 'border-white/10'
                    }`}>
                    <h2 className="text-xl font-bold tracking-tight">{title}</h2>
                    <button
                        onClick={onClose}
                        className={`p-2 transition-all rounded-xl ${isLight ? 'hover:bg-slate-100 text-slate-900' : 'hover:bg-white/10 text-white'}`}
                    >
                        <X className="w-5 h-5 opacity-50 hover:opacity-100" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)] custom-scrollbar">
                    {children}
                </div>
            </div>
        </div>
    );
}
