'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingCart,
  Package,
  TrendingUp,
  BarChart3,
  Zap,
  Shield,
  Users,
  ArrowRight,
  Check,
  Sparkles,
  Star,
  Sun,
  Moon,
  Languages,
  Cpu,
  Globe,
  Lock,
  LogOut,
  Store,
  Coffee,
  Palmtree,
  Bed,
  Building2,
  ChevronRight,
  Search
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function LandingPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t, theme, mounted, toggleTheme, language, changeLanguage } = useSettings();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (user) {
      if (user.role === 'Admin') router.push('/admin');
      else if (user.role === 'Agent') router.push('/agent');
      else router.push('/dashboard');
    }

    const handleMouse = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    const handleScroll = () => setScrollY(window.scrollY);

    window.addEventListener('mousemove', handleMouse);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('mousemove', handleMouse);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [user, router]);

  if (!mounted) return null;

  return (
    <div className={`min-h-screen transition-all duration-700 selection:bg-cyan-500/30 overflow-x-hidden ${theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-white'}`}>

      {/* 2070 Cyber-Grid Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className={`absolute inset-0 opacity-[0.03] ${theme === 'light' ? 'bg-[radial-gradient(#06b6d4_1px,transparent_1px)]' : 'bg-[radial-gradient(#fff_1px,transparent_1px)]'} [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]`} />

        {/* Dynamic Mesh Gradients */}
        {theme === 'light' ? (
          <>
            <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-cyan-200/40 blur-[100px] animate-pulse" />
            <div className="absolute bottom-[10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-purple-200/40 blur-[100px] animate-pulse" />
            <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] rounded-full bg-blue-200/30 blur-[100px] animate-float-slow" />
          </>
        ) : (
          <>
            <div
              className="absolute w-[800px] h-[800px] rounded-full blur-[120px] mix-blend-screen opacity-20 animate-pulse transition-all duration-1000"
              style={{
                background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)',
                left: `${mousePos.x - 400}px`,
                top: `${mousePos.y - 400}px`,
              }}
            />
            <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-600/10 blur-[120px] animate-float-slow" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[120px] animate-float" />
          </>
        )}
      </div>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] backdrop-blur-2xl border-b transition-all duration-500 ${theme === 'light' ? 'bg-white/70 border-slate-200' : 'bg-[#030712]/70 border-white/10'}`}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="relative w-8 h-8 sm:w-10 sm:h-10 overflow-hidden rounded-xl border border-white/20 shadow-2xl hover:scale-110 transition-transform duration-500">
                <img src="/logo.jpg" alt="Sera" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className={`text-sm sm:text-xl font-black tracking-tighter uppercase ${theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent'}`}>
                  {t('app_name')}
                </span>
                <span className="hidden sm:block text-[10px] font-black tracking-[0.3em] opacity-40 uppercase">RetailOS v2.0</span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-6">
              {/* Search Products Link */}
              <Link
                href="/search"
                className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-full border transition-all hover:scale-105 ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-cyan-50 hover:border-cyan-300' : 'bg-white/5 border-white/10 text-white/70 hover:bg-cyan-500/10 hover:border-cyan-500/30'}`}
              >
                <Search className="w-3.5 h-3.5" />
                <span className="text-[10px] font-black uppercase tracking-widest">Search</span>
              </Link>

              {/* Language Selector - 2070 Style */}
              <div className={`flex items-center gap-1 p-1 rounded-full border transition-all ${theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <div className="p-1.5 rounded-full bg-cyan-500/10 text-cyan-500">
                  <Globe className="w-3.5 h-3.5" />
                </div>
                <select
                  value={language}
                  onChange={(e) => changeLanguage(e.target.value)}
                  className="bg-transparent text-[10px] font-black focus:outline-none cursor-pointer pr-1 uppercase tracking-widest"
                >
                  <option value="en" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>EN</option>
                  <option value="am" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>አማ</option>
                  <option value="om" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>ORO</option>
                  <option value="ti" className={theme === 'light' ? 'text-slate-900 bg-white' : 'text-white bg-slate-900'}>ትግር</option>
                </select>
              </div>

              <button
                onClick={toggleTheme}
                className={`p-2 rounded-full border transition-all hover:scale-110 ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-white/70'}`}
              >
                {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>

              <div className="flex items-center gap-1 sm:gap-3">
                {/* Mobile Search Button */}
                <Link
                  href="/search"
                  className={`sm:hidden p-2 rounded-full border transition-all hover:scale-110 ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-white/70'}`}
                  title="Search Products"
                >
                  <Search className="w-3.5 h-3.5" />
                </Link>

                {user ? (
                  <>
                    <button
                      onClick={() => router.push(user.role === 'Admin' ? '/admin' : '/dashboard')}
                      className={`px-4 sm:px-6 py-2 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all duration-300 ${theme === 'light'
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                        : 'bg-indigo-500 text-white hover:bg-indigo-400'
                        } shadow-lg active:scale-95`}
                    >
                      {t('dashboard')}
                    </button>
                    <button
                      onClick={logout}
                      title="Logout"
                      className={`p-2 rounded-full border transition-all hover:scale-110 ${theme === 'light' ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => router.push('/login')}
                    className={`px-4 sm:px-6 py-2 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all duration-300 ${theme === 'light'
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-white text-slate-900 hover:bg-cyan-400'
                      } shadow-lg active:scale-95`}
                  >
                    {t('sign_in')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 container mx-auto px-6 overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          <div className="relative z-10 space-y-8">


            <h1 className="text-6xl md:text-8xl font-black tracking-tightest leading-[0.9] uppercase transition-all duration-700">
              <span className={`block opacity-80 ${theme === 'light' ? 'text-slate-400' : 'text-white/40'}`}>{t('hero_title_1')}</span>
              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                {t('hero_title_2')}
              </span>
            </h1>

            <p className={`text-lg md:text-xl leading-relaxed max-w-xl font-medium transition-all duration-700 ${theme === 'light' ? 'text-slate-500' : 'text-white/60'}`}>
              {t('hero_subtitle')}
            </p>

            <div className="flex flex-wrap gap-5 pt-4">
              <button
                onClick={() => router.push('/register')}
                className="group px-8 py-5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:shadow-[0_20px_40px_-10px_rgba(6,182,212,0.4)] hover:scale-105 transition-all duration-300 flex items-center gap-3"
              >
                {t('get_started')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => {
                  const statsSection = document.getElementById('protocol-stats');
                  statsSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group px-8 py-5 bg-white/5 backdrop-blur-md text-white border-2 border-white/20 rounded-2xl font-black uppercase tracking-widest hover:bg-white/10 hover:border-cyan-500/50 hover:shadow-[0_20px_40px_-10px_rgba(255,255,255,0.1)] transition-all duration-300 flex items-center gap-3"
              >
                {t('learn_more')}
                <BarChart3 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 3D Holographic Image Container */}
          <div className="relative perspective-2000 hidden lg:block">
            <div
              className="relative w-full aspect-square rounded-[3rem] overflow-hidden border border-white/20 shadow-[-50px_50px_100px_-20px_rgba(6,182,212,0.4)] transition-all duration-1000 rotate-[-10deg] skew-x-6 hover:rotate-0 hover:skew-x-0 group"
              style={{
                transform: `perspective(2000px) rotateY(${(mousePos.x - window.innerWidth / 2) / 50}deg) rotateX(${(window.innerHeight / 2 - mousePos.y) / 50}deg)`
              }}
            >
              <img src="/hero-2070.png" alt="Sera 2070" className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-1000" />

              {/* Overlay HUD Elements */}
              <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/40 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-10 left-10 p-4 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl animate-bounce-slow">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
                  <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">System Scan Active</span>
                </div>
              </div>

              {/* Added Small HUD image element in empty space */}
              <div className="absolute top-[30%] right-[-10%] p-3 backdrop-blur-2xl bg-white/5 border border-white/10 rounded-xl rotate-12 group-hover:rotate-0 transition-all duration-700">
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-cyan-400 animate-pulse" />
                </div>
              </div>

              <div className="absolute bottom-20 right-10 p-6 backdrop-blur-xl bg-cyan-500/10 border border-cyan-500/30 rounded-[2rem] space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-cyan-400">98%</span>
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                </div>
                <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Inventory Efficiency</p>
              </div>

              {/* Added Bottom Left HUD Image element */}
              <div className="absolute bottom-10 left-10 w-32 h-32 rounded-3xl overflow-hidden border border-white/20 shadow-[-20px_20px_50px_-10px_rgba(0,0,0,0.5)] animate-float-slow transition-transform hover:scale-110 duration-500">
                <img src="/hero-bg-1.jpg" className="w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all" />
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent" />
              </div>

              {/* Scanning Line Effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent h-20 w-full animate-scan z-20" />
            </div>

          </div>
        </div>
      </section>

      {/* Protocol Overview Statistics */}
      <section id="protocol-stats" className="relative py-20 overflow-hidden border-y border-white/10">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-slate-800/30 to-slate-900/50" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-3 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              System Status Report
            </h2>
            <p className="text-white/60 text-sm uppercase tracking-widest">Live Protocol Metrics</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Active Shops Stat */}
            <div className="group relative p-8 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 backdrop-blur-xl border border-white/10 hover:border-cyan-500/50 transition-all duration-500 hover:scale-105">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <Store className="w-10 h-10 text-cyan-400 mb-4 group-hover:scale-110 transition-transform" />
                <div className="text-4xl md:text-5xl font-black text-white mb-2">500+</div>
                <p className="text-xs uppercase tracking-widest text-white/60 font-bold">Active Shops</p>
              </div>
            </div>

            {/* Daily Transactions */}
            <div className="group relative p-8 rounded-3xl bg-gradient-to-br from-purple-500/10 to-pink-600/10 backdrop-blur-xl border border-white/10 hover:border-purple-500/50 transition-all duration-500 hover:scale-105">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <Zap className="w-10 h-10 text-purple-400 mb-4 group-hover:scale-110 transition-transform" />
                <div className="text-4xl md:text-5xl font-black text-white mb-2">10K+</div>
                <p className="text-xs uppercase tracking-widest text-white/60 font-bold">Daily Transactions</p>
              </div>
            </div>

            {/* Products Managed */}
            <div className="group relative p-8 rounded-3xl bg-gradient-to-br from-emerald-500/10 to-teal-600/10 backdrop-blur-xl border border-white/10 hover:border-emerald-500/50 transition-all duration-500 hover:scale-105">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <Package className="w-10 h-10 text-emerald-400 mb-4 group-hover:scale-110 transition-transform" />
                <div className="text-4xl md:text-5xl font-black text-white mb-2">50K+</div>
                <p className="text-xs uppercase tracking-widest text-white/60 font-bold">Products Managed</p>
              </div>
            </div>

            {/* System Uptime */}
            <div className="group relative p-8 rounded-3xl bg-gradient-to-br from-orange-500/10 to-red-600/10 backdrop-blur-xl border border-white/10 hover:border-orange-500/50 transition-all duration-500 hover:scale-105">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <TrendingUp className="w-10 h-10 text-orange-400 mb-4 group-hover:scale-110 transition-transform" />
                <div className="text-4xl md:text-5xl font-black text-white mb-2">99.9%</div>
                <p className="text-xs uppercase tracking-widest text-white/60 font-bold">System Uptime</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industry Solutions - 3D Style Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className={`text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
              One Engine. <span className="text-cyan-500">Every Business.</span>
            </h2>
            <p className={`text-lg opacity-60 font-medium ${theme === 'light' ? 'text-slate-600' : 'text-white'}`}>
              Tailored experiences for your specific industry requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <IndustryCard
              icon={ShoppingCart}
              title="Supermarket"
              tagline="High-Volume Retail"
              color="cyan"
              image="/hero-bg-1.jpg"
              features={['Bulk Inventory', 'Barcode Scaling', 'Fast POS']}
            />
            <IndustryCard
              icon={Building2}
              title="Wholesalers"
              tagline="B2B & Distribution"
              color="purple"
              image="/hero-bg-1.jpg"
              features={['Credit Sales', 'Stock Movement', 'Dealer Management']}
            />
            <IndustryCard
              icon={Store}
              title="General Shop"
              tagline="Retail Simplified"
              color="pink"
              image="/hero-bg-1.jpg"
              features={['Loss Prevention', 'Profit Analytics', 'Staff Control']}
            />
          </div>
        </div>
      </section>

      {/* How to Use / Process Section */}
      <section className="relative py-32 bg-cyan-500/5 backdrop-blur-3xl overflow-hidden border-y border-white/5">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className={`text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
              System <span className="text-cyan-500">Onboarding</span>
            </h2>
            <p className={`text-lg opacity-60 font-medium ${theme === 'light' ? 'text-slate-600' : 'text-white'}`}>
              {t('how_it_works_title')}
            </p>
          </div>

          <div className="relative">
            {/* Connecting Line - Hidden on Mobile */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-indigo-500/20 -translate-y-1/2 hidden lg:block" />

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 relative">
              {[1, 2, 3, 4, 5].map((step) => (
                <div key={step} className="group relative flex flex-col items-center text-center space-y-6">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-black border-4 transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] ${theme === 'light' ? 'bg-white border-slate-200 text-slate-900 group-hover:border-cyan-500' : 'bg-slate-900 border-white/10 text-white group-hover:border-cyan-500'}`}>
                    0{step}
                  </div>
                  <div className="space-y-2">
                    <h3 className={`text-xl font-black uppercase tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                      {t(`step_${step}_title`)}
                    </h3>
                    <p className={`text-xs leading-relaxed opacity-60 font-bold ${theme === 'light' ? 'text-slate-600' : 'text-white'}`}>
                      {t(`step_${step}_desc`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features - Core Modules */}
      <section className="relative py-32 overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">
              {t('sec_features_title')} <span className="text-cyan-500">.CORE</span>
            </h2>
            <p className={`text-lg opacity-60 font-medium ${theme === 'light' ? 'text-slate-600' : 'text-white'}`}>
              {t('sec_features_subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <ModuleCard
              icon={Zap}
              title={t('feature_1_title')}
              desc={t('feature_1_desc')}
              color="cyan"
              delay={0}
            />
            <ModuleCard
              icon={Package}
              title={t('feature_2_title')}
              desc={t('feature_2_desc')}
              color="blue"
              delay={100}
            />
            <ModuleCard
              icon={BarChart3}
              title={t('feature_3_title')}
              desc={t('feature_3_desc')}
              color="indigo"
              delay={200}
            />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className={`py-20 border-y ${theme === 'light' ? 'bg-white border-slate-100' : 'bg-white/[0.01] border-white/5'}`}>
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">SHOPRIVE</h3>
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">ASTRO COMMERCE</h3>
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">NEBULA RETAIL</h3>
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">X-STORE</h3>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-40 relative">
        <div className="container mx-auto px-6 text-center space-y-12">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-cyan-500 blur-[80px] opacity-20 animate-pulse" />
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tightest relative z-10">
              {t('cta_title_1')} <span className="text-cyan-500">{t('cta_title_2')}</span>
            </h2>
          </div>

          <p className="text-xl opacity-60 font-medium max-w-xl mx-auto">
            {t('cta_desc')}
          </p>

          <div className="flex justify-center flex-col sm:flex-row gap-6 pt-8">
            <button
              onClick={() => router.push('/login')}
              className="px-12 py-6 bg-cyan-500 text-slate-900 rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(6,182,212,0.3)] hover:scale-110 active:scale-95 transition-all"
            >
              {t('sign_in')}
            </button>
          </div>


        </div>
      </section>

      {/* Footer */}
      <footer className={`py-20 border-t transition-colors duration-500 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-black border-white/10'}`}>
        <div className="container mx-auto px-6 text-center space-y-8">
          <div className="flex items-center justify-center gap-3">
            <img src="/logo.jpg" alt="Sera" className="w-8 h-8 rounded-lg grayscale opacity-50" />
            <span className="text-xl font-black tracking-tighter opacity-50 uppercase">{t('app_name')}</span>
          </div>

          <div className="flex flex-wrap justify-center gap-8 text-[11px] font-black uppercase tracking-[0.3em] opacity-40">
            <a href="#" className="hover:text-cyan-500 transition-colors">Infrastructure</a>
            <a href="#" className="hover:text-cyan-500 transition-colors">Protocols</a>
            <a href="#" className="hover:text-cyan-500 transition-colors">Security</a>
            <a href="#" className="hover:text-cyan-500 transition-colors">Network Status</a>
          </div>

          <p className="text-[10px] font-black uppercase tracking-widest opacity-20">
            © 2024-2070 SERA CORPORATION • ALL SYSTEMS OPERATIONAL
          </p>
        </div>
      </footer>

      {/* Global CSS for unique 2070 animations */}
      <style jsx global>{`
        @keyframes scan {
          0% { top: -20%; }
          100% { top: 120%; }
        }
        .animate-scan {
          animation: scan 3s linear infinite;
        }
        .perspective-2000 {
          perspective: 2000px;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
        .tracking-tightest {
          letter-spacing: -0.05em;
        }
      `}</style>

    </div>
  );
}

function IndustryCard({ icon: Icon, title, tagline, color, image, features }) {
  const { theme } = useSettings();
  const isLight = theme === 'light';

  const colorMap = {
    cyan: 'from-cyan-500 to-blue-500 shadow-cyan-500/20',
    orange: 'from-orange-500 to-red-500 shadow-orange-500/20',
    emerald: 'from-emerald-500 to-teal-500 shadow-emerald-500/20',
    blue: 'from-blue-500 to-indigo-500 shadow-blue-500/20',
    purple: 'from-purple-500 to-pink-500 shadow-purple-500/20',
    pink: 'from-pink-500 to-rose-500 shadow-pink-500/20',
  };

  return (
    <div className="group relative perspective-1000 h-[450px]">
      <div className={`relative w-full h-full rounded-[2.5rem] border transition-all duration-700 preserve-3d group-hover:rotate-x-10 group-hover:rotate-y-10 group-hover:-translate-y-5 ${isLight ? 'bg-white border-slate-200 shadow-2xl' : 'bg-slate-900 border-white/10 shadow-3xl overflow-hidden'
        }`}>

        {/* Background Image / Pattern */}
        <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-700">
          <div className={`w-full h-full bg-gradient-to-br ${colorMap[color]}`} />
        </div>

        <div className="relative z-10 p-8 h-full flex flex-col">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 bg-gradient-to-br ${colorMap[color]} text-white transform-gpu transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 shadow-xl`}>
            <Icon className="w-8 h-8" />
          </div>

          <div className="space-y-2 mb-6">
            <h3 className={`text-2xl font-black uppercase tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>{title}</h3>
            <p className={`text-xs font-black uppercase tracking-widest opacity-60 text-cyan-500`}>{tagline}</p>
          </div>

          <div className="space-y-3 flex-1">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${colorMap[color]}`} />
                <span className={`text-sm font-bold opacity-70 ${isLight ? 'text-slate-700' : 'text-white'}`}>{f}</span>
              </div>
            ))}
          </div>

          <Link
            href="/protocol"
            className={`mt-auto w-full py-4 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] transition-all duration-500 flex items-center justify-center gap-2 border ${isLight
            ? 'bg-slate-50 border-slate-200 hover:bg-slate-900 hover:text-white'
            : 'bg-white/5 border-white/10 hover:bg-white hover:text-black'
            }`}>
            Explore Protocol <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ icon: Icon, title, desc, color, delay }) {
  const { theme } = useSettings();
  const isLight = theme === 'light';

  const colors = {
    cyan: 'from-cyan-500/20 to-transparent text-cyan-500 border-cyan-500/20',
    blue: 'from-blue-500/20 to-transparent text-blue-500 border-blue-500/20',
    indigo: 'from-indigo-500/20 to-transparent text-indigo-500 border-indigo-500/20',
  };

  return (
    <div
      className={`group relative p-10 rounded-[2.5rem] border backdrop-blur-xl transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_40px_80px_-20px_rgba(6,182,212,0.2)] ${isLight ? 'bg-white border-slate-200 shadow-xl' : 'bg-white/[0.02] border-white/10 shadow-2xl'}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br transition-opacity duration-500 opacity-0 group-hover:opacity-100 rounded-[2.5rem] ${colors[color]}`} />

      <div className="relative z-10 space-y-6">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 ${isLight ? 'bg-slate-100' : 'bg-white/5 border border-white/10'}`}>
          <Icon className={`w-8 h-8 ${isLight && 'text-slate-900 group-hover:text-cyan-500'}`} />
        </div>

        <h3 className={`text-2xl font-black uppercase tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>{title}</h3>
        <p className={`text-sm leading-relaxed opacity-60 font-medium ${isLight ? 'text-slate-600' : 'text-white'}`}>
          {desc}
        </p>

        <div className={`pt-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0 capitalize text-xs font-black tracking-widest text-cyan-500`}>
          Access Logic <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

