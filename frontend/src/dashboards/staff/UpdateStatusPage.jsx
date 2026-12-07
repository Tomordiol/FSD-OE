import React, { useEffect, useState } from 'react';
import { CheckSquare } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { staffService } from '../../services/staffService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const ACTIVE_WORKFLOW_STATUSES = ['Accepted', 'Pickup Scheduled', 'Collected'];

const NEXT_STATUS_BY_CURRENT = {
  Accepted: ['Pickup Scheduled', 'Collected'],
  'Pickup Scheduled': ['Collected'],
  Collected: ['Completed'],
};

export function UpdateStatusPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const loadActiveRequests = async () => {
    setLoading(true);
    try {
      const res = await staffService.getRequests();
      const active = (res.requests || []).filter((r) =>
        ACTIVE_WORKFLOW_STATUSES.includes(r.status)
      );
      setRequests(active);
      if (active.length > 0) {
        const first = active[0];
        setSelectedId(first._id);
        setNextStatus((NEXT_STATUS_BY_CURRENT[first.status] || [])[0] || '');
      } else {
        setSelectedId('');
        setNextStatus('');
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load active collections.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActiveRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRequest = requests.find((r) => r._id === selectedId);
  const allowedNext = selectedRequest ? NEXT_STATUS_BY_CURRENT[selectedRequest.status] || [] : [];

  const handleSelectRequest = (id) => {
    setSelectedId(id);
    const match = requests.find((r) => r._id === id);
    if (match) {
      setNextStatus((NEXT_STATUS_BY_CURRENT[match.status] || [])[0] || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest || !nextStatus) return;
    setSubmitting(true);
    try {
      await staffService.updateRequestStatus(selectedRequest._id, nextStatus, remarks);
      toast.success(`Request ${selectedRequest.requestId} moved to '${nextStatus}'.`);
      setRemarks('');
      await loadActiveRequests();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update collection status.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Update Collection Status"
      subtitle="Schedule pickups, mark items collected, and finalize completed recycling records"
    >
      {loading ? (
        <LoadingSpinner label="Loading active collection pipeline..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No Active Collections Pending Update"
          description="Accept pending requests from Incoming Requests first to schedule pickups and update collection status."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 card overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200">
              <h2 className="text-base font-bold text-slate-900">Active Collection Pipeline</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {requests.map((req) => (
                <button
                  key={req._id}
                  type="button"
                  onClick={() => handleSelectRequest(req._id)}
                  className={`w-full text-left px-5 py-4 flex items-center justify-between gap-3 transition ${
                    selectedId === req._id ? 'bg-emerald-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div>
                    <p className="text-xs font-mono font-semibold text-emerald-700">
                      {req.requestId}
                    </p>
                    <p className="font-semibold text-slate-900 text-sm">
                      {req.itemName} ({req.itemType} × {req.quantity})
                    </p>
                    <p className="text-xs text-gray-500">
                      {req.citizenId?.name} • {req.pickupAddress}, {req.city}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedRequest && (
              <div className="card p-6 space-y-4">
                <div>
                  <p className="text-xs font-mono text-emerald-700 font-semibold">
                    {selectedRequest.requestId}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {selectedRequest.itemName}
                  </h3>
                  <div className="mt-2">
                    <StatusBadge status={selectedRequest.status} />
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Transition To Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="input-field"
                    >
                      {allowedNext.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Collection Remarks
                    </label>
                    <textarea
                      rows={3}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Pickup slot, van number, condition notes, or recycling confirmation..."
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Updating...' : `Update to ${nextStatus}`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
