'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ShieldCheck, ArrowRight, Timer } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OTPPage() {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const { verifyOTP, user } = useAuth();
    const router = useRouter();

    // If no temp user data found (from login/register step), redirect back to login
    useEffect(() => {
        const tempEmail = localStorage.getItem('temp_email');
        if (!tempEmail && !user) {
            router.push('/login');
        }
    }, [user, router]);

    // Handle countdown timer
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (otp.length !== 6) {
            toast.error('Please enter a valid 6-digit code');
            return;
        }

        setLoading(true);
        const success = await verifyOTP(otp);
        if (success) {
            // Redirect handled in AuthContext or here
            toast.success('Verification successful!');
        } else {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (countdown > 0) return;

        const email = localStorage.getItem('temp_email');
        if (!email) {
            toast.error('Session expired. Please login again.');
            router.push('/login');
            return;
        }

        setResendLoading(true);
        try {
            await api.post('/auth/resend-otp', { email });
            toast.success('Code resent! Check your inbox.');
            setCountdown(60); // 60s cooldown
        } catch (error) {
            console.error('Resend error:', error);
            toast.error(error.response?.data?.message || 'Failed to resend code');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px] animate-float" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px] animate-float-slow" />
            </div>

            <div className="w-full max-w-md relative z-10">
                <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8 animate-scale-in">
                    <div className="flex flex-col items-center mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10">
                            <ShieldCheck className="w-8 h-8 text-indigo-400" />
                        </div>
                        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Verification</h2>
                        <p className="text-gray-400 text-sm mt-2 text-center">
                            Enter the 6-digit code sent to your email
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <Input
                                label=""
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000000"
                                className="text-center text-2xl tracking-[0.5em] font-mono py-4 bg-white/5 border-white/10 focus:border-indigo-500/50 rounded-xl"
                                required
                                maxLength={6}
                                autoFocus
                                transparent
                            />
                        </div>

                        <Button
                            type="submit"
                            fullWidth
                            disabled={loading || otp.length !== 6}
                            className="bg-indigo-600 hover:bg-indigo-500 py-3.5 rounded-xl text-lg font-medium transition-all"
                        >
                            {loading ? 'Verifying...' : 'Verify Code'}
                            {!loading && <ArrowRight className="w-5 h-5 ml-2 inline" />}
                        </Button>
                    </form>

                    <div className="mt-6 flex flex-col items-center gap-4">
                        <button
                            onClick={handleResendOTP}
                            disabled={countdown > 0 || resendLoading}
                            className={`flex items-center gap-2 text-sm transition-colors ${countdown > 0
                                    ? 'text-gray-600 cursor-not-allowed'
                                    : 'text-indigo-400 hover:text-indigo-300'
                                }`}
                        >
                            <Timer className="w-4 h-4" />
                            {resendLoading ? 'Sending...' : countdown > 0 ? `Resend code in ${countdown}s` : 'Resend Code'}
                        </button>

                        <button
                            onClick={() => router.push('/login')}
                            className="text-sm text-gray-500 hover:text-white transition-colors"
                        >
                            Back to Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
