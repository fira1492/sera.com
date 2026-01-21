'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { CheckCircle2, XCircle, ArrowRight, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function VerifyPaymentPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState('verifying'); // verifying, success, failed
    const [message, setMessage] = useState('Verifying your payment...');
    const { refreshProfile } = useAuth(); // Get refreshProfile from context

    useEffect(() => {
        const verify = async () => {
            const tx_ref = searchParams.get('tx_ref');

            if (!tx_ref) {
                setStatus('failed');
                setMessage('No transaction reference found');
                return;
            }

            try {
                const { data } = await api.post('/payment/verify', { tx_ref });

                if (data.success) {
                    setStatus('success');
                    setMessage('Your subscription has been successfully upgraded!');
                    await refreshProfile(); // Refresh profile to update subscription status
                } else {
                    setStatus('failed');
                    setMessage(data.message || 'Payment verification failed');
                }
            } catch (error) {
                console.error('Verify error:', error);
                setStatus('failed');
                setMessage('An error occurred while verifying your payment.');
            }
        };

        verify();
    }, [searchParams, refreshProfile]);

    return (
        <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[120px]" />
            </div>

            <div className="max-w-md w-full bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative z-10 text-center shadow-2xl animate-scale-in">

                {status === 'verifying' && (
                    <div className="flex flex-col items-center py-10">
                        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
                        <h2 className="text-2xl font-bold text-white mb-2">Processing Payment</h2>
                        <p className="text-gray-400">Please wait while we confirm your transaction...</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="flex flex-col items-center py-6">
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6 animate-bounce-in">
                            <CheckCircle2 className="w-10 h-10 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Payment Successful!</h2>
                        <p className="text-gray-400 mb-8">{message}</p>

                        <Button
                            onClick={() => {
                                const user = JSON.parse(localStorage.getItem('user') || '{}');
                                if (user.role === 'Admin') router.push('/admin');
                                else if (user.role === 'Agent') router.push('/agent');
                                else router.push('/dashboard');
                            }}
                            className="bg-green-600 hover:bg-green-500 w-full"
                        >
                            Continue <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                )}

                {status === 'failed' && (
                    <div className="flex flex-col items-center py-6">
                        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 animate-shake">
                            <XCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Payment Failed</h2>
                        <p className="text-gray-400 mb-8">{message}</p>

                        <div className="flex flex-col gap-3 w-full">
                            <Button
                                onClick={() => router.push('/subscription')}
                                variant="secondary"
                                className="w-full"
                            >
                                Try Again
                            </Button>
                            <Button
                                onClick={() => {
                                    const user = JSON.parse(localStorage.getItem('user') || '{}');
                                    if (user.role === 'Admin') router.push('/admin');
                                    else if (user.role === 'Agent') router.push('/agent');
                                    else router.push('/dashboard');
                                }}
                                variant="outline"
                                className="w-full"
                            >
                                Back to Main View
                            </Button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
