'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = () => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    };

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
            console.error('Login error detail:', error.response?.data || error.message);
            toast.error(error.response?.data?.message || 'Login failed');
            return false;
        }
    };

    const register = async (name, email, password, role = 'Shop Owner', phone = null, bank_account = null, referral_code = null) => {
        try {
            const { data } = await api.post('/auth/register', { name, email, password, role, phone, bank_account, referral_code });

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
            toast.error(error.response?.data?.message || 'Registration failed');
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
                localStorage.removeItem('temp_email'); // Clear temp email
                setUser(data.user);

                toast.success('Verification successful!');

                // Check for expired subscription
                if (data.user.subscription_status === 'expired') {
                    toast.error('Your subscription has expired. Please upgrade to continue.');
                    router.push('/subscription');
                    return true;
                }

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
            toast.error(error.response?.data?.message || 'Verification failed');
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        toast.success('Logged out successfully');
        router.push('/login');
    };

    const checkSubscription = (user) => {
        if (user?.role === 'Shop Owner' && user?.subscription_status === 'expired') {
            // Only redirect if not already on subscription or payment page
            if (!window.location.pathname.startsWith('/subscription') && !window.location.pathname.startsWith('/payment')) {
                router.push('/subscription');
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
        }
        return null;
    };

    useEffect(() => {
        if (user) {
            checkSubscription(user);
        }
    }, [user, router]);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, verifyOTP, refreshProfile }}>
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
