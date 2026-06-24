import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { shipmentAPI } from '../services/api';

const CreateShipment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    sender_name: '',
    sender_phone: '',
    receiver_name: '',
    receiver_phone: '',
    pickup_address: '',
    delivery_address: '',
    cargo_type: '',
    weight: '',
    price: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await shipmentAPI.create({
        ...form,
        weight: parseFloat(form.weight),
        price: parseFloat(form.price),
      });
      navigate(`/shipments/${data.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create shipment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Create Shipment">
      <div className="max-w-3xl">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sender Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Sender Name</label>
                <input name="sender_name" value={form.sender_name} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Sender Phone</label>
                <input name="sender_phone" value={form.sender_phone} onChange={handleChange} className="input-field" required />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Receiver Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Receiver Name</label>
                <input name="receiver_name" value={form.receiver_name} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Receiver Phone</label>
                <input name="receiver_phone" value={form.receiver_phone} onChange={handleChange} className="input-field" required />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Addresses</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Pickup Address</label>
                <textarea name="pickup_address" value={form.pickup_address} onChange={handleChange} className="input-field" rows={2} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Delivery Address</label>
                <textarea name="delivery_address" value={form.delivery_address} onChange={handleChange} className="input-field" rows={2} required />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cargo Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cargo Type</label>
                <input name="cargo_type" value={form.cargo_type} onChange={handleChange} className="input-field" placeholder="e.g. Electronics" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Weight (kg)</label>
                <input name="weight" type="number" step="0.1" min="0" value={form.weight} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Price ($)</label>
                <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} className="input-field" required />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating...' : 'Create Shipment'}
            </button>
            <button type="button" onClick={() => navigate('/shipments')} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default CreateShipment;
