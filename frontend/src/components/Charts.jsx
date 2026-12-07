import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

const PIE_COLORS = [
  '#f59e0b', // Pending
  '#0284c7', // Accepted
  '#ef4444', // Rejected
  '#6366f1', // Pickup Scheduled
  '#14b8a6', // Collected
  '#16a34a', // Completed
  '#64748b', // Cancelled
];

export function MonthlyCollectionChart({ data = [] }) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Monthly E-Waste Collection Statistics</h3>
        <p className="text-xs text-gray-500">Requests submitted vs completed collections &amp; items recycled</p>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorItems" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="totalRequests"
              name="Total Requests"
              stroke="#0284c7"
              fillOpacity={1}
              fill="url(#colorReq)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="itemsCollected"
              name="Items Collected"
              stroke="#16a34a"
              fillOpacity={1}
              fill="url(#colorItems)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({ data = [] }) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Requests by Electronic Item Category</h3>
        <p className="text-xs text-gray-500">Request count and total unit quantity per category</p>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" name="Requests" fill="#16a34a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="totalQuantity" name="Total Items" fill="#334155" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatusDistributionChart({ data = [] }) {
  const nonZero = data.filter((d) => d.count > 0);

  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Collection Request Status Distribution</h3>
        <p className="text-xs text-gray-500">Live breakdown across all workflow stages</p>
      </div>
      {nonZero.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-gray-400">
          No request data available yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                label={({ status, count }) => `${status} (${count})`}
              >
                {nonZero.map((entry, idx) => (
                  <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
