import React, { useEffect, useState } from 'react';
import { PlusCircle, Edit3, Trash2, MapPin, Phone } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { centreService } from '../../services/centreService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const ALL_CATEGORIES = [
  'Mobile',
  'Laptop',
  'Desktop',
  'Television',
  'Battery',
  'Printer',
  'Refrigerator',
  'Other',
];

const INITIAL_CENTRE = {
  centreName: '',
  centreId: '',
  address: '',
  city: '',
  pinCode: '',
  contactNumber: '',
  email: '',
  operatingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
  acceptedCategories: ['Mobile', 'Laptop', 'Battery'],
  status: 'Active',
};

export function ManageCentresPage() {
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCentre, setEditingCentre] = useState(null);
  const [formData, setFormData] = useState(INITIAL_CENTRE);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const fetchCentres = async () => {
    setLoading(true);
    try {
      const res = await centreService.getCentres({ status: 'all' });
      setCentres(res.centres || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load collection centres.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCentres();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreateModal = () => {
    setEditingCentre(null);
    setFormData(INITIAL_CENTRE);
    setModalOpen(true);
  };

  const openEditModal = (centre) => {
    setEditingCentre(centre);
    setFormData({
      centreName: centre.centreName,
      centreId: centre.centreId,
      address: centre.address,
      city: centre.city,
      pinCode: centre.pinCode,
      contactNumber: centre.contactNumber,
      email: centre.email,
      operatingHours: centre.operatingHours,
      acceptedCategories: centre.acceptedCategories || [],
      status: centre.status,
    });
    setModalOpen(true);
  };

  const toggleCategory = (cat) => {
    setFormData((prev) => {
      const exists = prev.acceptedCategories.includes(cat);
      return {
        ...prev,
        acceptedCategories: exists
          ? prev.acceptedCategories.filter((c) => c !== cat)
          : [...prev.acceptedCategories, cat],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.acceptedCategories.length === 0) {
      toast.error('Please select at least one accepted e-waste category.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = { ...formData };
      if (!payload.centreId) delete payload.centreId;

      if (editingCentre) {
        await centreService.updateCentre(editingCentre._id, payload);
        toast.success('Collection centre updated successfully.');
      } else {
        await centreService.createCentre(payload);
        toast.success('New collection centre added.');
      }
      setModalOpen(false);
      fetchCentres();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save collection centre.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (centre) => {
    if (
      !window.confirm(
        `Delete or deactivate '${centre.centreName}'? Centres with existing requests will be deactivated automatically.`
      )
    ) {
      return;
    }
    try {
      const res = await centreService.deleteCentre(centre._id);
      toast.success(res.message);
      fetchCentres();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete collection centre.'));
    }
  };

  return (
    <DashboardLayout
      title="Manage Collection Centres"
      subtitle="Add, edit, activate, deactivate, or remove authorized e-waste facilities"
    >
      <div className="space-y-5">
        <div className="flex justify-end">
          <button onClick={openCreateModal} className="btn-primary">
            <PlusCircle className="w-4 h-4" />
            Add Collection Centre
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading collection centres..." />
        ) : centres.length === 0 ? (
          <EmptyState
            title="No Collection Centres"
            description="Add your first authorized e-waste collection centre."
            action={
              <button onClick={openCreateModal} className="btn-primary">
                Add Centre
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {centres.map((centre) => (
              <div key={centre._id} className="card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono font-semibold text-emerald-700">
                        {centre.centreId}
                      </p>
                      <h3 className="text-lg font-bold text-slate-900">{centre.centreName}</h3>
                    </div>
                    <StatusBadge status={centre.status} />
                  </div>

                  <div className="text-sm text-gray-600 space-y-1">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        {centre.address}, {centre.city} - {centre.pinCode}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        {centre.contactNumber} • {centre.email}
                      </span>
                    </p>
                    <p className="text-xs text-gray-500">Hours: {centre.operatingHours}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {centre.acceptedCategories?.map((cat) => (
                      <span
                        key={cat}
                        className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-medium"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => openEditModal(centre)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(centre)}
                    className="btn-danger py-1.5 px-3 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {centre.status === 'Active' ? 'Delete / Deactivate' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCentre ? 'Edit Collection Centre' : 'Add New Collection Centre'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Centre Name *</label>
              <input
                type="text"
                required
                value={formData.centreName}
                onChange={(e) => setFormData((p) => ({ ...p, centreName: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Centre ID (optional, auto-generated if empty)
              </label>
              <input
                type="text"
                value={formData.centreId}
                onChange={(e) => setFormData((p) => ({ ...p, centreId: e.target.value }))}
                placeholder="EWC-CTR-007"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code *</label>
              <input
                type="text"
                required
                pattern="\d{5,6}"
                value={formData.pinCode}
                onChange={(e) => setFormData((p) => ({ ...p, pinCode: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
                className="input-field"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact Number *
              </label>
              <input
                type="tel"
                required
                value={formData.contactNumber}
                onChange={(e) => setFormData((p) => ({ ...p, contactNumber: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Operating Hours *
            </label>
            <input
              type="text"
              required
              value={formData.operatingHours}
              onChange={(e) => setFormData((p) => ({ ...p, operatingHours: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Accepted E-Waste Categories *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ALL_CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium cursor-pointer hover:bg-emerald-50"
                >
                  <input
                    type="checkbox"
                    checked={formData.acceptedCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : editingCentre ? 'Update Centre' : 'Create Centre'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
