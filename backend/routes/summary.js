const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const totalVehicles = await Vehicle.countDocuments();
    const availableVehicles = await Vehicle.countDocuments({ status: 'Available' });
    const inUseVehicles = await Vehicle.countDocuments({ status: 'In Use' });
    const maintenanceVehicles = await Vehicle.countDocuments({ status: 'Maintenance' });

    const totalDrivers = await Driver.countDocuments();
    const activeDrivers = await Driver.countDocuments({ status: 'Active' });

    const totalTrips = await Trip.countDocuments();
    const activeTrips = await Trip.countDocuments({ status: 'Ongoing' });
    const pendingTrips = await Trip.countDocuments({ status: 'Pending' });
    const completedTrips = await Trip.countDocuments({ status: 'Completed' });

    res.json({
      vehicles: { total: totalVehicles, available: availableVehicles, inUse: inUseVehicles, maintenance: maintenanceVehicles },
      drivers: { total: totalDrivers, active: activeDrivers },
      trips: { total: totalTrips, active: activeTrips, pending: pendingTrips, completed: completedTrips }
    });
  } catch(error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
