import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  ClipboardList,
  Clock,
  CheckCircle2,
  Cpu,
  ArrowRight,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import {
  MonthlyCollectionChart,
  CategoryBreakdownChart,
  StatusDistributionChart,
} from '../../components/Charts';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function AdminDashboard() {
  const [dashboard, setDashboard] = useState({ stats: {}, recentRequests: [] });
  const [analytics, setAnalytics] = useState({
    monthlyCollections: [],
    requestsByCategory: [],
    statusDistribution: [],
  });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadAdminDashboard = async () => {
      try {
        const [dashRes, statRes] = await Promise.all([
          adminService.getDashboard(),
          adminService.getStatistics(),
        ]);
        setDashboard({
          stats: dashRes.stats || {},
          recentRequests: dashRes.recentRequests || [],
        });
        setAnalytics({
          monthlyCollections: statRes.monthlyCollections || [],
          requestsByCategory: statRes.requestsByCategory || [],
          statusDistribution: statRes.statusDistribution || [],
        });
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load admin dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    loadAdminDashboard();
  }, [toast]);

  const { stats, recentRequests } = dashboard;

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Platform-wide analytics, collection metrics, and operational overview"
    >
      {loading ? (
        <LoadingSpinner label="Loading platform analytics..." />
      ) : (
        <div className="space-y-6">
          {/* 6 KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total Registered Citizens"
              value={stats.totalCitizens ?? 0}
              subtitle="Verified citizen accounts"
              icon={Users}
              accent="slate"
            />
            <StatCard
              title="Total Collection Centres"
              value={stats.totalCentres ?? 0}
              subtitle={`${stats.activeCentres ?? 0} active facilities`}
              icon={Building2}
              accent="emerald"
            />
            <StatCard
              title="Total Collection Requests"
              value={stats.totalRequests ?? 0}
              subtitle="Across all centres"
              icon={ClipboardList}
              accent="sky"
            />
            <StatCard
              title="Pending Requests"
              value={stats.pendingRequests ?? 0}
              subtitle="Awaiting staff acceptance"
              icon={Clock}
              accent="amber"
            />
            <StatCard
              title="Completed Collections"
              value={stats.completedCollections ?? 0}
              subtitle="Permanent recycling records"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="Total Electronic Items Collected"
              value={stats.totalItemsCollected ?? 0}
              subtitle="Units recycled responsibly"
              icon={Cpu}
              accent="indigo"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MonthlyCollectionChart data={analytics.monthlyCollections} />
            <CategoryBreakdownChart data={analytics.requestsByCategory} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <StatusDistributionChart data={analytics.statusDistribution} />
            </div>

            <div className="lg:col-span-2 card overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Recent Collection Requests</h3>
                <Link
                  to="/admin/requests"
                  className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  Manage All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                    <tr>
                      <th className="px-5 py-3">Request ID</th>
                      <th className="px-5 py-3">Citizen</th>
                      <th className="px-5 py-3">Item</th>
                      <th className="px-5 py-3">Centre</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentRequests.map((req) => (
                      <tr key={req._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-800">
                          {req.requestId}
                        </td>
                        <td className="px-5 py-3 text-gray-700">{req.citizenId?.name}</td>
                        <td className="px-5 py-3">
                          <span className="font-medium text-gray-900">{req.itemName}</span>{' '}
                          <span className="text-xs text-gray-500">({req.itemType})</span>
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-600">
                          {req.centreId?.centreName}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={req.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
