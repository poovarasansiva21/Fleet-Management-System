/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const emptyForm = { vehicleId: '', driverId: '', source: '', destination: '', distance: '', date: '', status: 'Incomplete' };

const Trips = ({ user }) => {
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('All');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const [t, v, d] = await Promise.all([api.get('/trips'), api.get('/vehicles'), api.get('/drivers')]);
      setTrips(t.data);
      setVehicles(v.data);
      setDrivers(d.data);
    } catch {
      showToast('Failed to load data', 'error');
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('📤 Submitting trip form:', { editingId, form });
      if (editingId) {
        await api.put(`/trips/${editingId}`, form);
        console.log('✅ Trip updated');
        showToast('Trip updated successfully');
      } else {
        await api.post('/trips', form);
        console.log('✅ Trip created');
        showToast('Trip dispatched successfully');
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchData();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Error saving trip';
      console.error('❌ Error:', errorMsg, err);
      showToast(errorMsg, 'error');
    }
  };

  const handleEdit = (t) => {
    setForm({ vehicleId: t.vehicleId?._id || t.vehicleId || '', driverId: t.driverId?._id || t.driverId || '', source: t.source, destination: t.destination, distance: t.distance, date: t.date, status: t.status });
    setEditingId(t._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trip?')) return;
    try {
      await api.delete(`/trips/${id}`);
      showToast('Trip deleted');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  const availableVehicles = editingId ? vehicles : vehicles.filter(v => v.status === 'Complete');
  const activeDrivers = drivers.filter(d => d.status === 'Active');

  const filteredTrips = trips.filter(t =>
    filter === "All" ? true : t.status === filter
  );

  return (
    <div className="page-container">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
      <header className="page-header">
        <div>
          <h1>Trips</h1>
          <p>Manage fleet dispatch and trips</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditingId(null); }}>
          <Plus size={16} /> New Trip
        </button>
      </header>

      <div className="filter-section mb-4">
        <label>Filter by Status: </label>
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="All">All</option>
          <option value="Complete">Complete</option>
          <option value="Incomplete">Incomplete</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {showForm && (
        <form className="glass-panel slide-down mb-4" onSubmit={handleSubmit}>
          <div className="form-header">
            <h3>{editingId ? 'Edit Trip' : 'Dispatch New Trip'}</h3>
            <button type="button" className="btn-icon" onClick={() => setShowForm(false)}><X size={16} /></button>
          </div>
          <div className="grid grid-3">
            <div className="form-group">
              <label>Vehicle</label>
              <select required value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
                <option value="">Select Vehicle</option>
                {availableVehicles.map(v => <option key={v._id} value={v._id}>{v.model} — {v.registration_number}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Driver</label>
              <select required value={form.driverId} onChange={e => setForm({ ...form, driverId: e.target.value })}>
                <option value="">Select Driver</option>
                {activeDrivers.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Source</label>
              <input required value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="Departure location" />
            </div>
            <div className="form-group">
              <label>Destination</label>
              <input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="Arrival location" />
            </div>
            <div className="form-group">
              <label>Distance (km)</label>
              <input type="number" min="0" step="0.1" required value={form.distance} onChange={e => setForm({ ...form, distance: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="Complete">Complete</option>
                <option value="Incomplete">Incomplete</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Update Trip' : 'Dispatch Trip'}</button>
          </div>
        </form>
      )}

      <div className="table-responsive glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Vehicle</th><th>Driver</th><th>Route</th><th>Distance</th><th>Date</th><th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTrips.map(t => (
              <tr key={t._id}>
                <td>#{t._id.slice(-6)}</td>
                <td>{t.vehicleId ? `${t.vehicleId.model} (${t.vehicleId.registration_number})` : '—'}</td>
                <td>{t.driverId ? t.driverId.name : '—'}</td>
                <td>{t.source} → {t.destination}</td>
                <td>{t.distance} km</td>
                <td>{t.date}</td>
                <td><span className={`badge status-${t.status.toLowerCase()}`}>{t.status}</span></td>
                <td>
                  <button className="btn-icon" onClick={() => handleEdit(t)} title="Edit"><Edit2 size={16} /></button>
                  <button className="btn-icon text-danger" onClick={() => handleDelete(t._id)} title="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {filteredTrips.length === 0 && <tr><td colSpan="8" className="text-center empty-row">No trips scheduled yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Trips;
