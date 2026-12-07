import React, { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { citizenService } from '../../services/citizenService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function CollectionHistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await citizenService.getRequests();
        setRecords(res.records || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load collection history.'));
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [toast]);

  const totalItemsRecycled = records.reduce((sum, rec) => sum + (rec.quantity || 0), 0);

  return (
    <DashboardLayout
      title="Collection History"
      subtitle="Permanent verified records of your completed e-waste collections"
    >
      {loading ? (
        <LoadingSpinner label="Loading collection history..." />
      ) : records.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No Completed Collections Yet"
          description="Once your submitted requests are collected and marked Completed by centre staff, permanent recycling records appear here."
        />
      ) : (
        <div className="space-y-5">
          <div className="card p-5 bg-emerald-50 border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  {records.length} Certified Collection Record(s)
                </p>
                <p className="text-xs text-emerald-800">
                  Total electronic items responsibly recycled: <strong>{totalItemsRecycled}</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5">Record ID</th>
                    <th className="px-5 py-3.5">Request ID</th>
                    <th className="px-5 py-3.5">Item</th>
                    <th className="px-5 py-3.5">Qty</th>
                    <th className="px-5 py-3.5">Collection Centre</th>
                    <th className="px-5 py-3.5">Completed On</th>
                    <th className="px-5 py-3.5">Remarks</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {records.map((rec) => (
                    <tr key={rec._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-emerald-700">
                        {rec.recordId}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-gray-600">
                        {rec.requestId?.requestId || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {rec.itemName || rec.requestId?.itemName || rec.itemType}
                        </p>
                        <p className="text-xs text-gray-500">{rec.itemType}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-800">{rec.quantity}</td>
                      <td className="px-5 py-4 text-gray-700">
                        {rec.centreId?.centreName} ({rec.centreId?.city})
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {new Date(rec.completionDate).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-600 max-w-xs">
                        {rec.remarks || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={rec.finalStatus} />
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
