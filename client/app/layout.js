// Version: 1.0.1 - Trigger Redeploy
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { SettingsProvider } from '@/context/SettingsContext';

export const metadata = {
    title: 'Sera Inventory - Shop Management System',
    description: 'Modern inventory management system for retail shops',
    icons: {
        icon: '/logo.jpg',
        shortcut: '/logo.jpg',
        apple: '/logo.jpg',
    },
};

export default function RootLayout({ children }) {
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
