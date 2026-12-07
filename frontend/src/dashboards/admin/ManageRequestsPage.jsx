import React, { useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { RequestTimeline } from '../../components/RequestTimeline';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const STATUSES = [
  'all',
  'Pending',
  'Accepted',
  'Pickup Scheduled',
  'Collected',
  'Completed',
  'Rejected',
  'Cancelled',
];

export function ManageRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    city: '',
    startDate: '',
    endDate: '',
    search: '',
  });
  const [detailModal, setDetailModal] = useState({ open: false, data: null, loading: false });
  const toast = useToast();

  const fetchRequests = async (overrideFilters) => {
    const active = overrideFilters || filters;
    setLoading(true);
    try {
      const params = {
        status: active.status !== 'all' ? active.status : undefined,
        city: active.city || undefined,
        startDate: active.startDate || undefined,
        endDate: active.endDate || undefined,
        search: active.search || undefined,
      };
      const res = await adminService.getRequests(params);
      setRequests(res.requests || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to fetch requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDetails = async (reqId) => {
    setDetailModal({ open: true, data: null, loading: true });
    try {
      const res = await adminService.getRequestById(reqId);
      setDetailModal({ open: true, data: res, loading: false });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load request details.'));
      setDetailModal({ open: false, data: null, loading: false });
    }
  };

  const handleReset = () => {
    const reset = { status: 'all', city: '', startDate: '', endDate: '', search: '' };
    setFilters(reset);
    fetchRequests(reset);
  };

  return (
    <DashboardLayout
      title="Monitor All Collection Requests"
      subtitle="Filter requests by status, date range, city, or keyword"
    >
      <div className="space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchRequests();
          }}
          className="card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                placeholder="Request ID or item name..."
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === 'all' ? 'All Statuses' : s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">City</label>
            <input
              type="text"
              value={filters.city}
              onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
              placeholder="e.g., Bengaluru"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">From Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              Filter
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary">
              Reset
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingSpinner label="Loading requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No Requests Found"
            description="No collection requests match the selected filters."
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5">Request ID</th>
                    <th className="px-5 py-3.5">Citizen</th>
                    <th className="px-5 py-3.5">Item</th>
                    <th className="px-5 py-3.5">Centre</th>
                    <th className="px-5 py-3.5">City</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {requests.map((req) => (
                    <tr key={req._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                        {req.requestId}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-900">{req.citizenId?.name}</p>
                        <p className="text-xs text-gray-500">{req.citizenId?.phone}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-900">{req.itemName}</p>
                        <p className="text-xs text-gray-500">
                          {req.itemType} × {req.quantity}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-gray-700">
                        {req.centreId?.centreName}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{req.city}</td>
                      <td className="px-5 py-3.5 text-xs text-gray-500">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => openDetails(req._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, data: null, loading: false })}
        title={`Request Inspection — ${detailModal.data?.request?.requestId || ''}`}
        maxWidth="max-w-2xl"
      >
        {detailModal.loading ? (
          <LoadingSpinner label="Loading request audit trail..." />
        ) : (
          detailModal.data?.request && (
            <div className="space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl">
                <div>
                  <p className="text-xs text-gray-500">Citizen</p>
                  <p className="font-semibold text-gray-900">
                    {detailModal.data.request.citizenId?.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Centre</p>
                  <p className="font-semibold text-gray-900">
                    {detailModal.data.request.centreId?.centreName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Item &amp; Quantity</p>
                  <p className="font-medium text-gray-900">
                    {detailModal.data.request.itemName} ({detailModal.data.request.itemType} ×{' '}
                    {detailModal.data.request.quantity})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <StatusBadge status={detailModal.data.request.status} />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3">Status History</h4>
                <RequestTimeline history={detailModal.data.statusHistory || []} />
              </div>
            </div>
          )
        )}
      </Modal>
    </DashboardLayout>
  );
}
