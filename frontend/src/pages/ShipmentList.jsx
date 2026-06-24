import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { shipmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ShipmentList = () => {
  const { isAdmin } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await shipmentAPI.getAll(params);
      setShipments(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, [page, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchShipments();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shipment?')) return;
    try {
      await shipmentAPI.delete(id);
      fetchShipments();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Layout title="Shipments">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tracking #, name, cargo type..."
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field w-full sm:w-48"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <Link to="/shipments/create" className="btn-primary whitespace-nowrap">+ New Shipment</Link>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
          </div>
        ) : shipments.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No shipments found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Tracking #</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Sender</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Receiver</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Cargo</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Price</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((s) => (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <Link to={`/shipments/${s.id}`} className="text-primary-600 font-medium hover:underline">
                        {s.tracking_number}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{s.sender_name}</td>
                    <td className="py-3 px-4 text-gray-700">{s.receiver_name}</td>
                    <td className="py-3 px-4 text-gray-700">{s.cargo_type}</td>
                    <td className="py-3 px-4"><StatusBadge status={s.status} /></td>
                    <td className="py-3 px-4 text-right font-medium">${s.price.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/shipments/${s.id}`} className="text-primary-600 hover:underline mr-3">View</Link>
                      {isAdmin && (
                        <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:underline">Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </Layout>
  );
};

export default ShipmentList;
