const express = require('express');
const router = express.Router();
const Maintenance = require('../models/Maintenance');
const Vehicle = require('../models/Vehicle');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Get all maintenance records
router.get('/', async (req, res) => {
  try {
    console.log('📖 Fetching all maintenance records...');
    const logs = await Maintenance.find().populate('vehicleId');
    res.json(logs);
  } catch (error) {
    console.error('❌ Error fetching maintenance records:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Create maintenance record
router.post('/', async (req, res) => {
  try {
    console.log('➕ Creating new maintenance record');
    const log = await Maintenance.create(req.body);
    if (req.body.vehicleId) {
      await Vehicle.findByIdAndUpdate(req.body.vehicleId, { status: 'Maintenance' });
    }
    console.log('✅ Maintenance record created successfully:', log._id);
    res.status(201).json(log);
  } catch (error) {
    console.error('❌ Error creating maintenance record:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Update maintenance record
router.put('/:id', async (req, res) => {
  try {
    console.log('✏️ Updating maintenance record:', req.params.id);
    const log = await Maintenance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!log) return res.status(404).json({ error: 'Maintenance record not found' });
    console.log('✅ Maintenance record updated successfully:', log._id);
    res.json(log);
  } catch (error) {
    console.error('❌ Error updating maintenance record:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Delete maintenance record
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting maintenance record:', req.params.id);
    const log = await Maintenance.findByIdAndDelete(req.params.id);
    if (!log) return res.status(404).json({ error: 'Maintenance record not found' });
    console.log('✅ Maintenance record deleted successfully:', req.params.id);
    res.json({ message: 'Maintenance record deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting maintenance record:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
