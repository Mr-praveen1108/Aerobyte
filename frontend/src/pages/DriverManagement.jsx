import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { driverAPI, vehicleAPI } from '../services/api';

const DriverManagement = () => {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', license_number: '', vehicle_id: '' });

  const fetchData = async () => {
    try {
      const [driversRes, vehiclesRes] = await Promise.all([driverAPI.getAll(), vehicleAPI.getAll()]);
      setDrivers(driversRes.data.data);
      setVehicles(vehiclesRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setForm({ name: '', phone: '', license_number: '', vehicle_id: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (driver) => {
    setForm({
      name: driver.name,
      phone: driver.phone,
      license_number: driver.license_number,
      vehicle_id: driver.vehicle_id?.id || '',
    });
    setEditingId(driver.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, vehicle_id: form.vehicle_id || null };
    try {
      if (editingId) {
        await driverAPI.update(editingId, payload);
      } else {
        await driverAPI.create(payload);
      }
      resetForm();
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this driver?')) return;
    try {
      await driverAPI.delete(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Layout title="Driver Management">
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">{drivers.length} drivers registered</p>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary">
          + Add Driver
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">{editingId ? 'Edit Driver' : 'Add New Driver'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Full Name" required />
            <input name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="Phone" required />
            <input name="license_number" value={form.license_number} onChange={(e) => setForm({ ...form, license_number: e.target.value })} className="input-field" placeholder="License Number" required />
            <select value={form.vehicle_id} onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })} className="input-field">
              <option value="">No Vehicle Assigned</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.vehicle_number} ({v.vehicle_type})</option>
              ))}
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
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Phone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">License</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Vehicle</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{d.name}</td>
                    <td className="py-3 px-4 text-gray-700">{d.phone}</td>
                    <td className="py-3 px-4 font-mono text-gray-700">{d.license_number}</td>
                    <td className="py-3 px-4 text-gray-700">
                      {d.vehicle_id ? `${d.vehicle_id.vehicle_number} (${d.vehicle_id.vehicle_type})` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => handleEdit(d)} className="text-primary-600 hover:underline mr-3">Edit</button>
                      <button onClick={() => handleDelete(d.id)} className="text-red-600 hover:underline">Delete</button>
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

export default DriverManagement;
