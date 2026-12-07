import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, XCircle, PlusCircle } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { citizenService } from '../../services/citizenService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const STATUS_OPTIONS = [
  'All',
  'Pending',
  'Accepted',
  'Pickup Scheduled',
  'Collected',
  'Completed',
  'Rejected',
  'Cancelled',
];

export function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const toast = useToast();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'All' ? { status: statusFilter } : {};
      const res = await citizenService.getRequests(params);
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
  }, [statusFilter]);

  const handleCancel = async (reqId) => {
    if (!window.confirm('Are you sure you want to cancel this pending collection request?')) {
      return;
    }
    setCancellingId(reqId);
    try {
      await citizenService.cancelRequest(reqId, 'Cancelled by citizen from My Requests.');
      toast.success('Collection request cancelled.');
      fetchRequests();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to cancel request.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <DashboardLayout
      title="My Collection Requests"
      subtitle="View, inspect, track, or cancel your submitted requests"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <Link to="/citizen/create-request" className="btn-primary shrink-0">
            <PlusCircle className="w-4 h-4" />
            New Request
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No Requests Found"
            description="No e-waste collection requests match the selected filter."
            action={
              <Link to="/citizen/create-request" className="btn-primary">
                Create Collection Request
              </Link>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5">Request ID</th>
                    <th className="px-5 py-3.5">Item Details</th>
                    <th className="px-5 py-3.5">Condition</th>
                    <th className="px-5 py-3.5">Centre</th>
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
                        <p className="font-semibold text-slate-900">{req.itemName}</p>
                        <p className="text-xs text-gray-500">
                          {req.itemType} • Qty: {req.quantity}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">{req.condition}</td>
                      <td className="px-5 py-4">
                        <p className="text-gray-800 font-medium">{req.centreId?.centreName}</p>
                        <p className="text-xs text-gray-500">{req.centreId?.city}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {new Date(req.preferredDate).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => setSelectedRequest(req)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
                            title="Quick View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <Link
                            to={`/citizen/track/${req._id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                          >
                            Track
                          </Link>
                          {req.status === 'Pending' && (
                            <button
                              onClick={() => handleCancel(req._id)}
                              disabled={cancellingId === req._id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              {cancellingId === req._id ? '...' : 'Cancel'}
                            </button>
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

      {/* Details Modal */}
      <Modal
        isOpen={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        title={`Request Details — ${selectedRequest?.requestId || ''}`}
      >
        {selectedRequest && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Current Status</span>
              <StatusBadge status={selectedRequest.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl">
              <div>
                <p className="text-xs text-gray-500">Item Name</p>
                <p className="font-semibold text-gray-900">{selectedRequest.itemName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Category &amp; Qty</p>
                <p className="font-semibold text-gray-900">
                  {selectedRequest.itemType} ({selectedRequest.quantity})
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Condition</p>
                <p className="font-medium text-gray-900">{selectedRequest.condition}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Preferred Date</p>
                <p className="font-medium text-gray-900">
                  {new Date(selectedRequest.preferredDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500">Pickup Address</p>
              <p className="font-medium text-gray-900">
                {selectedRequest.pickupAddress}, {selectedRequest.city} - {selectedRequest.pinCode}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Collection Centre</p>
              <p className="font-medium text-gray-900">
                {selectedRequest.centreId?.centreName} ({selectedRequest.centreId?.centreId})
              </p>
            </div>
            {selectedRequest.description && (
              <div>
                <p className="text-xs text-gray-500">Description</p>
                <p className="text-gray-700">{selectedRequest.description}</p>
              </div>
            )}
            {selectedRequest.remarks && (
              <div>
                <p className="text-xs text-gray-500">Latest Remarks</p>
                <p className="text-gray-700 bg-emerald-50 border border-emerald-100 rounded-lg p-2.5">
                  {selectedRequest.remarks}
                </p>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Link
                to={`/citizen/track/${selectedRequest._id}`}
                className="btn-primary"
                onClick={() => setSelectedRequest(null)}
              >
                View Full Timeline
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
