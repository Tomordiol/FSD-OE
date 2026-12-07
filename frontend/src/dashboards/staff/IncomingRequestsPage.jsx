import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Eye } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { staffService } from '../../services/staffService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const STATUS_TABS = [
  'all',
  'Pending',
  'Accepted',
  'Pickup Scheduled',
  'Collected',
  'Completed',
  'Rejected',
];

export function IncomingRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionModal, setActionModal] = useState({ open: false, type: null, request: null });
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const res = await staffService.getRequests(params);
      setRequests(res.requests || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load incoming requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openModal = (type, request) => {
    setRemarks(
      type === 'accept'
        ? 'Request verified and accepted for pickup.'
        : ''
    );
    setActionModal({ open: true, type, request });
  };

  const handleConfirmAction = async (e) => {
    e.preventDefault();
    const { type, request } = actionModal;
    if (!request) return;

    setSubmitting(true);
    try {
      if (type === 'accept') {
        await staffService.acceptRequest(request._id, remarks);
        toast.success(`Request ${request.requestId} accepted.`);
      } else {
        await staffService.rejectRequest(request._id, remarks);
        toast.success(`Request ${request.requestId} rejected.`);
      }
      setActionModal({ open: false, type: null, request: null });
      fetchRequests();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Action failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Incoming Collection Requests"
      subtitle="Review citizen submissions, accept or reject pending requests"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === tab
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab === 'all' ? 'All Requests' : tab}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No Requests Found"
            description="No requests match the selected status for your collection centre."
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
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Preferred Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {requests.map((req) => (
                    <tr key={req._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-800">
                        {req.requestId}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">{req.citizenId?.name}</p>
                        <p className="text-xs text-gray-500">{req.citizenId?.phone}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{req.itemName}</p>
                        <p className="text-xs text-gray-500">
                          {req.itemType} • Qty {req.quantity} ({req.condition})
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-600">
                        {req.city} - {req.pinCode}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {new Date(req.preferredDate).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/staff/requests/${req._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Details
                          </Link>
                          {req.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => openModal('accept', req)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Accept
                              </button>
                              <button
                                onClick={() => openModal('reject', req)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                              >
                                <X className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </>
                          )}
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

      <Modal
        isOpen={actionModal.open}
        onClose={() => setActionModal({ open: false, type: null, request: null })}
        title={
          actionModal.type === 'accept'
            ? `Accept Request ${actionModal.request?.requestId || ''}`
            : `Reject Request ${actionModal.request?.requestId || ''}`
        }
      >
        <form onSubmit={handleConfirmAction} className="space-y-4">
          <p className="text-sm text-gray-600">
            {actionModal.type === 'accept'
              ? 'Add optional acceptance remarks for the citizen.'
              : 'Please enter a clear reason for rejecting this request (required).'}
          </p>
          <textarea
            rows={3}
            required={actionModal.type === 'reject'}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder={
              actionModal.type === 'accept'
                ? 'e.g., Accepted for pickup routing.'
                : 'e.g., Item exceeds residential collection limit.'
            }
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActionModal({ open: false, type: null, request: null })}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={actionModal.type === 'accept' ? 'btn-primary' : 'btn-danger'}
            >
              {submitting
                ? 'Processing...'
                : actionModal.type === 'accept'
                  ? 'Confirm Accept'
                  : 'Confirm Reject'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
