import React from 'react';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-50 text-sky-800 border-sky-200',
  Rejected: 'bg-red-50 text-red-800 border-red-200',
  'Pickup Scheduled': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Collected: 'bg-teal-50 text-teal-800 border-teal-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-gray-100 text-gray-700 border-gray-300',
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Inactive: 'bg-gray-100 text-gray-600 border-gray-300',
  admin: 'bg-purple-50 text-purple-800 border-purple-200',
  staff: 'bg-blue-50 text-blue-800 border-blue-200',
  citizen: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function StatusBadge({ status }) {
  const classes = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
}
