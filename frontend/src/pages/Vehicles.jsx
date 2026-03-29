/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const emptyForm = { model: '', type: '', registration_number: '', fuel_type: '', status: 'Incomplete' };

const Vehicles = ({ user }) => {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('All');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/vehicles');
      setVehicles(res.data);
    } catch {
      showToast('Failed to load vehicles', 'error');
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchVehicles(); }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('📤 Submitting vehicle form:', { editingId, form });
      if (editingId) {
        await api.put(`/vehicles/${editingId}`, form);
        console.log('✅ Vehicle updated');
        showToast('Vehicle updated successfully');
      } else {
        await api.post('/vehicles', form);
        console.log('✅ Vehicle created');
        showToast('Vehicle added successfully');
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchVehicles();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Error saving vehicle';
      console.error('❌ Error:', errorMsg, err);
      showToast(errorMsg, 'error');
    }
  };

  const handleEdit = (v) => {
    setForm({ model: v.model, type: v.type, registration_number: v.registration_number, fuel_type: v.fuel_type || '', status: v.status });
    setEditingId(v._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      showToast('Vehicle deleted');
      fetchVehicles();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  const filteredVehicles = vehicles.filter(v =>
    filter === "All" ? true : v.status === filter
  );

  return (
    <div className="page-container">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
      <header className="page-header">
        <div>
          <h1>Vehicles</h1>
          <p>Manage your fleet vehicles</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditingId(null); }}>
            <Plus size={16} /> Add Vehicle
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
            <h3>{editingId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
            <button type="button" className="btn-icon" onClick={() => setShowForm(false)}><X size={16} /></button>
          </div>
          <div className="grid grid-3">
            <div className="form-group">
              <label>Model</label>
              <input required value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="e.g. Toyota Hilux" />
            </div>
            <div className="form-group">
              <label>Type</label>
              <input required value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} placeholder="Car, Truck, Van..." />
            </div>
            <div className="form-group">
              <label>Registration Number</label>
              <input required value={form.registration_number} onChange={e => setForm({ ...form, registration_number: e.target.value })} placeholder="e.g. KA-01-AB-1234" />
            </div>
            <div className="form-group">
              <label>Fuel Type</label>
              <input value={form.fuel_type} onChange={e => setForm({ ...form, fuel_type: e.target.value })} placeholder="Petrol, Diesel, Electric..." />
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
            <button type="submit" className="btn btn-primary">{editingId ? 'Update Vehicle' : 'Save Vehicle'}</button>
          </div>
        </form>
      )}

      <div className="table-responsive glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Model</th><th>Type</th><th>Reg. Number</th><th>Fuel</th><th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVehicles.map(v => (
              <tr key={v._id}>
                <td>#{v._id.slice(-6)}</td>
                <td>{v.model}</td>
                <td>{v.type}</td>
                <td>{v.registration_number}</td>
                <td>{v.fuel_type || '—'}</td>
                <td><span className={`badge status-${v.status.replace(' ', '').toLowerCase()}`}>{v.status}</span></td>
                <td>
                  <button className="btn-icon" onClick={() => handleEdit(v)} title="Edit"><Edit2 size={16} /></button>
                  <button className="btn-icon text-danger" onClick={() => handleDelete(v._id)} title="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {filteredVehicles.length === 0 && <tr><td colSpan="7" className="text-center empty-row">No vehicles found. Add one to get started.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Vehicles;
