import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Phone, Mail, Clock, Filter, Building2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { centreService } from '../services/centreService';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

const CATEGORIES = [
  'all',
  'Mobile',
  'Laptop',
  'Desktop',
  'Television',
  'Battery',
  'Printer',
  'Refrigerator',
  'Other',
];

export function CollectionCentresPage() {
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('Active');
  const toast = useToast();

  const fetchCentres = async (overrides = {}) => {
    setLoading(true);
    try {
      const params = {
        search: (overrides.searchTerm ?? searchTerm) || undefined,
        category: (overrides.category ?? category) !== 'all' ? (overrides.category ?? category) : undefined,
        status: (overrides.statusFilter ?? statusFilter) !== 'all' ? (overrides.statusFilter ?? statusFilter) : 'all',
      };
      const data = await centreService.getCentres(params);
      setCentres(data.centres || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load collection centres.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCentres();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCentres();
  };

  const handleReset = () => {
    setSearchTerm('');
    setCategory('all');
    setStatusFilter('Active');
    fetchCentres({ searchTerm: '', category: 'all', statusFilter: 'Active' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="bg-slate-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Authorized Collection Centres</h1>
          <p className="mt-1.5 text-sm text-gray-300">
            Search by city, PIN code, or accepted e-waste category to find your nearest drop-off and pickup hub.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search & Filters */}
        <form onSubmit={handleSearchSubmit} className="card p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Search by City, PIN Code, or Centre Name
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="e.g., Bengaluru, 560058, Mumbai..."
                  className="input-field pl-9"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Accepted E-Waste Category
              </label>
              <div className="relative">
                <Filter className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field pl-9"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Centre Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="Active">Active Only</option>
                <option value="all">All Centres</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="btn-primary flex-1">
                Search
              </button>
              <button type="button" onClick={handleReset} className="btn-secondary">
                Reset
              </button>
            </div>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <LoadingSpinner label="Searching collection centres..." />
        ) : centres.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No Collection Centres Found"
            description="Try adjusting your city, PIN code, or e-waste category filter."
            action={
              <button onClick={handleReset} className="btn-primary">
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {centres.map((centre) => (
              <div key={centre._id} className="card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono font-semibold text-emerald-700">
                        {centre.centreId}
                      </p>
                      <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                        {centre.centreName}
                      </h2>
                    </div>
                    <StatusBadge status={centre.status} />
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        {centre.address}, {centre.city} - {centre.pinCode}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{centre.contactNumber}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{centre.email}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{centre.operatingHours}</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Accepted Categories
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {centre.acceptedCategories?.map((cat) => (
                        <span
                          key={cat}
                          className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-medium"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {centre.status === 'Active' ? (
                  <Link
                    to={`/citizen/create-request?centreId=${centre._id}`}
                    className="btn-primary w-full"
                  >
                    Select Centre &amp; Request Pickup
                  </Link>
                ) : (
                  <button
                    disabled
                    className="btn-secondary w-full opacity-60 cursor-not-allowed"
                  >
                    Centre Currently Inactive
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
