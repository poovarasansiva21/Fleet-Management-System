/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { formatBothCurrencies } from '../utils/currency';

const emptyForm = { vehicleId: '', service_date: '', cost: '', description: '' };

const Maintenance = ({ user }) => {
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const [m, v] = await Promise.all([api.get('/maintenance'), api.get('/vehicles')]);
      setLogs(m.data);
      setVehicles(v.data);
    } catch {
      showToast('Failed to load data', 'error');
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('📤 Submitting maintenance form:', { editingId, form });
      if (editingId) {
        await api.put(`/maintenance/${editingId}`, form);
        console.log('✅ Maintenance log updated');
        showToast('Maintenance log updated');
      } else {
        await api.post('/maintenance', form);
        console.log('✅ Maintenance log created');
        showToast('Maintenance log recorded');
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchData();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Error saving log';
      console.error('❌ Error:', errorMsg, err);
      showToast(errorMsg, 'error');
    }
  };

  const handleEdit = (log) => {
    setForm({ vehicleId: log.vehicleId?._id || log.vehicleId || '', service_date: log.service_date, cost: log.cost, description: log.description });
    setEditingId(log._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this maintenance log?')) return;
    try {
      await api.delete(`/maintenance/${id}`);
      showToast('Log deleted');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  return (
    <div className="page-container">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
      <header className="page-header">
        <div>
          <h1>Maintenance Logs</h1>
          <p>Schedule and track vehicle services</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditingId(null); }}>
          <Plus size={16} /> Record Service
        </button>
      </header>

      {showForm && (
        <form className="glass-panel slide-down mb-4" onSubmit={handleSubmit}>
          <div className="form-header">
            <h3>{editingId ? 'Edit Maintenance Log' : 'Record New Service'}</h3>
            <button type="button" className="btn-icon" onClick={() => setShowForm(false)}><X size={16} /></button>
          </div>
          <div className="grid grid-2">
            <div className="form-group">
              <label>Vehicle</label>
              <select required value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
                <option value="">Select Vehicle</option>
                {vehicles.map(v => <option key={v._id} value={v._id}>{v.model} — {v.registration_number}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Service Date</label>
              <input type="date" required value={form.service_date} onChange={e => setForm({ ...form, service_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Cost (₹)</label>
              <input type="number" step="0.01" min="0" required value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="e.g. Oil change, brake inspection..." />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Update Log' : 'Save Log'}</button>
          </div>
        </form>
      )}

      <div className="table-responsive glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Vehicle</th><th>Service Date</th><th>Cost (₹)</th><th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log._id}>
                <td>#{log._id.slice(-6)}</td>
                <td>{log.vehicleId ? `${log.vehicleId.model} (${log.vehicleId.registration_number})` : '—'}</td>
                <td>{log.service_date}</td>
                <td>{formatBothCurrencies(log.cost)}</td>
                <td>{log.description}</td>
                <td>
                  <button className="btn-icon" onClick={() => handleEdit(log)} title="Edit"><Edit2 size={16} /></button>
                  <button className="btn-icon text-danger" onClick={() => handleDelete(log._id)} title="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan="6" className="text-center empty-row">No maintenance records found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Maintenance;
