import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  SearchCheck,
  History,
  UserCircle,
  Inbox,
  CheckSquare,
  FileCheck2,
  Users,
  Building2,
  BarChart3,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { LogoMark } from '../assets/LogoMark';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from './StatusBadge';

const NAV_BY_ROLE = {
  citizen: [
    { to: '/citizen/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/citizen/create-request', label: 'Create Request', icon: PlusCircle },
    { to: '/citizen/requests', label: 'My Requests', icon: ClipboardList },
    { to: '/citizen/track', label: 'Track Request', icon: SearchCheck },
    { to: '/citizen/history', label: 'Collection History', icon: History },
    { to: '/citizen/profile', label: 'My Profile', icon: UserCircle },
  ],
  staff: [
    { to: '/staff/dashboard', label: 'Staff Dashboard', icon: LayoutDashboard },
    { to: '/staff/requests', label: 'Incoming Requests', icon: Inbox },
    { to: '/staff/update-status', label: 'Update Status', icon: CheckSquare },
    { to: '/staff/records', label: 'Collection Records', icon: FileCheck2 },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/citizens', label: 'Manage Citizens', icon: Users },
    { to: '/admin/staff', label: 'Manage Staff', icon: UserCircle },
    { to: '/admin/centres', label: 'Collection Centres', icon: Building2 },
    { to: '/admin/requests', label: 'Manage Requests', icon: ClipboardList },
    { to: '/admin/records', label: 'Collection Records', icon: FileCheck2 },
    { to: '/admin/statistics', label: 'Statistics & Reports', icon: BarChart3 },
  ],
};

export function DashboardLayout({ title, subtitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNavLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-slate-900 text-white shrink-0">
        <div className="px-5 py-5 border-b border-slate-800 flex items-center gap-2.5">
          <LogoMark className="w-8 h-8" />
          <div>
            <p className="text-sm font-bold text-white leading-tight">E-Waste Connect</p>
            <p className="text-[11px] text-emerald-400 capitalize">{user?.role} Portal</p>
          </div>
        </div>

        {renderNavLinks()}

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="bg-slate-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <StatusBadge status={user?.role} />
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
            {user?.assignedCentre && (
              <p className="text-[11px] text-emerald-400 mt-1.5 truncate">
                Centre: {user.assignedCentre.centreName}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-medium text-gray-200 transition"
            >
              <Home className="w-3.5 h-3.5" />
              Public Site
            </Link>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 px-3 py-2 text-xs font-medium text-white transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-slate-900 text-white flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LogoMark className="w-8 h-8" />
                <span className="font-bold text-sm">E-Waste Connect</span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks()}
            <div className="p-4 border-t border-slate-800">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-red-600 py-2 text-sm font-medium text-white"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-gray-500 truncate">{subtitle}</p>}
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <Link to="/centres" className="text-xs font-medium text-emerald-700 hover:underline">
              Browse Centres
            </Link>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-500">
              Signed in as <strong className="text-gray-800">{user?.name}</strong>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
