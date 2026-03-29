const mongoose = require('mongoose');

const TripSchema = new mongoose.Schema({
  source: { type: String, required: true },
  destination: { type: String, required: true },
  distance: { type: Number },
  date: { type: Date },
  status: { type: String, enum: ['Pending', 'Ongoing', 'Completed'], default: 'Pending' },
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' }
}, { timestamps: true });

module.exports = mongoose.model('Trip', TripSchema);
