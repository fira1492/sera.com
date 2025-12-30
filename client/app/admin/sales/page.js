'use client';

import SalesHistoryPage from '../../sales/page';
import { useSettings } from '@/context/SettingsContext';

export default function AdminSalesPage() {
    const { theme } = useSettings();

    return (
        <div className="p-6">
            <h1 className={`text-3xl font-black mb-2 tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>System Sales</h1>
            <p className={`font-medium mb-6 ${theme === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>Monitor transaction history across all shops.</p>
            <SalesHistoryPage embedded={true} />
        </div>
    );
}
