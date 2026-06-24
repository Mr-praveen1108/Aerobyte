import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import Layout from '../components/Layout';
import { reportAPI } from '../services/api';

const COLORS = ['#eab308', '#3b82f6', '#22c55e', '#ef4444'];

const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await reportAPI.getDashboard();
        setReport(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) {
    return (
      <Layout title="Reports">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  if (!report) return null;

  const { summary, statusBreakdown, monthlyRevenue } = report;

  const pieData = statusBreakdown.map((s) => ({
    name: s.status.replace('_', ' '),
    value: s.count,
  }));

  return (
    <Layout title="Reports & Analytics">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Shipments</p>
          <p className="text-3xl font-bold text-gray-900">{summary.totalShipments}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-3xl font-bold text-primary-600">${summary.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Delivered Revenue</p>
          <p className="text-3xl font-bold text-green-600">${summary.deliveredRevenue.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Delivery Rate</p>
          <p className="text-3xl font-bold text-gray-900">
            {summary.totalShipments > 0
              ? `${Math.round((summary.delivered / summary.totalShipments) * 100)}%`
              : '0%'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Shipment Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
          {monthlyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No revenue data available</p>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Status Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Pending', value: summary.pending, color: 'text-yellow-600 bg-yellow-50' },
            { label: 'In Transit', value: summary.inTransit, color: 'text-blue-600 bg-blue-50' },
            { label: 'Delivered', value: summary.delivered, color: 'text-green-600 bg-green-50' },
            { label: 'Cancelled', value: summary.cancelled, color: 'text-red-600 bg-red-50' },
          ].map((item) => (
            <div key={item.label} className={`p-4 rounded-xl ${item.color}`}>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-2xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Reports;
