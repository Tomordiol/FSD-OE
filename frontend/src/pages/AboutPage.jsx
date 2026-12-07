import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ShieldCheck, Recycle, Users, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
            <Leaf className="w-4 h-4" />
            About E-Waste Connect
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Bridging Citizens &amp; Certified E-Waste Recyclers
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-sm sm:text-base">
            Recycle Responsibly. Build a Greener Future. Our platform digitizes e-waste collection
            workflows from doorstep pickup requests to permanent recycling audit records.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Recycle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">The Problem</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Millions of obsolete phones, laptops, batteries, and appliances end up in household
              trash or informal scrap yards due to lack of accessible, verified disposal channels.
            </p>
          </div>
          <div className="card p-6 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Our Solution</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              E-Waste Connect provides a unified role-based platform where citizens request pickups,
              collection centre staff coordinate logistics, and administrators monitor compliance.
            </p>
          </div>
          <div className="card p-6 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Accountability</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Every status transition is logged with timestamps and staff attribution, culminating
              in an immutable collection record upon completion.
            </p>
          </div>
        </div>

        <div className="card p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-emerald-50 border-emerald-200">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Ready to recycle old electronics?</h3>
            <p className="text-sm text-gray-600 mt-1">
              Explore authorized centres near your PIN code or register to schedule your first pickup.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/centres" className="btn-secondary">
              Browse Centres
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
