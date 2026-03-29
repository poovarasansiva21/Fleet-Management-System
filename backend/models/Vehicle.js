const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  model: { type: String, required: true },
  type: { type: String, required: true },
  registration_number: { type: String, required: true, unique: true },
  fuel_type: { type: String },
  status: { type: String, enum: ['Available', 'In Use', 'Maintenance'], default: 'Available' }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', VehicleSchema);
