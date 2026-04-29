'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { handleApiError } from '@/lib/errorHandler';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                    // Sync with backend to get latest shop/subscription status
                    await refreshProfile();
                } catch (error) {
                    console.error('Auth check failed:', error);
                    // Clear invalid data
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await api.post('/auth/login', { email, password });

            if (data.success) {
                if (data.requireOtp) {
                    localStorage.setItem('temp_email', data.email);
                    router.push('/otp');
                    return true;
                }

                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                // Set cookie for middleware protection
                if (typeof document !== 'undefined') {
                    document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
                }

                setUser(data.user);
                toast.success('Login successful!');

                // Redirect based on role (Forcing Hard Redirect to bypass soft-routing 404s)
                if (typeof window !== 'undefined') {
                    if (data.user.role === 'Admin') {
                        window.location.href = '/admin';
                    } else if (data.user.role === 'Agent') {
                        window.location.href = '/agent';
                    } else if (data.user.role === 'Shop Owner') {
                        window.location.href = '/dashboard';
                    } else {
                        window.location.href = '/pos';
                    }
                }

                return true;
            }
        } catch (error) {
            handleApiError(error);
            return false;
        }
    };

    const register = async (name, email, password, role = 'Shop Owner', phone = null, bank_account = null, referral_code = null, business_type = 'shop') => {
        try {
            const { data } = await api.post('/auth/register', { name, email, password, role, phone, bank_account, referral_code, business_type });

            if (data.success) {
                // Determine if OTP is required immediately
                if (data.email) {
                    localStorage.setItem('temp_email', data.email);
                    toast.success('Registration successful! Please verify your email.');
                    router.push('/otp');
                } else {
                    toast.success('Registration successful! Please login.');
                }
                return true;
            }
        } catch (error) {
            handleApiError(error);
            return false;
        }
    };

    const verifyOTP = async (otp) => {
        try {
            const email = localStorage.getItem('temp_email');
            if (!email) {
                toast.error('Session expired. Please login again.');
                router.push('/login');
                return false;
            }

            const { data } = await api.post('/auth/verify-otp', { email, otp });

            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                // Set cookie for middleware protection
                if (typeof document !== 'undefined') {
                    document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
                }

                localStorage.removeItem('temp_email'); // Clear temp email
                setUser(data.user);

                toast.success('Verification successful!');

                // Check for expired subscription (Only for Shop Owners)
                const isShopOwner = data.user.role?.toLowerCase() === 'shop owner';
                if (isShopOwner && data.user.subscription_status === 'expired') {
                    toast.error('Your subscription has expired. Please upgrade to continue.');
                    router.push('/subscription');
                    return true;
                }

                // Redirect based on role using router.push (no page reload)
                if (data.user.role === 'Admin') {
                    router.push('/admin');
                } else if (data.user.role === 'Agent') {
                    router.push('/agent');
                } else if (data.user.role === 'Shop Owner') {
                    router.push('/dashboard');
                } else {
                    router.push('/pos');
                }
                
                return true;
            }
        } catch (error) {
            handleApiError(error);
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Remove cookie for middleware protection
        if (typeof document !== 'undefined') {
            document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        }

        setUser(null);
        toast.success('Logged out successfully');
        router.push('/login');
    };

    const forgotPassword = async (email) => {
        try {
            const { data } = await api.post('/auth/forgot-password', { email });
            if (data.success) {
                toast.success('Verification code sent to your email');
                return true;
            }
        } catch (error) {
            handleApiError(error);
            return false;
        }
    };

    const resetPassword = async (email, otp, newPassword) => {
        try {
            const { data } = await api.post('/auth/reset-password', { email, otp, newPassword });
            if (data.success) {
                toast.success('Password reset successfully! You can now login.');
                router.push('/login');
                return true;
            }
        } catch (error) {
            handleApiError(error);
            return false;
        }
    };

    const checkSubscription = (user) => {
        if (!user) return;
        const role = user.role?.toLowerCase();
        if (role === 'shop owner' && user.subscription_status === 'expired') {
            // Only redirect if not already on subscription or payment page
            if (typeof window !== 'undefined') {
                const path = window.location.pathname;
                if (!path.startsWith('/subscription') && !path.startsWith('/payment')) {
                    router.push('/subscription');
                }
            }
        }
    };

    const refreshProfile = async () => {
        try {
            const { data } = await api.get('/auth/profile');
            if (data.success) {
                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
                return data.user;
            }
        } catch (error) {
            console.error('Failed to refresh profile', error);
            // If token is invalid, clear auth and redirect to login
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setUser(null);
                if (typeof document !== 'undefined') {
                    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                }
            }
        }
        return null;
    };

    useEffect(() => {
        if (user) {
            checkSubscription(user);
        }
    }, [user, router]);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, verifyOTP, refreshProfile, forgotPassword, resetPassword }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
