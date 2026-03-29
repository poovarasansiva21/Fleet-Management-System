const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Get all trips
router.get('/', async (req, res) => {
  try {
    console.log('📖 Fetching all trips...');
    const trips = await Trip.find().populate('vehicleId').populate('driverId');
    res.json(trips);
  } catch (error) {
    console.error('❌ Error fetching trips:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Create trip
router.post('/', async (req, res) => {
  try {
    console.log('➕ Creating new trip');
    const trip = await Trip.create(req.body);
    // Update vehicle status
    if (req.body.vehicleId) {
      await Vehicle.findByIdAndUpdate(req.body.vehicleId, { status: 'In Use' });
    }
    console.log('✅ Trip created successfully:', trip._id);
    res.status(201).json(trip);
  } catch (error) {
    console.error('❌ Error creating trip:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Update trip
router.put('/:id', async (req, res) => {
  try {
    console.log('✏️ Updating trip:', req.params.id);
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    
    if (req.body.status === 'Completed' && trip.vehicleId) {
      await Vehicle.findByIdAndUpdate(trip.vehicleId, { status: 'Available' });
    }

    console.log('✅ Trip updated successfully:', trip._id);
    res.json(trip);
  } catch (error) {
    console.error('❌ Error updating trip:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// Delete trip
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting trip:', req.params.id);
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    if (trip.vehicleId) {
      await Vehicle.findByIdAndUpdate(trip.vehicleId, { status: 'Available' });
    }
    console.log('✅ Trip deleted successfully:', req.params.id);
    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting trip:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
