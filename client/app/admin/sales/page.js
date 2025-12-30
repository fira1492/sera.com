'use client';

import SalesHistoryPage from '../../sales/page';

export default function AdminSalesPage() {
    return (
        <div className="p-6">
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">System Sales</h1>
            <p className="text-gray-400 font-medium mb-6">Monitor transaction history across all shops.</p>
            <SalesHistoryPage embedded={true} />
        </div>
    );
}
