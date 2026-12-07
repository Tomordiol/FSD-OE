import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Phone } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { RequestTimeline } from '../../components/RequestTimeline';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { citizenService } from '../../services/citizenService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const PROGRESS_STAGES = ['Pending', 'Accepted', 'Pickup Scheduled', 'Collected', 'Completed'];

export function TrackRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [allRequests, setAllRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [detail, setDetail] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const loadList = async () => {
      try {
        const res = await citizenService.getRequests();
        const list = res.requests || [];
        setAllRequests(list);
        if (!id && list.length > 0) {
          setSelectedId(list[0]._id);
        } else if (id) {
          setSelectedId(id);
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load requests.'));
      } finally {
        setLoadingList(false);
      }
    };
    loadList();
  }, [id, toast]);

  useEffect(() => {
    if (!selectedId) return;
    const loadDetail = async () => {
      setLoadingDetail(true);
      try {
        const res = await citizenService.getRequestById(selectedId);
        setDetail(res);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to fetch tracking details.'));
        setDetail(null);
      } finally {
        setLoadingDetail(false);
      }
    };
    loadDetail();
  }, [selectedId, toast]);

  const handleSelectChange = (e) => {
    const nextId = e.target.value;
    setSelectedId(nextId);
    navigate(`/citizen/track/${nextId}`);
  };

  const request = detail?.request;
  const activeStageIndex = request ? PROGRESS_STAGES.indexOf(request.status) : -1;

  return (
    <DashboardLayout
      title="Track Request"
      subtitle="Follow real-time progress and staff remarks for your e-waste pickup"
    >
      {loadingList ? (
        <LoadingSpinner label="Loading your requests..." />
      ) : allRequests.length === 0 ? (
        <EmptyState
          title="No Requests to Track"
          description="Submit an e-waste collection request first to view live tracking."
        />
      ) : (
        <div className="space-y-6">
          <div className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="text-sm font-semibold text-gray-700">Select Request to Track:</label>
            <select
              value={selectedId}
              onChange={handleSelectChange}
              className="input-field sm:max-w-md"
            >
              {allRequests.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.requestId} — {r.itemName} ({r.status})
                </option>
              ))}
            </select>
          </div>

          {loadingDetail ? (
            <LoadingSpinner label="Loading tracking timeline..." />
          ) : (
            request && (
              <div className="space-y-6">
                {/* Summary + Progress Stepper */}
                <div className="card p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono font-semibold text-emerald-700">
                        {request.requestId}
                      </p>
                      <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                        {request.itemName} ({request.itemType} × {request.quantity})
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Condition: {request.condition} • Preferred Date:{' '}
                        {new Date(request.preferredDate).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={request.status} />
                  </div>

                  {!['Rejected', 'Cancelled'].includes(request.status) && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                      {PROGRESS_STAGES.map((stage, idx) => {
                        const completed = activeStageIndex >= idx;
                        return (
                          <div
                            key={stage}
                            className={`rounded-xl border p-3 text-center transition ${
                              completed
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                : 'bg-gray-50 border-gray-200 text-gray-400'
                            }`}
                          >
                            <CheckCircle2
                              className={`w-5 h-5 mx-auto mb-1 ${
                                completed ? 'text-emerald-600' : 'text-gray-300'
                              }`}
                            />
                            <p className="text-xs font-semibold">{stage}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase text-gray-500">Pickup Address</p>
                      <p className="flex items-start gap-2 text-gray-800">
                        <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {request.pickupAddress}, {request.city} - {request.pinCode}
                        </span>
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase text-gray-500">
                        Assigned Collection Centre
                      </p>
                      <p className="font-semibold text-gray-900">{request.centreId?.centreName}</p>
                      <p className="flex items-center gap-1.5 text-xs text-gray-600">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        {request.centreId?.contactNumber} • {request.centreId?.operatingHours}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="card p-6">
                  <h3 className="text-base font-bold text-slate-900 mb-5">
                    Status Update History
                  </h3>
                  <RequestTimeline history={detail?.statusHistory || []} />
                </div>
              </div>
            )
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
