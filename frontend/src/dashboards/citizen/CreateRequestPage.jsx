import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Send, Building2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { centreService } from '../../services/centreService';
import { citizenService } from '../../services/citizenService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const ITEM_TYPES = [
  'Mobile',
  'Laptop',
  'Desktop',
  'Television',
  'Battery',
  'Printer',
  'Refrigerator',
  'Other',
];

const CONDITIONS = ['Working', 'Partially Working', 'Damaged', 'Non-Working'];

export function CreateRequestPage() {
  const [searchParams] = useSearchParams();
  const preselectedCentre = searchParams.get('centreId') || '';
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [centres, setCentres] = useState([]);
  const [loadingCentres, setLoadingCentres] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const [formData, setFormData] = useState({
    itemType: 'Laptop',
    itemName: '',
    quantity: 1,
    condition: 'Non-Working',
    pickupAddress: user?.address || '',
    city: user?.city || '',
    pinCode: user?.pinCode || '',
    preferredDate: tomorrow,
    description: '',
    centreId: preselectedCentre,
  });

  useEffect(() => {
    const loadCentres = async () => {
      try {
        const res = await centreService.getCentres({ status: 'Active' });
        setCentres(res.centres || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load active collection centres.'));
      } finally {
        setLoadingCentres(false);
      }
    };
    loadCentres();
  }, [toast]);

  const compatibleCentres = useMemo(
    () =>
      centres.filter((c) => c.acceptedCategories?.includes(formData.itemType)),
    [centres, formData.itemType]
  );

  useEffect(() => {
    if (
      formData.centreId &&
      compatibleCentres.length > 0 &&
      !compatibleCentres.some((c) => c._id === formData.centreId)
    ) {
      setFormData((prev) => ({ ...prev, centreId: '' }));
    }
  }, [compatibleCentres, formData.centreId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await citizenService.createRequest({
        ...formData,
        quantity: Number(formData.quantity),
      });
      toast.success(`Request ${res.request.requestId} submitted successfully!`);
      navigate(`/citizen/track/${res.request._id}`);
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to submit collection request.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Create E-Waste Collection Request"
      subtitle="Provide item details and select an authorized collection centre"
    >
      {loadingCentres ? (
        <LoadingSpinner label="Loading authorized collection centres..." />
      ) : (
        <div className="max-w-3xl mx-auto card p-6 sm:p-8">
          {errorMsg && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Electronic Item Type *
                </label>
                <select
                  name="itemType"
                  value={formData.itemType}
                  onChange={handleChange}
                  className="input-field"
                >
                  {ITEM_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name / Model *
                </label>
                <input
                  type="text"
                  name="itemName"
                  required
                  value={formData.itemName}
                  onChange={handleChange}
                  placeholder="e.g., Dell Latitude E7470"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  min={1}
                  max={1000}
                  required
                  value={formData.quantity}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Condition *
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  className="input-field"
                >
                  {CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Authorized Collection Centre *
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <select
                  name="centreId"
                  required
                  value={formData.centreId}
                  onChange={handleChange}
                  className="input-field pl-9"
                >
                  <option value="">
                    {compatibleCentres.length
                      ? `-- Select an Active Centre accepting ${formData.itemType} --`
                      : `No active centres currently accept ${formData.itemType}`}
                  </option>
                  {compatibleCentres.map((centre) => (
                    <option key={centre._id} value={centre._id}>
                      {centre.centreName} ({centre.city} - {centre.pinCode})
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Showing {compatibleCentres.length} active centre(s) accepting {formData.itemType}.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pickup Address *
              </label>
              <input
                type="text"
                name="pickupAddress"
                required
                value={formData.pickupAddress}
                onChange={handleChange}
                placeholder="House/Flat No, Street, Landmark"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code *</label>
                <input
                  type="text"
                  name="pinCode"
                  required
                  pattern="\d{5,6}"
                  value={formData.pinCode}
                  onChange={handleChange}
                  placeholder="560038"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Collection Date *
                </label>
                <input
                  type="date"
                  name="preferredDate"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.preferredDate}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Additional Description
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Any special handling instructions, battery condition, or pickup access notes..."
                className="input-field"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/citizen/requests')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || compatibleCentres.length === 0}
                className="btn-primary px-6"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Request...' : 'Submit Collection Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
