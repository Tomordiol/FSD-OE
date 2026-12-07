import React from 'react';
import { Clock, UserCheck } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function RequestTimeline({ history = [] }) {
  if (!history.length) {
    return <p className="text-sm text-gray-500">No status history recorded yet.</p>;
  }

  return (
    <ol className="relative border-l-2 border-emerald-200 ml-3 space-y-6">
      {history.map((entry, idx) => (
        <li key={entry._id || idx} className="ml-6">
          <span className="absolute -left-2.5 flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 ring-4 ring-white text-white text-[10px] font-bold">
            {idx + 1}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={entry.newStatus} />
            {entry.previousStatus && (
              <span className="text-xs text-gray-400">from {entry.previousStatus}</span>
            )}
            <span className="text-xs text-gray-500 flex items-center gap-1 ml-auto">
              <Clock className="w-3.5 h-3.5" />
              {new Date(entry.timestamp).toLocaleString()}
            </span>
          </div>
          {entry.remarks && (
            <p className="mt-1.5 text-sm text-gray-700 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
              {entry.remarks}
            </p>
          )}
          {entry.updatedBy && (
            <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              Updated by {entry.updatedBy.name} ({entry.updatedBy.role})
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
