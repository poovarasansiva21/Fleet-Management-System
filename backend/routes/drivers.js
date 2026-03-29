const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Get all drivers
router.get('/', async (req, res) => {
  try {
    console.log('📖 Fetching all drivers...');
    const drivers = await Driver.find();
    res.json(drivers);
  } catch (error) {
    console.error('❌ Error fetching drivers:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Create driver
router.post('/', async (req, res) => {
  try {
    console.log('➕ Creating new driver');
    const driver = await Driver.create(req.body);
    console.log('✅ Driver created successfully:', driver._id);
    res.status(201).json(driver);
  } catch (error) {
    console.error('❌ Error creating driver:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Update driver
router.put('/:id', async (req, res) => {
  try {
    console.log('✏️ Updating driver:', req.params.id);
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    console.log('✅ Driver updated successfully:', driver._id);
    res.json(driver);
  } catch (error) {
    console.error('❌ Error updating driver:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Delete driver
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting driver:', req.params.id);
    const driver = await Driver.findByIdAndDelete(req.params.id);
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    console.log('✅ Driver deleted successfully:', req.params.id);
    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting driver:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;