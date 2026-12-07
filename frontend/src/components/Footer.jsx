import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Recycle } from 'lucide-react';
import { LogoMark } from '../assets/LogoMark';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <LogoMark className="w-8 h-8" />
              <span className="text-lg font-bold text-white">E-Waste Connect</span>
            </div>
            <p className="text-sm text-emerald-400 font-medium">
              "Recycle Responsibly. Build a Greener Future."
            </p>
            <p className="text-sm text-gray-400 max-w-md leading-relaxed">
              Connecting environmentally conscious citizens with authorized electronic waste
              collection centres for safe pickup, certified recycling, and transparent tracking.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-400 transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/centres" className="hover:text-emerald-400 transition">
                  Collection Centres
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-emerald-400 transition">
                  Citizen Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Contact Us
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Koramangala 4th Block, Bengaluru 560034</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 80 4123 8900</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>support@ewasteconnect.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p className="flex items-center gap-1.5">
            <Recycle className="w-4 h-4 text-emerald-500" />
            © {new Date().getFullYear()} E-Waste Connect Platform. All rights reserved.
          </p>
          <p>Authorized E-Waste Recycling &amp; Collection Management</p>
        </div>
      </div>
    </footer>
  );
}
