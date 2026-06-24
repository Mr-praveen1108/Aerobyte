import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { shipmentAPI, reportAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#eab308', '#3b82f6', '#22c55e', '#ef4444'];

const Dashboard = () => {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState({ total: 0, delivered: 0, inTransit: 0, pending: 0, revenue: 0 });
  const [recentShipments, setRecentShipments] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const requests = [shipmentAPI.getAll({ limit: 5 })];
        if (isAdmin) requests.push(reportAPI.getDashboard());

        const results = await Promise.all(requests);
        const shipmentsRes = results[0];
        setRecentShipments(shipmentsRes.data.data);

        if (isAdmin && results[1]) {
          const report = results[1].data.data;
          setStats({
            total: report.summary.totalShipments,
            delivered: report.summary.delivered,
            inTransit: report.summary.inTransit,
            pending: report.summary.pending,
            revenue: report.summary.totalRevenue,
          });
          setChartData(
            report.statusBreakdown.map((s) => ({
              name: s.status.replace('_', ' '),
              value: s.count,
            }))
          );
        } else {
          const all = await shipmentAPI.getAll({ limit: 100 });
          const data = all.data.data;
          setStats({
            total: data.length,
            delivered: data.filter((s) => s.status === 'delivered').length,
            inTransit: data.filter((s) => s.status === 'in_transit').length,
            pending: data.filter((s) => s.status === 'pending').length,
            revenue: data.reduce((sum, s) => sum + s.price, 0),
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  const statCards = [
    { label: 'Total Shipments', value: stats.total, icon: '📦', color: 'bg-blue-50 text-blue-600' },
    { label: 'Delivered', value: stats.delivered, icon: '✅', color: 'bg-green-50 text-green-600' },
    { label: 'In Transit', value: stats.inTransit, icon: '🚛', color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Pending', value: stats.pending, icon: '⏳', color: 'bg-orange-50 text-orange-600' },
    { label: 'Total Revenue', value: `$${stats.revenue.toLocaleString()}`, icon: '💰', color: 'bg-purple-50 text-purple-600' },
  ];

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${card.color}`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Shipments</h2>
            <Link to="/shipments" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-2 font-medium text-gray-500">Tracking #</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">Receiver</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">Status</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">Price</th>
                </tr>
              </thead>
              <tbody>
                {recentShipments.map((s) => (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-2">
                      <Link to={`/shipments/${s.id}`} className="text-primary-600 font-medium hover:underline">
                        {s.tracking_number}
                      </Link>
                    </td>
                    <td className="py-3 px-2 text-gray-700">{s.receiver_name}</td>
                    <td className="py-3 px-2"><StatusBadge status={s.status} /></td>
                    <td className="py-3 px-2 text-right font-medium">${s.price.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {isAdmin && chartData.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Status Overview</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <Link to="/shipments/create" className="btn-primary">+ Create Shipment</Link>
        <Link to="/track" className="btn-secondary">Track Shipment</Link>
      </div>
    </Layout>
  );
};

export default Dashboard;
