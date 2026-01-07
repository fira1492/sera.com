'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import {
    Users,
    Search,
    Filter,
    Activity,
    Trash2,
    ShieldAlert,
    Ban,
    CheckCircle,
    Store,
    ChevronRight,
    ArrowLeft
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AdminUsersPage() {
    const { user, loading: authLoading } = useAuth();
    const { theme, mounted } = useSettings();
    const router = useRouter();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterRole, setFilterRole] = useState('All');

    // Modals
    const [showUserShopsModal, setShowUserShopsModal] = useState(false);
    const [userShopsDetails, setUserShopsDetails] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        if (!authLoading) {
            if (!user || user.role !== 'Admin') {
                router.push('/login');
                return;
            }
            fetchUsers();
        }
    }, [user, authLoading, router]);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data.users);
            setLoading(false);
        } catch (error) {
            console.error('Fetch users error:', error);
            toast.error('Failed to load users');
            setLoading(false);
        }
    };

    const toggleUserStatus = async (userId, newStatus) => {
        try {
            await api.put(`/admin/users/${userId}/status`, { status: newStatus });
            toast.success('User status updated');
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update user status');
        }
    };

    const handleDeleteUser = async () => {
        if (!selectedUser) return;
        try {
            await api.delete(`/admin/users/${selectedUser.id}`);
            toast.success('User deleted successfully');
            setShowDeleteConfirm(false);
            setSelectedUser(null);
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const handleViewUserShops = async (targetUser) => {
        try {
            const response = await api.get(`/admin/users/${targetUser.id}/shops`);
            setUserShopsDetails(response.data.shops);
            setSelectedUser(targetUser);
            setShowUserShopsModal(true);
        } catch (error) {
            toast.error('Failed to load user shops');
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = filterRole === 'All' || u.role === filterRole;
        return matchesSearch && matchesRole;
    });

    if (!mounted || loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-slate-50' : 'bg-[#030712]'}`}>
                <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'light' ? 'border-primary-600' : 'border-indigo-500'}`}></div>
            </div>
        );
    }

    return (
        <section className="px-4 md:px-8 py-8 w-full max-w-[1600px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                <div>
                    <button
                        onClick={() => router.push('/admin')}
                        className={`flex items-center gap-2 text-sm font-bold mb-4 transition-colors ${theme === 'light' ? 'text-slate-500 hover:text-slate-900' : 'text-purple-300/60 hover:text-white'}`}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Overview
                    </button>
                    <h1 className={`text-4xl md:text-5xl font-black tracking-tightest leading-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                        User <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-indigo-400">Database</span>
                    </h1>
                </div>

                <div className="flex flex-wrap gap-4">
                    <div className={`relative ${theme === 'light' ? 'text-slate-400' : 'text-purple-300/40'}`}>
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search names or emails..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={`pl-12 pr-6 py-3 rounded-xl border outline-none focus:border-indigo-500 w-full md:w-[300px] font-bold ${theme === 'light' ? 'bg-white border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
                        />
                    </div>

                    <select
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        className={`px-4 py-3 rounded-xl border outline-none focus:border-indigo-500 font-bold ${theme === 'light' ? 'bg-white border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
                    >
                        <option value="All">All Roles</option>
                        <option value="Shop Owner">Shop Owners</option>
                        <option value="Inventory Manager">Managers</option>
                        <option value="Cashier">Cashiers</option>
                        <option value="Agent">Agents</option>
                    </select>
                </div>
            </div>

            <div className={`backdrop-blur-xl border rounded-2xl overflow-hidden shadow-2xl transition-colors duration-300 ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className={`border-b ${theme === 'light' ? 'border-slate-100' : 'border-white/10'}`}>
                                <th className={`text-left py-6 px-6 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>Full Identity</th>
                                <th className={`text-left py-6 px-6 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>Access Tier</th>
                                <th className={`text-left py-6 px-6 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>Shops Owned</th>
                                <th className={`text-left py-6 px-6 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>Status</th>
                                <th className={`text-right py-6 px-6 text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-indigo-600' : 'text-purple-300'}`}>Management</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-50' : 'divide-white/5'}`}>
                            {filteredUsers.map((u) => (
                                <tr key={u.id} className={`group transition-all duration-300 ${theme === 'light' ? 'hover:bg-slate-50/50' : 'hover:bg-white/5'}`}>
                                    <td className="py-6 px-6">
                                        <div className={`text-lg font-bold mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{u.name}</div>
                                        <div className={`text-sm ${theme === 'light' ? 'text-slate-400 font-medium' : 'text-purple-300/50'}`}>{u.email}</div>
                                    </td>
                                    <td className="py-6 px-6">
                                        <span className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest shadow-sm ${u.role === 'Shop Owner' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                                            u.role === 'Admin' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                                                'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                                            }`}>
                                            {u.role === 'Shop Owner' && u.business_type ? `${u.business_type} Manager` : u.role}
                                        </span>
                                    </td>
                                    <td className="py-6 px-6">
                                        <div
                                            className={`inline-flex flex-col cursor-pointer transition-all hover:translate-x-1`}
                                            onClick={() => handleViewUserShops(u)}
                                        >
                                            <span className={`text-base font-black flex items-center gap-1 ${theme === 'light' ? 'text-slate-900 border-b-2 border-indigo-100' : 'text-white border-b-2 border-indigo-500/20'}`}>
                                                {u.total_shops || 0} Shops <ChevronRight className="w-4 h-4 text-indigo-400" />
                                            </span>
                                            <span className={`text-[10px] mt-1 font-black uppercase tracking-tighter ${u.paid_shops > 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                {u.paid_shops || 0} Paid License
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-6 px-6">
                                        <div className="flex items-center gap-2">
                                            {u.status === 'active' ? (
                                                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest">
                                                    <CheckCircle className="w-4 h-4" />
                                                    Active
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest">
                                                    <Ban className="w-4 h-4" />
                                                    Blocked
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-6 px-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {u.status === 'active' ? (
                                                <button
                                                    onClick={() => toggleUserStatus(u.id, 'banned')}
                                                    className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                                                    title="Block User"
                                                >
                                                    <Ban className="w-5 h-5" />
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => toggleUserStatus(u.id, 'active')}
                                                    className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all border border-emerald-500/20"
                                                    title="Activate User"
                                                >
                                                    <CheckCircle className="w-5 h-5" />
                                                </button>
                                            )}

                                            <button
                                                onClick={() => {
                                                    setSelectedUser(u);
                                                    setShowDeleteConfirm(true);
                                                }}
                                                className="p-2 rounded-lg bg-red-600/10 text-red-600 hover:bg-red-600 hover:text-white transition-all border border-red-600/20"
                                                title="Delete User Permanently"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* User Shops Modal */}
            <Modal
                isOpen={showUserShopsModal}
                onClose={() => setShowUserShopsModal(false)}
                title={`Shops Owned by ${selectedUser?.name}`}
                className={`backdrop-blur-2xl border transition-colors duration-300 ${theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50 text-slate-900' : 'bg-slate-900/90 border-white/20'}`}
            >
                <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
                    {userShopsDetails.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 italic">No shops found for this owner.</div>
                    ) : (
                        userShopsDetails.map((shop) => (
                            <div key={shop.id} className={`p-5 rounded-2xl border flex items-center justify-between ${theme === 'light' ? 'bg-slate-50 border-slate-100 shadow-sm' : 'bg-white/5 border-white/10 ring-1 ring-white/10'}`}>
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-black text-2xl shadow-lg ring-4 ring-indigo-500/20">
                                        {shop.logo_url ? <img src={shop.logo_url} alt="" className="w-full h-full object-cover rounded-xl" /> : shop.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className={`text-lg font-black flex items-center gap-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                            {shop.name}
                                            {shop.business_type && (
                                                <span className={`text-[9px] px-2 py-0.5 rounded uppercase tracking-widest border ${theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                                                    {shop.business_type}
                                                </span>
                                            )}
                                        </h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${shop.subscription_status === 'paid' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'}`}>
                                                {shop.subscription_status}
                                            </span>
                                            {shop.subscription_status === 'paid' && (
                                                <span className={`text-[10px] font-bold ${theme === 'light' ? 'text-slate-400' : 'text-purple-300/50'}`}>
                                                    Until {new Date(shop.subscription_expiry).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-[10px] font-black uppercase tracking-widest leading-none ${theme === 'light' ? 'text-slate-400' : 'text-purple-300/50'}`}>Created</p>
                                    <p className={`text-sm font-bold mt-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                        {new Date(shop.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="mt-8 flex justify-end">
                    <Button onClick={() => setShowUserShopsModal(false)} variant="secondary" className="px-8">Close</Button>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                title="System Deletion Protocol"
                className={`backdrop-blur-2xl border ${theme === 'light' ? 'bg-white/95 border-red-100 shadow-2xl' : 'bg-slate-950/90 border-red-500/20'}`}
            >
                <div className="p-6 text-center">
                    <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6 border-4 border-red-500/30 animate-pulse">
                        <ShieldAlert className="w-10 h-10 text-red-500" />
                    </div>
                    <h3 className={`text-2xl font-black mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Final Warning</h3>
                    <p className={`mb-8 leading-relaxed ${theme === 'light' ? 'text-slate-500 font-medium' : 'text-red-200/70'}`}>
                        You are about to permanently purge <span className="text-red-500 font-black">{selectedUser?.name}</span> from the system.
                        This action is irreversible and will sever all database connections for this identity.
                    </p>
                    <div className="flex gap-4">
                        <Button
                            variant="secondary"
                            onClick={() => setShowDeleteConfirm(false)}
                            className="flex-1"
                        >
                            Abort Protocol
                        </Button>
                        <Button
                            onClick={handleDeleteUser}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest shadow-xl shadow-red-600/20"
                        >
                            Confirm Purge
                        </Button>
                    </div>
                </div>
            </Modal>
        </section>
    );
}
