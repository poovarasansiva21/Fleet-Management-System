/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const emptyForm = { name: '', license_number: '', phone: '', status: 'Active' };

const Drivers = ({ user }) => {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDrivers = async () => {
    try {
      const res = await api.get('/drivers');
      setDrivers(res.data);
    } catch {
      showToast('Failed to load drivers', 'error');
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchDrivers(); }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('📤 Submitting driver form:', { editingId, form });
      if (editingId) {
        await api.put(`/drivers/${editingId}`, form);
        console.log('✅ Driver updated');
        showToast('Driver updated successfully');
      } else {
        await api.post('/drivers', form);
        console.log('✅ Driver created');
        showToast('Driver added successfully');
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchDrivers();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Error saving driver';
      console.error('❌ Error:', errorMsg, err);
      showToast(errorMsg, 'error');
    }
  };

  const handleEdit = (d) => {
    setForm({ name: d.name, license_number: d.license_number, phone: d.phone, status: d.status });
    setEditingId(d._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this driver?')) return;
    try {
      await api.delete(`/drivers/${id}`);
      showToast('Driver deleted');
      fetchDrivers();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  return (
    <div className="page-container">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
      <header className="page-header">
        <div>
          <h1>Drivers</h1>
          <p>Manage fleet drivers</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditingId(null); }}>
          <Plus size={16} /> Add Driver
        </button>
      </header>

      {showForm && (
        <form className="glass-panel slide-down mb-4" onSubmit={handleSubmit}>
          <div className="form-header">
            <h3>{editingId ? 'Edit Driver' : 'Add New Driver'}</h3>
            <button type="button" className="btn-icon" onClick={() => setShowForm(false)}><X size={16} /></button>
          </div>
          <div className="grid grid-3">
            <div className="form-group">
              <label>Full Name</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. John Smith" />
            </div>
            <div className="form-group">
              <label>License Number</label>
              <input required value={form.license_number} onChange={e => setForm({ ...form, license_number: e.target.value })} placeholder="e.g. DL-1234567890" />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="e.g. +1-555-0100" />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Update Driver' : 'Save Driver'}</button>
          </div>
        </form>
      )}

      <div className="table-responsive glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>License</th><th>Phone</th><th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map(d => (
              <tr key={d._id}>
                <td>#{d._id.slice(-6)}</td>
                <td>{d.name}</td>
                <td>{d.license_number}</td>
                <td>{d.phone}</td>
                <td><span className={`badge status-${d.status.toLowerCase()}`}>{d.status}</span></td>
                <td>
                  <button className="btn-icon" onClick={() => handleEdit(d)} title="Edit"><Edit2 size={16} /></button>
                  <button className="btn-icon text-danger" onClick={() => handleDelete(d._id)} title="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {drivers.length === 0 && <tr><td colSpan="6" className="text-center empty-row">No drivers found. Add one to get started.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Drivers;
