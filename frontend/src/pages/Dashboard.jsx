import React, { useEffect, useState } from 'react';
import api from '../api';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Car, Users, Map, Wrench } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const chartOptions = { maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } } };

const Dashboard = ({ user }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/summary')
      .then(res => setData(res.data))
      .catch(() => setError('Failed to load dashboard data'));
  }, []);

  if (error) return <div className="page-container"><div className="alert error">{error}</div></div>;
  if (!data) return <div className="page-container"><div className="loader">Loading dashboard...</div></div>;

  const vehicleChart = {
    labels: ['Available', 'In Use', 'Maintenance'],
    datasets: [{ data: [data.vehicles.available, data.vehicles.inUse, data.vehicles.maintenance], backgroundColor: ['#10b981', '#3b82f6', '#ef4444'], borderWidth: 0 }]
  };

  const tripChart = {
    labels: ['Pending', 'Ongoing', 'Completed'],
    datasets: [{ data: [data.trips.pending, data.trips.active, data.trips.completed], backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'], borderWidth: 0 }]
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1>Welcome back, {user?.username} 👋</h1>
          <p>Role: {user?.role?.toLowerCase()}</p>
          <p>Here's your fleet overview for today</p>
        </div>
        <span className="user-badge">{user?.role?.toUpperCase()}</span>
      </header>

      <div className="stats-grid">
        <div className="stat-card glass-panel gradient-1">
          <div className="stat-icon"><Car size={24} /></div>
          <h3>Total Vehicles</h3>
          <div className="stat-value">{data.vehicles.total}</div>
          <p className="stat-sub">{data.vehicles.available} available</p>
        </div>
        <div className="stat-card glass-panel gradient-2">
          <div className="stat-icon"><Users size={24} /></div>
          <h3>Active Drivers</h3>
          <div className="stat-value">{data.drivers.active}</div>
          <p className="stat-sub">of {data.drivers.total} total</p>
        </div>
        <div className="stat-card glass-panel gradient-3">
          <div className="stat-icon"><Map size={24} /></div>
          <h3>Total Trips</h3>
          <div className="stat-value">{data.trips.total}</div>
          <p className="stat-sub">{data.trips.active} ongoing</p>
        </div>
        <div className="stat-card glass-panel gradient-4">
          <div className="stat-icon"><Wrench size={24} /></div>
          <h3>In Maintenance</h3>
          <div className="stat-value">{data.vehicles.maintenance}</div>
          <p className="stat-sub">{data.trips.pending} trips pending</p>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-wrapper glass-panel">
          <h3>Vehicle Status</h3>
          <div className="chart-inner"><Doughnut data={vehicleChart} options={chartOptions} /></div>
        </div>
        <div className="chart-wrapper glass-panel">
          <h3>Trip Status</h3>
          <div className="chart-inner"><Doughnut data={tripChart} options={chartOptions} /></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
