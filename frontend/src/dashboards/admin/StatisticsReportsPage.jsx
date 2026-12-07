import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import {
  MonthlyCollectionChart,
  CategoryBreakdownChart,
  StatusDistributionChart,
} from '../../components/Charts';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function StatisticsReportsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await adminService.getStatistics();
        setStats(res);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load statistics.'));
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [toast]);

  return (
    <DashboardLayout
      title="Statistics & Activity Reports"
      subtitle="Visual analytics, centre performance, and staff activity monitoring"
    >
      {loading || !stats ? (
        <LoadingSpinner label="Generating reports..." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MonthlyCollectionChart data={stats.monthlyCollections} />
            <CategoryBreakdownChart data={stats.requestsByCategory} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <StatusDistributionChart data={stats.statusDistribution} />
            </div>

            <div className="lg:col-span-2 card overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-base font-bold text-slate-900">
                  Collection Centre Performance
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                    <tr>
                      <th className="px-5 py-3">Centre</th>
                      <th className="px-5 py-3">City</th>
                      <th className="px-5 py-3">Total Requests</th>
                      <th className="px-5 py-3">Pending</th>
                      <th className="px-5 py-3">Completed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(stats.centrePerformance || []).map((c) => (
                      <tr key={c._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{c.centreName}</p>
                          <p className="text-xs font-mono text-gray-500">{c.centreId}</p>
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">{c.city}</td>
                        <td className="px-5 py-3.5 font-semibold">{c.totalRequests}</td>
                        <td className="px-5 py-3.5 text-amber-700 font-semibold">
                          {c.pendingRequests}
                        </td>
                        <td className="px-5 py-3.5 text-emerald-700 font-semibold">
                          {c.completedRequests}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Staff Activity Monitoring */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold text-slate-900">Staff Activity Monitoring</h3>
              <p className="text-xs text-gray-500">
                Tracks status transitions, completed records, and total items processed per staff member
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5">Staff Member</th>
                    <th className="px-5 py-3.5">Assigned Centre</th>
                    <th className="px-5 py-3.5">Status Updates Logged</th>
                    <th className="px-5 py-3.5">Completed Collections</th>
                    <th className="px-5 py-3.5">Items Processed</th>
                    <th className="px-5 py-3.5">Last Activity</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(stats.staffActivity || []).map((st) => (
                    <tr key={st.staffId} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{st.name}</p>
                        <p className="text-xs text-gray-500">{st.email}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">
                        {st.assignedCentre?.centreName || 'Unassigned'}
                      </td>
                      <td className="px-5 py-4 font-semibold">{st.statusUpdatesCount}</td>
                      <td className="px-5 py-4 font-semibold text-emerald-700">
                        {st.completedCollections}
                      </td>
                      <td className="px-5 py-4 font-semibold">{st.itemsProcessed}</td>
                      <td className="px-5 py-4 text-xs text-gray-500">
                        {st.lastActionAt ? new Date(st.lastActionAt).toLocaleString() : 'No activity yet'}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={st.isActive ? 'Active' : 'Inactive'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
