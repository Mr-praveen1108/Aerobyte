import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { vehicleAPI } from '../services/api';

const VehicleManagement = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ vehicle_number: '', vehicle_type: 'truck', capacity: '', status: 'available' });

  const fetchVehicles = async () => {
    try {
      const { data } = await vehicleAPI.getAll();
      setVehicles(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const resetForm = () => {
    setForm({ vehicle_number: '', vehicle_type: 'truck', capacity: '', status: 'available' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (vehicle) => {
    setForm({
      vehicle_number: vehicle.vehicle_number,
      vehicle_type: vehicle.vehicle_type,
      capacity: vehicle.capacity,
      status: vehicle.status,
    });
    setEditingId(vehicle.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, capacity: parseFloat(form.capacity) };
    try {
      if (editingId) {
        await vehicleAPI.update(editingId, payload);
      } else {
        await vehicleAPI.create(payload);
      }
      resetForm();
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try {
      await vehicleAPI.delete(id);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Layout title="Vehicle Management">
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">{vehicles.length} vehicles in fleet</p>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary">
          + Add Vehicle
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">{editingId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="vehicle_number" value={form.vehicle_number} onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })} className="input-field" placeholder="Vehicle Number" required />
            <select value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} className="input-field">
              <option value="truck">Truck</option>
              <option value="van">Van</option>
              <option value="pickup">Pickup</option>
              <option value="trailer">Trailer</option>
              <option value="container">Container</option>
            </select>
            <input name="capacity" type="number" min="0" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="input-field" placeholder="Capacity (kg)" required />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
              <option value="available">Available</option>
              <option value="in_use">In Use</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Create'}</button>
              <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Number</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Capacity</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono font-medium">{v.vehicle_number}</td>
                    <td className="py-3 px-4 capitalize text-gray-700">{v.vehicle_type}</td>
                    <td className="py-3 px-4 text-gray-700">{v.capacity.toLocaleString()} kg</td>
                    <td className="py-3 px-4"><StatusBadge status={v.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => handleEdit(v)} className="text-primary-600 hover:underline mr-3">Edit</button>
                      <button onClick={() => handleDelete(v.id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default VehicleManagement;
