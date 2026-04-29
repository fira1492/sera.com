'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Shield,
    Cpu,
    Zap,
    Globe,
    Lock,
    Layers,
    Database,
    Network,
    ArrowLeft,
    ChevronRight,
    Maximize2,
    Terminal,
    Check
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function ProtocolOverview() {
    const router = useRouter();
    const { theme, mounted, t, language, changeLanguage, toggleTheme } = useSettings();
    const [activeStep, setActiveStep] = useState(0);

    if (!mounted) return null;

    const protocols = [
        {
            title: t('protocol_1_title'),
            desc: t('protocol_1_desc'),
            icon: Cpu,
            color: "cyan",
            details: [t('protocol_1_detail_1'), t('protocol_1_detail_2'), t('protocol_1_detail_3')]
        },
        {
            title: t('protocol_2_title'),
            desc: t('protocol_2_desc'),
            icon: Database,
            color: "blue",
            details: [t('protocol_2_detail_1'), t('protocol_2_detail_2'), t('protocol_2_detail_3')]
        },
        {
            title: t('protocol_3_title'),
            desc: t('protocol_3_desc'),
            icon: Lock,
            color: "purple",
            details: [t('protocol_3_detail_1'), t('protocol_3_detail_2'), t('protocol_3_detail_3')]
        },
        {
            title: t('protocol_4_title'),
            desc: t('protocol_4_desc'),
            icon: Network,
            color: "emerald",
            details: [t('protocol_4_detail_1'), t('protocol_4_detail_2'), t('protocol_4_detail_3')]
        }
    ];

    return (
        <div className={`min-h-screen selection:bg-cyan-500/30 overflow-x-hidden transition-colors duration-700 ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'}`}>

            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className={`absolute inset-0 opacity-[0.03] ${theme === 'light' ? 'bg-[radial-gradient(#000_1px,transparent_1px)]' : 'bg-[radial-gradient(#fff_1px,transparent_1px)]'} [background-size:60px_60px]`} />
                <div className="absolute top-0 right-0 w-[80%] h-[80%] bg-cyan-500/5 blur-[120px] rounded-full animate-float-slow" />
                <div className="absolute bottom-0 left-0 w-[60%] h-[60%] bg-purple-500/5 blur-[120px] rounded-full animate-float" />
            </div>

            <div className="container mx-auto px-6 py-12 relative z-10">
                {/* Header */}
                <div className="flex items-center justify-between mb-20">
                    <button
                        onClick={() => router.push('/')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all hover:scale-105 ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'}`}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{t('protocol_back')}</span>
                    </button>

                    <div className="flex items-center gap-4">
                        {/* Language Selector */}
                        <div className={`flex items-center gap-2 p-1.5 rounded-full border transition-all ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="p-1.5 rounded-full bg-cyan-500/10 text-cyan-500">
                                <Globe className="w-3.5 h-3.5" />
                            </div>
                            <select
                                value={language}
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="bg-transparent text-[10px] font-black focus:outline-none cursor-pointer pr-2 uppercase tracking-widest"
                            >
                                <option value="en" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>EN</option>
                                <option value="am" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>አማ</option>
                                <option value="om" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>ORO</option>
                                <option value="ti" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>ትግር</option>
                            </select>
                        </div>

                        <button
                            onClick={toggleTheme}
                            className={`p-2.5 rounded-full border transition-all hover:scale-110 ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-white/70'}`}
                        >
                            {theme === 'dark' ? <Zap className="w-4 h-4 fill-cyan-500" /> : <Shield className="w-4 h-4" />}
                        </button>

                        <div className="hidden sm:flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('protocol_status')}</span>
                        </div>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto space-y-32">
                    {/* Main Title section */}
                    <div className="text-center space-y-6">
                        <h1 className="text-6xl md:text-8xl font-black tracking-tightest leading-[0.9] uppercase transition-all duration-700">
                            {t('protocol_title_1')} <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">{t('protocol_title_2')}</span>
                        </h1>
                        <p className={`text-xl opacity-60 font-medium max-w-2xl mx-auto ${theme === 'light' ? 'text-slate-600' : 'text-white'}`}>
                            {t('protocol_subtitle')}
                        </p>
                    </div>

                    {/* Interactive 3D Grid */}
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-4">
                            {protocols.map((p, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => setActiveStep(idx)}
                                    className={`group p-6 rounded-3xl border cursor-pointer transition-all duration-500 ${activeStep === idx
                                        ? (theme === 'light' ? 'bg-white border-cyan-500 shadow-2xl scale-105' : 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_50px_rgba(6,182,212,0.1)] scale-105')
                                        : (theme === 'light' ? 'bg-white/50 border-slate-200 grayscale opacity-60 hover:opacity-100' : 'bg-white/5 border-white/10 grayscale opacity-40 hover:opacity-100')}`}
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={`p-4 rounded-2xl ${activeStep === idx ? 'bg-cyan-500 text-white shadow-lg' : (theme === 'light' ? 'bg-slate-100 text-slate-400' : 'bg-white/10 text-white/40')}`}>
                                            <p.icon className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className={`text-xl font-black uppercase tracking-tight ${activeStep === idx && 'text-cyan-500'}`}>{p.title}</h3>
                                            <p className="text-xs opacity-60 font-bold">{p.desc}</p>
                                        </div>
                                        <ChevronRight className={`w-5 h-5 transition-transform ${activeStep === idx ? 'rotate-90 text-cyan-500' : ''}`} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Technical HUD Visual */}
                        <div className="relative aspect-square">
                            <div className={`absolute inset-0 rounded-[3rem] border backdrop-blur-3xl overflow-hidden group shadow-2xl ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                                {/* Glowing Core */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-500/20 blur-[60px] animate-pulse" />

                                {/* HUD Elements */}
                                <div className="p-8 h-full flex flex-col justify-between relative z-10">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-black uppercase tracking-widest opacity-40">{t('protocol_hud_phase')}</div>
                                            <div className="text-2xl font-black uppercase tracking-tight text-cyan-500">{protocols[activeStep].title}</div>
                                        </div>
                                        <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                                            <Maximize2 className="w-4 h-4 text-cyan-500" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3">
                                        {protocols[activeStep].details.map((detail, i) => (
                                            <div key={i} className={`p-4 rounded-2xl border flex items-center justify-between group/detail transition-all ${theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5'}`}>
                                                <span className="text-sm font-black uppercase tracking-widest opacity-80">{detail}</span>
                                                <Check className="w-4 h-4 text-cyan-500 opacity-20 group-hover/detail:opacity-100 transition-opacity" />
                                            </div>
                                        ))}
                                    </div>

                                    <div className="space-y-4">
                                        <div className="h-1 lg:h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full bg-cyan-500 animate-[loading_2s_infinite]" />
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] lg:text-xs font-black uppercase tracking-wider opacity-50">
                                            <span>{t('protocol_hud_processing')}</span>
                                            <span>{t('protocol_hud_signal')}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic background lines */}
                                <div className="absolute inset-0 pointer-events-none opacity-20">
                                    <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
                                    <div className="absolute bottom-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
                                    <div className="absolute left-0 h-full w-px bg-gradient-to-b from-transparent via-cyan-500/50 to-transparent" />
                                    <div className="absolute right-0 h-full w-px bg-gradient-to-b from-transparent via-cyan-500/50 to-transparent" />
                                </div>
                            </div>

                            {/* External Floating Elements */}
                            <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 backdrop-blur-2xl rounded-3xl border border-white/10 animate-float-slow flex items-center justify-center">
                                <Shield className="w-8 h-8 text-cyan-400 opacity-60" />
                            </div>
                            <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-gradient-to-tr from-purple-500/20 to-blue-500/20 backdrop-blur-2xl rounded-2xl border border-white/10 animate-float flex items-center justify-center">
                                <Terminal className="w-6 h-6 text-purple-400 opacity-60" />
                            </div>
                        </div>
                    </div>

                    {/* CTA Section */}
                    <div className="text-center space-y-12 pb-20">
                        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                        <div className="space-y-4">
                            <h2 className="text-3xl font-black uppercase tracking-tightest">{t('protocol_cta_title')}</h2>
                            <p className="text-lg opacity-60 font-medium">{t('protocol_cta_desc')}</p>
                        </div>
                        <button
                            onClick={() => router.push('/register')}
                            className="px-12 py-6 bg-cyan-500 text-slate-900 rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(6,182,212,0.3)] hover:scale-110 active:scale-95 transition-all"
                        >
                            {t('protocol_cta_btn')}
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .tracking-tightest {
          letter-spacing: -0.05em;
        }
      `}</style>

        </div>
    );
}
