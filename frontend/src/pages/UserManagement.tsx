import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { User } from '../types';
import { useAuthStore } from '../store/authStore';
import { ArrowLeft, Trash2, Shield, User as UserIcon, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const UserManagement: React.FC = () => {
  const currentUser = useAuthStore((state) => state.user);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleToggle = async (userId: number, currentRole: string) => {
    const nextRole = currentRole === 'ADMIN' ? 'STUDENT' : 'ADMIN';
    if (!window.confirm(`Are you sure you want to change this user's role to ${nextRole}?`)) {
      return;
    }

    try {
      await api.put(`/admin/users/${userId}/role`, null, { params: { role: nextRole } });
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert('Failed to change role.');
    }
  };

  const handleDelete = async (userId: number) => {
    if (!window.confirm('Are you sure you want to delete this user? All historical quiz attempt results and streaks will be permanently deleted.')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert('Failed to delete user.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <Link to="/admin" className="p-2 border border-slate-205 rounded-lg text-slate-505 hover:text-slate-800 bg-white">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Manage Aspirants</h1>
              <p className="text-slate-500 text-xs mt-0.5">Control registered accounts and role authorization privileges.</p>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 text-slate-505 font-semibold text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left">Aspirant Name</th>
                    <th className="px-6 py-4 text-left">Username</th>
                    <th className="px-6 py-4 text-left">Email Address</th>
                    <th className="px-6 py-4 text-left">Streak</th>
                    <th className="px-6 py-4 text-left">Role</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const isSelf = currentUser?.username === u.username;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-900 flex items-center space-x-2">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs shrink-0">
                            {u.fullName?.charAt(0) ?? ""}
                          </div>
                          <span>{u.fullName}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">@{u.username}</td>
                        <td className="px-6 py-4 text-slate-500">{u.email}</td>
                        <td className="px-6 py-4 text-amber-600 font-bold">{u.dailyStreak} Days</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center space-x-1 ${u.role === 'ADMIN' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-750'
                            }`}>
                            {u.role === 'ADMIN' ? <Shield className="w-3 h-3 text-amber-500" /> : <UserIcon className="w-3 h-3 text-blue-500" />}
                            <span>{u.role}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                          {!isSelf && u.id !== undefined && (
                            <>
                              <button
                                onClick={() => handleRoleToggle(u.id!, u.role)}
                                className="px-3 py-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
                                title="Toggle Role"
                              >
                                Toggle Role
                              </button>
                              <button
                                onClick={() => handleDelete(u.id!)}
                                className="p-2 border border-slate-200 rounded bg-white hover:bg-red-50 text-slate-450 hover:text-red-600 transition-colors"
                                title="Delete User"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {isSelf && <span className="text-xs text-slate-400 font-semibold italic">Current User</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-450">No users found.</div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default UserManagement;
