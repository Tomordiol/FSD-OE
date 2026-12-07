import React, { useEffect, useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { staffService } from '../../services/staffService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export function StaffRecordsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadRecords = async () => {
      try {
        const res = await staffService.getRecords();
        setRecords(res.records || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load collection records.'));
      } finally {
        setLoading(false);
      }
    };
    loadRecords();
  }, [toast]);

  return (
    <DashboardLayout
      title="Centre Collection Records"
      subtitle="Permanent audit trail of all completed e-waste collections at your facility"
    >
      {loading ? (
        <LoadingSpinner label="Loading collection records..." />
      ) : records.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No Completed Collection Records"
          description="Completed requests automatically generate permanent collection records here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3.5">Record ID</th>
                  <th className="px-5 py-3.5">Request ID</th>
                  <th className="px-5 py-3.5">Citizen</th>
                  <th className="px-5 py-3.5">Item</th>
                  <th className="px-5 py-3.5">Qty</th>
                  <th className="px-5 py-3.5">Collected</th>
                  <th className="px-5 py-3.5">Completed</th>
                  <th className="px-5 py-3.5">Handled By</th>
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
                      <p className="font-semibold text-gray-900">{rec.citizenId?.name}</p>
                      <p className="text-xs text-gray-500">{rec.citizenId?.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {rec.itemName || rec.requestId?.itemName || rec.itemType}
                      </p>
                      <p className="text-xs text-gray-500">{rec.itemType}</p>
                    </td>
                    <td className="px-5 py-4 font-semibold">{rec.quantity}</td>
                    <td className="px-5 py-4 text-gray-600">
                      {new Date(rec.collectionDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {new Date(rec.completionDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-gray-700">{rec.staffId?.name}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={rec.finalStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
