import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, User, MapPin, Package, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { RequestTimeline } from '../../components/RequestTimeline';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { staffService } from '../../services/staffService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const NEXT_STATUS_BY_CURRENT = {
  Accepted: ['Pickup Scheduled', 'Collected'],
  'Pickup Scheduled': ['Collected'],
  Collected: ['Completed'],
};

export function RequestDetailsPage() {
  const { id } = useParams();
  const toast = useToast();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await staffService.getRequestById(id);
      setDetail(res);
      const nextOpts = NEXT_STATUS_BY_CURRENT[res.request?.status] || [];
      setNextStatus(nextOpts[0] || '');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load request details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAccept = async () => {
    setSubmitting(true);
    try {
      await staffService.acceptRequest(id, remarks || 'Request accepted by staff.');
      toast.success('Request accepted!');
      setRemarks('');
      await loadDetail();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to accept request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!remarks.trim()) {
      toast.error('Please enter rejection remarks before rejecting.');
      return;
    }
    setSubmitting(true);
    try {
      await staffService.rejectRequest(id, remarks);
      toast.success('Request rejected.');
      setRemarks('');
      await loadDetail();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to reject request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!nextStatus) return;
    setSubmitting(true);
    try {
      await staffService.updateRequestStatus(id, nextStatus, remarks);
      toast.success(`Request updated to '${nextStatus}'.`);
      setRemarks('');
      await loadDetail();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status.'));
    } finally {
      setSubmitting(false);
    }
  };

  const request = detail?.request;
  const nextOptions = request ? NEXT_STATUS_BY_CURRENT[request.status] || [] : [];

  return (
    <DashboardLayout
      title="Request Details & Workflow"
      subtitle="Inspect citizen & item information and advance collection status"
    >
      {loading ? (
        <LoadingSpinner label="Loading request details..." />
      ) : !request ? (
        <div className="card p-8 text-center">
          <p className="text-gray-600">Request could not be loaded.</p>
          <Link to="/staff/requests" className="btn-primary mt-4 inline-flex">
            Back to Incoming Requests
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <Link
              to="/staff/requests"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Incoming Requests
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 cols: Request & Citizen info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="card p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono font-semibold text-emerald-700">
                      {request.requestId}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                      {request.itemName}
                    </h2>
                  </div>
                  <StatusBadge status={request.status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100 text-sm">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-gray-500 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-emerald-600" />
                      E-Waste Item Info
                    </p>
                    <p>
                      <span className="text-gray-500">Category:</span>{' '}
                      <strong>{request.itemType}</strong>
                    </p>
                    <p>
                      <span className="text-gray-500">Quantity:</span>{' '}
                      <strong>{request.quantity}</strong>
                    </p>
                    <p>
                      <span className="text-gray-500">Condition:</span>{' '}
                      <strong>{request.condition}</strong>
                    </p>
                    <p>
                      <span className="text-gray-500">Preferred Date:</span>{' '}
                      <strong>{new Date(request.preferredDate).toLocaleDateString()}</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-gray-500 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-emerald-600" />
                      Citizen Details
                    </p>
                    <p className="font-semibold text-slate-900">{request.citizenId?.name}</p>
                    <p className="text-gray-600">{request.citizenId?.email}</p>
                    <p className="text-gray-600">{request.citizenId?.phone}</p>
                    <p className="flex items-start gap-1.5 text-gray-600">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        {request.pickupAddress}, {request.city} - {request.pinCode}
                      </span>
                    </p>
                  </div>
                </div>

                {request.description && (
                  <div className="bg-gray-50 rounded-xl p-3.5 text-sm">
                    <p className="text-xs font-semibold text-gray-500 mb-1">Citizen Notes</p>
                    <p className="text-gray-700">{request.description}</p>
                  </div>
                )}
              </div>

              <div className="card p-6">
                <h3 className="text-base font-bold text-slate-900 mb-5">Status Update History</h3>
                <RequestTimeline history={detail?.statusHistory || []} />
              </div>
            </div>

            {/* Right col: Staff Workflow Action Panel */}
            <div className="space-y-6">
              <div className="card p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900">Staff Actions</h3>

                {request.status === 'Pending' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Remarks (Required for rejection)
                      </label>
                      <textarea
                        rows={3}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Add verification or rejection remarks..."
                        className="input-field"
                      />
                    </div>
                    <button
                      onClick={handleAccept}
                      disabled={submitting}
                      className="btn-primary w-full"
                    >
                      Accept Request
                    </button>
                    <button
                      onClick={handleReject}
                      disabled={submitting}
                      className="btn-danger w-full"
                    >
                      Reject Request
                    </button>
                  </div>
                )}

                {nextOptions.length > 0 && (
                  <form onSubmit={handleStatusUpdate} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Next Workflow Status
                      </label>
                      <select
                        value={nextStatus}
                        onChange={(e) => setNextStatus(e.target.value)}
                        className="input-field"
                      >
                        {nextOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Collection Remarks
                      </label>
                      <textarea
                        rows={3}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="e.g., Pickup vehicle scheduled for 2 PM / Recycled safely..."
                        className="input-field"
                      />
                    </div>
                    <button type="submit" disabled={submitting} className="btn-primary w-full">
                      {submitting ? 'Updating...' : `Mark as ${nextStatus}`}
                    </button>
                  </form>
                )}

                {['Completed', 'Rejected', 'Cancelled'].includes(request.status) && (
                  <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-sm text-gray-600 flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900">
                        Workflow Finalized ({request.status})
                      </p>
                      <p className="text-xs mt-1">
                        {detail?.collectionRecord
                          ? `Permanent Record ID: ${detail.collectionRecord.recordId}`
                          : 'No further status transitions are permitted.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
