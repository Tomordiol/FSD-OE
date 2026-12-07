import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Smartphone,
  Laptop,
  Monitor,
  Tv,
  BatteryCharging,
  Printer,
  Refrigerator,
  Cpu,
  ShieldCheck,
  Truck,
  Recycle,
  Leaf,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { centreService } from '../services/centreService';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { name: 'Mobile', desc: 'Smartphones, feature phones & chargers', icon: Smartphone },
  { name: 'Laptop', desc: 'Notebooks, adapters & ultrabooks', icon: Laptop },
  { name: 'Desktop', desc: 'CPUs, monitors, keyboards & mice', icon: Monitor },
  { name: 'Television', desc: 'LED, LCD, plasma & CRT TVs', icon: Tv },
  { name: 'Battery', desc: 'Li-ion, UPS & rechargeable cells', icon: BatteryCharging },
  { name: 'Printer', desc: 'Inkjet, laser printers & scanners', icon: Printer },
  { name: 'Refrigerator', desc: 'Domestic fridges & cooling units', icon: Refrigerator },
  { name: 'Other', desc: 'Routers, cables, audio & small gadgets', icon: Cpu },
];

const STEPS = [
  {
    step: '01',
    title: 'Register & Choose a Centre',
    desc: 'Create a free citizen account and locate an authorized e-waste collection centre in your city or PIN code.',
    icon: MapPin,
  },
  {
    step: '02',
    title: 'Submit Pickup Request',
    desc: 'Enter item type, condition, quantity, and preferred pickup date in under a minute.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Verified Collection',
    desc: 'Centre staff accept your request, schedule a pickup slot, and collect your electronics safely.',
    icon: Truck,
  },
  {
    step: '04',
    title: 'Responsible Recycling',
    desc: 'Track status in real time until your items are certified recycled and logged permanently.',
    icon: Recycle,
  },
];

export function HomePage() {
  const [centres, setCentres] = useState([]);
  const [loadingCentres, setLoadingCentres] = useState(true);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const fetchActiveCentres = async () => {
      try {
        const data = await centreService.getCentres({ status: 'Active' });
        setCentres((data.centres || []).slice(0, 3));
      } catch {
        setCentres([]);
      } finally {
        setLoadingCentres(false);
      }
    };
    fetchActiveCentres();
  }, []);

  const ctaTarget =
    isAuthenticated && user?.role === 'citizen'
      ? '/citizen/create-request'
      : '/register';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                <Leaf className="w-4 h-4" />
                Smart E-Waste Collection Management Platform
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Recycle Responsibly.{' '}
                <span className="text-emerald-400">Build a Greener Future.</span>
              </h1>
              <p className="text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed">
                E-Waste Connect bridges citizens with authorized electronic waste collection
                centres. Schedule doorstep pickups, track every stage of disposal, and prevent
                toxic heavy metals from polluting our soil and water.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to={ctaTarget} className="btn-primary px-6 py-3 text-base">
                  Request E-Waste Pickup
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/centres"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-500/60 bg-white/5 px-6 py-3 text-base font-semibold text-white hover:bg-white/10 transition"
                >
                  Find Collection Centres
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-6 space-y-4">
                <h2 className="text-base font-bold text-emerald-300 uppercase tracking-wider">
                  Why Responsible E-Waste Disposal Matters
                </h2>
                <div className="space-y-3 text-sm text-gray-200">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p>Prevents lead, mercury, and cadmium from leaching into groundwater.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p>Recovers valuable copper, gold, lithium, and rare earth metals.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p>Ensures end-to-end digital tracking from citizen request to certified record.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How It Works</h2>
            <p className="mt-2 text-sm sm:text-base text-gray-600">
              A transparent, four-step workflow designed for citizens and authorized recycling centres.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card p-6 relative">
                  <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    Step {item.step}
                  </span>
                  <div className="mt-4 w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Accepted E-Waste Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Accepted E-Waste Categories
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600">
                Submit working, partially working, damaged, or non-working electronic items.
              </p>
            </div>
            <Link to="/centres" className="text-sm font-semibold text-emerald-700 hover:underline">
              Check centre category support →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.name}
                  className="card p-5 hover:border-emerald-300 hover:shadow-md transition"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-3 text-sm sm:text-base font-bold text-slate-900">{cat.name}</h3>
                  <p className="mt-1 text-xs text-gray-500">{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Registered Collection Centres */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Registered Collection Centres
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600">
                Authorized facilities ready to accept and recycle your electronic waste.
              </p>
            </div>
            <Link to="/centres" className="btn-secondary">
              View All Centres
            </Link>
          </div>

          {loadingCentres ? (
            <LoadingSpinner label="Loading authorized collection centres..." />
          ) : centres.length === 0 ? (
            <div className="card p-8 text-center text-sm text-gray-500">
              Start the backend server and run the database seeder to preview live collection centres.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {centres.map((centre) => (
                <div key={centre._id} className="card p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono text-emerald-700 font-semibold">
                          {centre.centreId}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">
                          {centre.centreName}
                        </h3>
                      </div>
                      <StatusBadge status={centre.status} />
                    </div>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <p className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {centre.address}, {centre.city} - {centre.pinCode}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{centre.operatingHours}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{centre.contactNumber}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {centre.acceptedCategories?.map((cat) => (
                        <span
                          key={cat}
                          className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-medium"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    to={`/citizen/create-request?centreId=${centre._id}`}
                    className="btn-primary w-full text-xs"
                  >
                    Schedule Pickup at This Centre
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Environmental Awareness Section */}
      <section className="py-16 bg-emerald-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold">
                Turning Electronic Waste into Circular Value
              </h2>
              <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
                Discarded electronics represent one of the fastest-growing waste streams worldwide.
                Informal burning and landfill dumping release hazardous toxins while wasting
                recoverable metals and plastics.
              </p>
              <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
                By submitting your devices through E-Waste Connect, every pickup is routed to an
                authorized facility and permanently documented for full accountability.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
                <p className="text-3xl font-extrabold text-emerald-300">100%</p>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100">
                  Authorized &amp; tracked collection centres
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
                <p className="text-3xl font-extrabold text-emerald-300">8+</p>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100">
                  Dedicated e-waste hardware categories
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
                <p className="text-3xl font-extrabold text-emerald-300">7 Stages</p>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100">
                  Real-time request status transparency
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-5">
                <p className="text-3xl font-extrabold text-emerald-300">Zero</p>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100">
                  Landfill dumping with certified partners
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
