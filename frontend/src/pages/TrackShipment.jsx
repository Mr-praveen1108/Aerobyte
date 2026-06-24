import { useState } from 'react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { trackingAPI } from '../services/api';

const TrackShipment = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const { data } = await trackingAPI.track(trackingNumber.trim());
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Tracking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Track Shipment">
      <div className="max-w-3xl mx-auto">
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Enter Tracking Number</h2>
          <form onSubmit={handleTrack} className="flex gap-3">
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
              placeholder="e.g. CGO1A2B3C4D5E"
              className="input-field flex-1 font-mono"
            />
            <button type="submit" disabled={loading} className="btn-primary whitespace-nowrap">
              {loading ? 'Tracking...' : 'Track'}
            </button>
          </form>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Tracking Number</p>
                  <h2 className="text-2xl font-bold font-mono text-gray-900">{result.shipment.tracking_number}</h2>
                </div>
                <StatusBadge status={result.shipment.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">From</h3>
                  <p className="text-gray-700">{result.shipment.sender_name}</p>
                  <p className="text-gray-500 text-sm">{result.shipment.pickup_address}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">To</h3>
                  <p className="text-gray-700">{result.shipment.receiver_name}</p>
                  <p className="text-gray-500 text-sm">{result.shipment.delivery_address}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Cargo</p>
                  <p className="font-medium">{result.shipment.cargo_type}</p>
                </div>
                <div>
                  <p className="text-gray-500">Weight</p>
                  <p className="font-medium">{result.shipment.weight} kg</p>
                </div>
                {result.shipment.driver && (
                  <div>
                    <p className="text-gray-500">Driver</p>
                    <p className="font-medium">{result.shipment.driver.name}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Delivery Updates</h3>
              <div className="space-y-4">
                {result.updates.map((update, idx) => (
                  <div key={update.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-primary-600' : 'bg-gray-300'}`} />
                      {idx < result.updates.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={update.status} />
                        <span className="text-xs text-gray-400">
                          {new Date(update.updated_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{update.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TrackShipment;
