const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Get all vehicles
router.get('/', async (req, res) => {
  try {
    console.log('📖 Fetching all vehicles...');
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (error) {
    console.error('❌ Error fetching vehicles:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Create vehicle
router.post('/', async (req, res) => {
  try {
    console.log('➕ Creating new vehicle');
    const vehicle = await Vehicle.create(req.body);
    console.log('✅ Vehicle created successfully:', vehicle._id);
    res.status(201).json(vehicle);
  } catch (error) {
    console.error('❌ Error creating vehicle:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Update vehicle
router.put('/:id', async (req, res) => {
  try {
    console.log('✏️ Updating vehicle:', req.params.id);
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    console.log('✅ Vehicle updated successfully:', vehicle._id);
    res.json(vehicle);
  } catch (error) {
    console.error('❌ Error updating vehicle:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Delete vehicle
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting vehicle:', req.params.id);
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    console.log('✅ Vehicle deleted successfully:', req.params.id);
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting vehicle:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
