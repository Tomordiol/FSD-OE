import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Truck,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { citizenService } from '../../services/citizenService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function CitizenDashboard() {
  const [data, setData] = useState({ stats: {}, requests: [] });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await citizenService.getRequests();
        setData({ stats: res.stats || {}, requests: res.requests || [] });
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load citizen dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [toast]);

  const { stats, requests } = data;

  return (
    <DashboardLayout
      title="Citizen Dashboard"
      subtitle="Overview of your e-waste pickup requests and recycling impact"
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Requests Submitted"
              value={stats.totalRequests ?? 0}
              subtitle="All time submissions"
              icon={ClipboardList}
              accent="slate"
            />
            <StatCard
              title="Pending Requests"
              value={stats.pendingRequests ?? 0}
              subtitle="Awaiting centre review"
              icon={Clock}
              accent="amber"
            />
            <StatCard
              title="Accepted Requests"
              value={stats.acceptedRequests ?? 0}
              subtitle="Accepted, scheduled, or collected"
              icon={Truck}
              accent="sky"
            />
            <StatCard
              title="Completed Collections"
              value={stats.completedCollections ?? 0}
              subtitle="Responsibly recycled"
              icon={CheckCircle2}
              accent="emerald"
            />
          </div>

          {/* Quick Action Banner */}
          <div className="card p-6 bg-gradient-to-r from-emerald-700 to-emerald-900 text-white border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Have unused electronics to dispose of?</h2>
              <p className="text-sm text-emerald-100 mt-0.5">
                Schedule a doorstep pickup with an authorized collection centre in minutes.
              </p>
            </div>
            <Link
              to="/citizen/create-request"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-emerald-800 px-5 py-2.5 text-sm font-bold shadow hover:bg-emerald-50 transition shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              New Collection Request
            </Link>
          </div>

          {/* Recent Requests */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Collection Requests</h2>
              <Link
                to="/citizen/requests"
                className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {requests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No Collection Requests Yet"
                  description="Submit your first e-waste pickup request to start tracking your contributions."
                  action={
                    <Link to="/citizen/create-request" className="btn-primary">
                      Submit Request
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3">Request ID</th>
                      <th className="px-6 py-3">Item</th>
                      <th className="px-6 py-3">Qty</th>
                      <th className="px-6 py-3">Collection Centre</th>
                      <th className="px-6 py-3">Preferred Date</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {requests.slice(0, 6).map((req) => (
                      <tr key={req._id} className="hover:bg-gray-50">
                        <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-800">
                          {req.requestId}
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-medium text-slate-900">{req.itemName}</p>
                          <p className="text-xs text-gray-500">{req.itemType}</p>
                        </td>
                        <td className="px-6 py-3.5 text-gray-700">{req.quantity}</td>
                        <td className="px-6 py-3.5 text-gray-700">
                          {req.centreId?.centreName || '—'}
                        </td>
                        <td className="px-6 py-3.5 text-gray-600">
                          {new Date(req.preferredDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/citizen/track/${req._id}`}
                            className="text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            Track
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
