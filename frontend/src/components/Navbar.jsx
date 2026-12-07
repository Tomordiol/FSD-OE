import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { LogoMark } from '../assets/LogoMark';
import { getDashboardHomeByRole, useAuth } from '../context/AuthContext';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-emerald-700 font-semibold' : 'text-gray-600 hover:text-emerald-700'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark className="w-9 h-9" />
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                E-Waste <span className="text-emerald-600">Connect</span>
              </span>
              <p className="hidden sm:block text-[10px] font-medium text-gray-500 -mt-0.5">
                Recycle Responsibly. Build a Greener Future.
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/centres" className={navLinkClass}>
              Collection Centres
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardHomeByRole(user.role)}
                  className="btn-primary py-2 text-xs sm:text-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard ({user.role})
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn-secondary py-2 text-xs sm:text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary py-2">
                  Login
                </Link>
                <Link to="/register" className="btn-primary py-2">
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/centres" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Collection Centres
            </NavLink>
          </div>
          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardHomeByRole(user.role)}
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary w-full"
                >
                  Go to Dashboard
                </Link>
                <button onClick={handleLogout} className="btn-secondary w-full">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary w-full">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary w-full">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
