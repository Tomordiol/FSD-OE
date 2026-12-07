import React, { useEffect, useState } from 'react';
import { PlusCircle, Edit3, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { adminService } from '../../services/adminService';
import { centreService } from '../../services/centreService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  role: 'staff',
  assignedCentre: '',
  isActive: true,
};

export function ManageStaffPage() {
  const [staffList, setStaffList] = useState([]);
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, centresRes] = await Promise.all([
        adminService.getUsers({ role: 'staff' }),
        centreService.getCentres({ status: 'all' }),
      ]);
      setStaffList(usersRes.users || []);
      setCentres(centresRes.centres || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load staff accounts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({
      ...INITIAL_FORM,
      assignedCentre: centres[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (staff) => {
    setEditingUser(staff);
    setFormData({
      name: staff.name,
      email: staff.email,
      password: '',
      phone: staff.phone,
      role: staff.role,
      assignedCentre: staff.assignedCentre?._id || '',
      isActive: staff.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingUser) {
        const { email, password, ...payload } = formData;
        await adminService.updateUser(editingUser._id, payload);
        toast.success('Staff member updated successfully.');
      } else {
        await adminService.createUser(formData);
        toast.success('New staff account created.');
      }
      setModalOpen(false);
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save staff account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (staff) => {
    if (!window.confirm(`Remove or deactivate staff account '${staff.name}'?`)) return;
    try {
      const res = await adminService.deleteUser(staff._id);
      toast.success(res.message);
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete staff user.'));
    }
  };

  return (
    <DashboardLayout
      title="Manage Collection Centre Staff"
      subtitle="Provision authorized staff credentials and assign them to collection centres"
    >
      <div className="space-y-5">
        <div className="flex justify-end">
          <button onClick={openCreateModal} className="btn-primary">
            <PlusCircle className="w-4 h-4" />
            Add Staff Account
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading staff directory..." />
        ) : staffList.length === 0 ? (
          <EmptyState
            title="No Staff Accounts Found"
            description="Create a staff account and assign it to an active collection centre."
            action={
              <button onClick={openCreateModal} className="btn-primary">
                Add Staff Account
              </button>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5">Staff Member</th>
                    <th className="px-5 py-3.5">Phone</th>
                    <th className="px-5 py-3.5">Assigned Centre</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {staffList.map((staff) => (
                    <tr key={staff._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{staff.name}</p>
                        <p className="text-xs text-gray-500">{staff.email}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">{staff.phone}</td>
                      <td className="px-5 py-4">
                        {staff.assignedCentre ? (
                          <div>
                            <p className="font-medium text-gray-900">
                              {staff.assignedCentre.centreName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {staff.assignedCentre.centreId} • {staff.assignedCentre.city}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-red-600">Unassigned</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={staff.isActive ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(staff)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
                            title="Edit Staff"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(staff)}
                            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Delete / Deactivate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit Staff Account' : 'Create Staff Account'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          </div>

          {!editingUser && (
            <>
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password * (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                  className="input-field"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData((p) => ({ ...p, role: e.target.value }))}
              className="input-field"
            >
              <option value="staff">Staff</option>
              <option value="citizen">Citizen</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {formData.role === 'staff' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assigned Collection Centre *
              </label>
              <select
                required
                value={formData.assignedCentre}
                onChange={(e) => setFormData((p) => ({ ...p, assignedCentre: e.target.value }))}
                className="input-field"
              >
                <option value="">-- Select Collection Centre --</option>
                {centres.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.centreName} ({c.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          {editingUser && (
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              Account Active
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Staff'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
