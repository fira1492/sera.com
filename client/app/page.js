'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ShoppingCart, Package, TrendingUp, BarChart3, Zap, Shield, Users, ArrowRight, Check, Sparkles, Star, Sun, Moon, Languages } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function LandingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { t, theme, mounted, toggleTheme, language, changeLanguage } = useSettings();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);



  useEffect(() => {
    if (user) {
      router.push(user.role === 'Admin' ? '/admin' : '/dashboard');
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

  // Calculate image transition based on scroll (0 = first image, 1 = second image)
  const imageTransition = Math.min(scrollY / 500, 1);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-indigo-500/30">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[80px] animate-float will-change-transform" />
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[80px] animate-float-slow will-change-transform" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[80px] animate-float will-change-transform" style={{ animationDelay: '4s' }} />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-lg opacity-50 group-hover:opacity-100 transition-opacity" />
                <img src="/logo.jpg" alt="Sera" className="w-10 h-10 rounded-lg relative transform group-hover:scale-110 transition-transform duration-500" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {t('app_name')}
              </span>
            </div>

            <div className="flex items-center gap-6">
              {/* Theme & Language Toggle */}
              <div className="hidden md:flex items-center gap-3 p-1 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                >
                  {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                </button>
                <div className="w-px h-4 bg-white/10" />
                <div className="flex items-center gap-2 px-2">
                  <Languages className="w-4 h-4 text-gray-400" />
                  <select
                    value={language}
                    onChange={(e) => changeLanguage(e.target.value)}
                    className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer pr-2 uppercase"
                  >
                    <option value="en" className="bg-slate-900 text-white">EN</option>
                    <option value="am" className="bg-slate-900 text-white">አማ</option>
                    <option value="om" className="bg-slate-900 text-white">ORO</option>
                    <option value="ti" className="bg-slate-900 text-white">ትግር</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push('/login')}
                  className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
                >
                  {t('sign_in')}
                </button>
                <button
                  onClick={() => router.push('/register')}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full text-sm font-medium hover:shadow-lg hover:shadow-blue-500/50 transform hover:scale-105 transition-all"
                >
                  Start Free Trial
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-6 pt-16 md:pt-32 pb-20">
        {/* Full-Screen Scroll-Animated Background Images */}
        <div className="fixed inset-0 z-0 overflow-hidden">
          {/* First Image - fades out on scroll with scale effect */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-out blur-[2px]"
            style={{
              backgroundImage: `url("/hero-bg-1.jpg")`,
              opacity: 0.5 * (1 - imageTransition),
              transform: `scale(${1.1 - imageTransition * 0.1})`,
            }}
          />
          {/* Second Image - fades in on scroll with scale effect */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-out blur-[2px]"
            style={{
              backgroundImage: `url("/hero-bg-2.jpg")`,
              opacity: 0.5 * imageTransition,
              transform: `scale(${1 + imageTransition * 0.1})`,
            }}
          />

          {/* Beautiful color tint overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-purple-900/30 to-blue-900/40 mix-blend-overlay" />

          {/* Vignette effect */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 0%, rgba(3,7,18,0.8) 100%)' }} />

          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/60 via-transparent to-[#030712]/95" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8 hover:bg-white/10 transition-colors cursor-default animate-bounce-in">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="text-sm font-medium text-gray-300">Next-Generation RetailOS</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-8xl font-bold mb-8 tracking-tight leading-[1.1] animate-slide-up">
            <span className="block mb-2 bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">Powering Modern</span>
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
              <Typewriter words={['Grocery Shops', 'Electronics', 'Fashion Stores', 'Pharmacies', 'Retail Chains']} />
            </span>
          </h1>

          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
            Unify your entire retail operation. Real-time inventory, smart POS,
            and instant analytics—beautifully designed for growth.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20 animate-slide-up" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
            <button
              onClick={() => router.push('/register')}
              className="group px-8 py-4 bg-white text-slate-950 rounded-full font-bold hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 w-full sm:w-auto animate-pulse-glow"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => router.push('/login')}
              className="px-8 py-4 bg-white/5 backdrop-blur-md rounded-full font-medium border border-white/10 hover:bg-white/10 hover:scale-105 transition-all duration-300 w-full sm:w-auto text-gray-300 hover:text-white"
            >
              View Live Demo
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto border-t border-white/5 pt-12">
            {[
              { value: '2M+', label: 'Transactions Processed' },
              { value: '99.9%', label: 'System Uptime' },
              { value: '500+', label: 'Active Retailers' },
              { value: '$50M+', label: 'Revenue Managed' }
            ].map((stat, i) => (
              <div key={i} className="text-center animate-slide-up hover:scale-110 transition-transform duration-300" style={{ animationDelay: `${0.3 + i * 0.1}s`, animationFillMode: 'both' }}>
                <div className="text-3xl font-bold bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Dashboard Preview */}
      <section className="relative z-10 container mx-auto px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="relative group perspective-1000 animate-slide-up" style={{ animationDelay: '0.5s', animationFillMode: 'both' }}>
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-[2rem] blur-3xl opacity-20 group-hover:opacity-30 transition-opacity duration-500" />

            {/* Dashboard Container */}
            <div className="relative bg-[#0B0F19]/90 backdrop-blur-xl rounded-[1.5rem] border border-white/10 overflow-hidden shadow-2xl transition-transform duration-700 hover:scale-[1.01] hover:translate-y-[-5px]">

              {/* Browser Chrome */}
              <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5 bg-white/[0.02]">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-xs font-mono text-gray-500 flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    sera.app/dashboard
                  </div>
                </div>
              </div>

              {/* Dashboard Content */}
              <div className="p-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Today's Overview</h3>
                    <p className="text-sm text-gray-500">Real-time store performance</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
                    <div className="w-8 h-8 rounded-full bg-white/5" />
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <DashboardStat value="$12,450" label="Total Revenue" trend="+12.5%" color="blue" icon={Sparkles} />
                  <DashboardStat value="1,248" label="Orders" trend="+5.2%" color="indigo" icon={Package} />
                  <DashboardStat value="142" label="New Customers" trend="+18%" color="purple" icon={Users} />
                  <DashboardStat value="98.5%" label="Satisfaction" trend="+2%" color="green" icon={Star} />
                </div>

                {/* Chart Area */}
                {/* Content Header */}
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <h4 className="text-lg font-medium text-gray-200">Revenue Analytics</h4>
                    <p className="text-xs text-gray-500 mt-1">Monthly performance overview</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-medium border border-indigo-500/20">Monthly</span>
                    <span className="px-3 py-1 rounded-full bg-white/5 text-gray-400 text-xs font-medium hover:bg-white/10 cursor-pointer">Weekly</span>
                  </div>
                </div>

                {/* Chart Area */}
                <div className="relative h-64 bg-gradient-to-b from-indigo-900/10 to-transparent rounded-2xl border border-white/5 p-6 overflow-hidden group">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none">
                    {[100, 75, 50, 25, 0].map((val) => (
                      <div key={val} className="w-full h-px bg-white/5 flex items-center">
                        <span className="text-[10px] text-gray-600 -ml-8 w-6 text-right">${val}k</span>
                      </div>
                    ))}
                  </div>

                  {/* Bars */}
                  <div className="relative h-full flex items-end justify-between gap-3 pl-2 sm:gap-4 z-10">
                    {[40, 70, 45, 90, 60, 85, 50, 75, 60, 95, 80, 100].map((h, i) => (
                      <div key={i} className="w-full flex flex-col justify-end group/bar relative h-full">
                        {/* Tooltip */}
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap border border-white/10 z-20 pointer-events-none mb-2">
                          ${h},000
                        </div>

                        <div className="w-full relative rounded-t-sm transition-all duration-500 hover:opacity-100 opacity-80"
                          style={{ height: `${h}%` }}>

                          {/* Bar Gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-indigo-600 via-purple-500 to-blue-400 rounded-t-sm opacity-80 group-hover/bar:opacity-100 transition-opacity" />

                          {/* Glow Effect */}
                          <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/50 shadow-[0_0_10px_2px_rgba(255,255,255,0.3)]" />

                          {/* Reflection */}
                          <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 container mx-auto px-6 py-32">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20 animate-slide-up" style={{ animationDelay: '0.6s', animationFillMode: 'both' }}>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Features that <span className="text-indigo-400">scale</span> with you
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Everything you need to run your retail business efficiently, securely, and profitably.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={Zap}
              title="Lightning POS"
              desc="Process sales in milliseconds with our optimized, offline-capable point of sale."
              delay={0}
            />
            <FeatureCard
              icon={Package}
              title="Smart Inventory"
              desc="Automated stock tracking, low-stock alerts, and predictive ordering."
              delay={100}
            />
            <FeatureCard
              icon={BarChart3}
              title="Deep Analytics"
              desc="Visual insights into revenue, best-selling items, and customer retention."
              delay={200}
            />
            <FeatureCard
              icon={Shield}
              title="Enterprise Security"
              desc="Bank-grade encryption, role-based access control, and daily backups."
              delay={300}
            />
            <FeatureCard
              icon={Users}
              title="Team Management"
              desc="Manage shifts, permissions, and track performance per staff member."
              delay={400}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Growth Tools"
              desc="Built-in loyalty programs, email marketing, and customer profiles."
              delay={500}
            />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 container mx-auto px-6 py-32">
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="absolute inset-0 bg-indigo-600/20 blur-[100px] rounded-full" />
          <div className="relative bg-white/[0.02] border border-white/10 backdrop-blur-xl rounded-3xl p-12 md:p-20 overflow-hidden">

            <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to transform your shop?</h2>
            <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-lg mx-auto">
              Join thousands of retailers who upgraded to Sera. Start your 14-day free trial today.
            </p>

            <button
              onClick={() => router.push('/register')}
              className="px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-[0_0_50px_-15px_rgba(255,255,255,0.5)]"
            >
              Get Started for Free
            </button>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-10 text-sm text-gray-500 font-medium">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-12">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <img src="/logo.jpg" alt="Sera" className="w-5 h-5 rounded" />
              <span>© 2024 {t('app_name')}. All rights reserved.</span>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Typewriter({ words }) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const word = words[currentWordIndex];

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setCurrentText(word.substring(0, currentText.length + 1));
        if (currentText.length === word.length) {
          setTimeout(() => setIsDeleting(true), 2000);
          return;
        }
      } else {
        setCurrentText(word.substring(0, currentText.length - 1));
        if (currentText.length === 0) {
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % words.length);
          return;
        }
      }
    }, isDeleting ? 50 : 150);

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, currentWordIndex, words]);

  return <span>{currentText}<span className="animate-pulse text-indigo-400">|</span></span>;
}


function FeatureCard({ icon: Icon, title, desc, delay }) {
  return (
    <div
      className="group p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all duration-300 hover:-translate-y-1"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-6 h-6 text-indigo-400" />
      </div>
      <h3 className="text-xl font-bold mb-3 text-gray-100">{title}</h3>
      <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
    </div>
  );
}

function DashboardStat({ value, label, trend, color, icon: Icon }) {
  const colorConfigs = {
    blue: {
      gradient: 'from-blue-500/20 via-blue-400/10 to-transparent',
      glow: 'shadow-blue-500/20',
      icon: 'text-blue-400 bg-gradient-to-br from-blue-500/30 to-blue-600/10',
      border: 'border-blue-500/20 hover:border-blue-400/40',
    },
    indigo: {
      gradient: 'from-indigo-500/20 via-indigo-400/10 to-transparent',
      glow: 'shadow-indigo-500/20',
      icon: 'text-indigo-400 bg-gradient-to-br from-indigo-500/30 to-indigo-600/10',
      border: 'border-indigo-500/20 hover:border-indigo-400/40',
    },
    purple: {
      gradient: 'from-purple-500/20 via-purple-400/10 to-transparent',
      glow: 'shadow-purple-500/20',
      icon: 'text-purple-400 bg-gradient-to-br from-purple-500/30 to-purple-600/10',
      border: 'border-purple-500/20 hover:border-purple-400/40',
    },
    green: {
      gradient: 'from-emerald-500/20 via-emerald-400/10 to-transparent',
      glow: 'shadow-emerald-500/20',
      icon: 'text-emerald-400 bg-gradient-to-br from-emerald-500/30 to-emerald-600/10',
      border: 'border-emerald-500/20 hover:border-emerald-400/40',
    },
  };

  const config = colorConfigs[color];

  return (
    <div className={`relative p-5 rounded-2xl bg-gradient-to-br ${config.gradient} border ${config.border} backdrop-blur-sm hover:shadow-lg ${config.glow} transition-all duration-300 group overflow-hidden`}>
      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-xl ${config.icon} shadow-lg ${config.glow}`}>
            <Icon className="w-5 h-5" />
          </div>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend.startsWith('+') ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10'} flex items-center gap-1`}>
            {trend}
            <TrendingUp className="w-3 h-3" />
          </span>
        </div>
        <div className="text-3xl font-bold text-white mb-1 group-hover:scale-105 transition-transform origin-left">{value}</div>
        <div className="text-sm text-gray-400 font-medium">{label}</div>
      </div>
    </div>
  );
}
