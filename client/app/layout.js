// Version: 1.0.2 - Analytics Tracking Added
'use client';

import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { SettingsProvider } from '@/context/SettingsContext';
import { useEffect } from 'react';
import analytics from '@/lib/analytics';

export default function RootLayout({ children }) {
    // Initialize analytics tracking on mount
    useEffect(() => {
        analytics.init();
    }, []);

    return (
        <html lang="en">
            <body>
                <SettingsProvider>
                    <AuthProvider>
                        {children}
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 3000,
                                style: {
                                    background: '#fff',
                                    color: '#363636',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                },
                                success: {
                                    iconTheme: {
                                        primary: '#10b981',
                                        secondary: '#fff',
                                    },
                                },
                                error: {
                                    iconTheme: {
                                        primary: '#ef4444',
                                        secondary: '#fff',
                                    },
                                },
                            }}
                        />
                    </AuthProvider>
                </SettingsProvider>
            </body>
        </html>
    );
}
