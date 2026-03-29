require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/database');
const User = require('./models/User');
const Vehicle = require('./models/Vehicle');
const Driver = require('./models/Driver');
const Trip = require('./models/Trip');
const Maintenance = require('./models/Maintenance');

async function seed() {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Vehicle.deleteMany({});
  await Driver.deleteMany({});
  await Trip.deleteMany({});
  await Maintenance.deleteMany({});

  // Users
  const ownerHash = await bcrypt.hash('owner123', 10);
  const driverHash = await bcrypt.hash('driver123', 10);
  const users = await User.insertMany([
    { username: 'owner', email: 'owner@fleetpro.com', password_hash: ownerHash, role: 'owner' },
    { username: 'driver1', email: 'driver1@fleetpro.com', password_hash: driverHash, role: 'driver' },
  ]);

  // Vehicles
  const vehicles = await Vehicle.insertMany([
    { model: 'Toyota Hilux', type: 'Truck', registration_number: 'KA-01-AB-1234', fuel_type: 'Diesel', status: 'Complete' },
    { model: 'Ford Transit', type: 'Van', registration_number: 'MH-02-CD-5678', fuel_type: 'Petrol', status: 'Incomplete' },
    { model: 'Isuzu NPR', type: 'Truck', registration_number: 'DL-03-EF-9012', fuel_type: 'Diesel', status: 'Incomplete' },
    { model: 'Honda City', type: 'Car', registration_number: 'TN-04-GH-3456', fuel_type: 'Petrol', status: 'Inactive' },
  ]);

  // Drivers
  const drivers = await Driver.insertMany([
    { name: 'John Smith', license_number: 'DL-1234567890', phone: '+1-555-0101', status: 'Active' },
    { name: 'Maria Garcia', license_number: 'DL-0987654321', phone: '+1-555-0102', status: 'Active' },
    { name: 'Robert Lee', license_number: 'DL-1122334455', phone: '+1-555-0103', status: 'Inactive' },
  ]);

  // Trips
  await Trip.insertMany([
    { source: 'New York', destination: 'Boston', distance: 346, date: '2025-07-01', status: 'Complete', vehicleId: vehicles[0]._id, driverId: drivers[0]._id },
    { source: 'Chicago', destination: 'Detroit', distance: 457, date: '2025-07-10', status: 'Incomplete', vehicleId: vehicles[2]._id, driverId: drivers[1]._id },
    { source: 'Los Angeles', destination: 'San Francisco', distance: 559, date: '2025-07-20', status: 'Inactive', vehicleId: vehicles[1]._id, driverId: drivers[0]._id },
  ]);

  // Maintenance
  await Maintenance.insertMany([
    { vehicleId: vehicles[3]._id, service_date: '2025-07-05', cost: 250.00, description: 'Oil change and filter replacement' },
    { vehicleId: vehicles[0]._id, service_date: '2025-06-20', cost: 180.50, description: 'Brake pad inspection' },
  ]);

  console.log('✅ Database seeded successfully!');
  console.log('   Owner login  → username: owner    | password: owner123');
  console.log('   Driver login → username: driver1  | password: driver123');
  process.exit(0);
}

seed().catch(e => { console.error(e.message); process.exit(1); });
