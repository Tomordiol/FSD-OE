import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, LogIn, Shield } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { getDashboardHomeByRole, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

const DEMO_ACCOUNTS = [
  { label: 'Citizen Demo', email: 'citizen1@ewasteconnect.in', password: 'Citizen@1234', role: 'Citizen' },
  { label: 'Staff Demo', email: 'staff1@ewasteconnect.in', password: 'Staff@1234', role: 'Staff' },
  { label: 'Admin Demo', email: 'admin@ewasteconnect.in', password: 'Admin@1234', role: 'Admin' },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from?.pathname || getDashboardHomeByRole(user.role);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const msg = getErrorMessage(error, 'Login failed. Check your credentials.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demo) => {
    setEmail(demo.email);
    setPassword(demo.password);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full space-y-6">
          <div className="card p-7 sm:p-8">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                <LogIn className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">Sign In to E-Waste Connect</h1>
              <p className="text-sm text-gray-500 mt-1">
                Access your Citizen, Collection Staff, or Admin dashboard
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              New citizen?{' '}
              <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          {/* Demo Accounts Quick-Fill */}
          <div className="card p-5 bg-slate-900 text-white border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
              <Shield className="w-4 h-4" />
              Lab Evaluation Demo Credentials
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => fillDemo(demo)}
                  className="rounded-lg bg-slate-800 hover:bg-emerald-700 px-2.5 py-2 text-xs font-semibold text-gray-100 transition text-center"
                >
                  {demo.label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] text-gray-400">
              Click a role above to auto-fill seeded demo credentials, then click Sign In.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
