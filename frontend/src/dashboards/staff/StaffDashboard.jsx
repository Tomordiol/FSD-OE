import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Clock, Truck, CheckCircle2, Building2, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { staffService } from '../../services/staffService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function StaffDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState({ stats: {}, requests: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await staffService.getRequests();
        setData({ stats: res.stats || {}, requests: res.requests || [] });
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load staff dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [toast]);

  const { stats, requests } = data;

  return (
    <DashboardLayout
      title="Staff Dashboard"
      subtitle="Manage incoming requests and e-waste collections for your assigned centre"
    >
      {loading ? (
        <LoadingSpinner label="Loading centre operations..." />
      ) : (
        <div className="space-y-6">
          {/* Assigned Centre Banner */}
          {user?.assignedCentre && (
            <div className="card p-5 bg-slate-900 text-white border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-emerald-400 font-mono font-semibold">
                    {user.assignedCentre.centreId}
                  </p>
                  <h2 className="text-lg font-bold">{user.assignedCentre.centreName}</h2>
                  <p className="text-xs text-gray-300">City: {user.assignedCentre.city}</p>
                </div>
              </div>
              <Link to="/staff/requests" className="btn-primary shrink-0">
                Review Incoming Requests
              </Link>
            </div>
          )}

          {/* KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Incoming Requests"
              value={stats.totalIncoming ?? 0}
              subtitle="Assigned to your centre"
              icon={Inbox}
              accent="slate"
            />
            <StatCard
              title="Pending Requests"
              value={stats.pendingRequests ?? 0}
              subtitle="Needs accept / reject"
              icon={Clock}
              accent="amber"
            />
            <StatCard
              title="Accepted Requests"
              value={stats.acceptedRequests ?? 0}
              subtitle="Accepted, scheduled & collected"
              icon={Truck}
              accent="sky"
            />
            <StatCard
              title="Completed Collections"
              value={stats.completedCollections ?? 0}
              subtitle="Archived as permanent records"
              icon={CheckCircle2}
              accent="emerald"
            />
          </div>

          {/* Latest Requests */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Latest Assigned Requests</h2>
              <Link
                to="/staff/requests"
                className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {requests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No Assigned Requests"
                  description="There are currently no collection requests routed to your collection centre."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3">Request ID</th>
                      <th className="px-6 py-3">Citizen</th>
                      <th className="px-6 py-3">Item</th>
                      <th className="px-6 py-3">Preferred Date</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {requests.slice(0, 7).map((req) => (
                      <tr key={req._id} className="hover:bg-gray-50">
                        <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-800">
                          {req.requestId}
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-medium text-slate-900">{req.citizenId?.name}</p>
                          <p className="text-xs text-gray-500">{req.citizenId?.phone}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-medium text-slate-900">{req.itemName}</p>
                          <p className="text-xs text-gray-500">
                            {req.itemType} • Qty {req.quantity}
                          </p>
                        </td>
                        <td className="px-6 py-3.5 text-gray-600">
                          {new Date(req.preferredDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/staff/requests/${req._id}`}
                            className="text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            Manage →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
