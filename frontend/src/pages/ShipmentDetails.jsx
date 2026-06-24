import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { shipmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ShipmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isDriver } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [location, setLocation] = useState('');

  const fetchShipment = async () => {
    try {
      const { data: res } = await shipmentAPI.getById(id);
      setData(res.data);
      setNewStatus(res.data.shipment.status);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipment();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await shipmentAPI.update(id, { status: newStatus, location });
      fetchShipment();
      setLocation('');
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Shipment Details">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  if (!data) {
    return (
      <Layout title="Shipment Details">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Shipment not found</p>
          <Link to="/shipments" className="btn-primary">Back to Shipments</Link>
        </div>
      </Layout>
    );
  }

  const { shipment, updates } = data;

  return (
    <Layout title="Shipment Details">
      <div className="mb-4">
        <button onClick={() => navigate('/shipments')} className="text-sm text-primary-600 hover:underline">
          ← Back to Shipments
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-500">Tracking Number</p>
                <h2 className="text-2xl font-bold text-gray-900">{shipment.tracking_number}</h2>
              </div>
              <StatusBadge status={shipment.status} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Sender</h3>
                <p className="text-gray-700">{shipment.sender_name}</p>
                <p className="text-gray-500 text-sm">{shipment.sender_phone}</p>
                <p className="text-gray-500 text-sm mt-2">{shipment.pickup_address}</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Receiver</h3>
                <p className="text-gray-700">{shipment.receiver_name}</p>
                <p className="text-gray-500 text-sm">{shipment.receiver_phone}</p>
                <p className="text-gray-500 text-sm mt-2">{shipment.delivery_address}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Tracking Timeline</h3>
            {updates.length === 0 ? (
              <p className="text-gray-500">No updates yet</p>
            ) : (
              <div className="space-y-4">
                {updates.map((update, idx) => (
                  <div key={update.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-primary-600' : 'bg-gray-300'}`} />
                      {idx < updates.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={update.status} />
                        <span className="text-xs text-gray-400">
                          {new Date(update.updated_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{update.location}</p>
                      {update.driver_id?.name && (
                        <p className="text-sm text-gray-500">Driver: {update.driver_id.name}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Cargo Details</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Type</dt>
                <dd className="font-medium">{shipment.cargo_type}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Weight</dt>
                <dd className="font-medium">{shipment.weight} kg</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Price</dt>
                <dd className="font-medium text-primary-600">${shipment.price.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Created</dt>
                <dd className="font-medium">{new Date(shipment.created_at).toLocaleDateString()}</dd>
              </div>
              {shipment.driver_id && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Driver</dt>
                  <dd className="font-medium">{shipment.driver_id.name}</dd>
                </div>
              )}
            </dl>
          </div>

          {(isAdmin || isDriver) && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Update Status</h3>
              <form onSubmit={handleStatusUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input-field">
                    <option value="pending">Pending</option>
                    <option value="in_transit">In Transit</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="input-field"
                    placeholder="Current location"
                  />
                </div>
                <button type="submit" disabled={updating} className="btn-primary w-full">
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ShipmentDetails;
