import React, { useEffect, useState } from 'react';
import { Search, Trash2, UserCheck, UserX } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function ManageCitizensPage() {
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const toast = useToast();

  const fetchCitizens = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({
        role: 'citizen',
        search: search || undefined,
      });
      setCitizens(res.users || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load citizens.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCitizens();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleActive = async (user) => {
    try {
      await adminService.updateUser(user._id, { isActive: !user.isActive });
      toast.success(
        `${user.name} ${user.isActive ? 'deactivated' : 'activated'} successfully.`
      );
      fetchCitizens();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update citizen status.'));
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Remove citizen account '${user.name}'?`)) return;
    try {
      const res = await adminService.deleteUser(user._id);
      toast.success(res.message);
      fetchCitizens();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to remove citizen.'));
    }
  };

  return (
    <DashboardLayout
      title="Manage Citizens"
      subtitle="View registered citizens, activate/deactivate accounts, and maintain user records"
    >
      <div className="space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchCitizens();
          }}
          className="card p-4 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search citizens by name, email, city, or phone..."
              className="input-field pl-9"
            />
          </div>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        {loading ? (
          <LoadingSpinner label="Loading citizens..." />
        ) : citizens.length === 0 ? (
          <EmptyState title="No Citizens Found" description="Try adjusting your search query." />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5">Citizen</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">City / PIN</th>
                    <th className="px-5 py-3.5">Joined</th>
                    <th className="px-5 py-3.5">Account Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {citizens.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        <p className="text-xs text-gray-500">{c.email}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">{c.phone}</td>
                      <td className="px-5 py-4 text-gray-600">
                        {c.city || '—'} {c.pinCode ? `- ${c.pinCode}` : ''}
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={c.isActive ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleToggleActive(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                          >
                            {c.isActive ? (
                              <>
                                <UserX className="w-3.5 h-3.5 text-amber-600" /> Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Activate
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Delete / Deactivate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
