import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="card max-w-md w-full p-8 text-center space-y-4">
          <p className="text-5xl font-extrabold text-emerald-600">404</p>
          <h1 className="text-xl font-bold text-slate-900">Page Not Found</h1>
          <p className="text-sm text-gray-600">
            The page you are looking for does not exist or has been moved.
          </p>
          <Link to="/" className="btn-primary inline-flex">
            Return to Home
          </Link>
        </div>
      </main>
    </div>
  );
}
