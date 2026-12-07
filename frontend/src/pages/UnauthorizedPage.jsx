import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { getDashboardHomeByRole, useAuth } from '../context/AuthContext';

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="card max-w-md w-full p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Access Restricted</h1>
          <p className="text-sm text-gray-600">
            Your current account role does not have permission to view this dashboard or page.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/" className="btn-secondary">
              Go Home
            </Link>
            {user && (
              <Link to={getDashboardHomeByRole(user.role)} className="btn-primary">
                My Dashboard
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
