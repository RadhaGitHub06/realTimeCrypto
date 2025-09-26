// src/models/Alert.js
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    cryptoId: {
        type: String,
        required: true,
        enum: ['bitcoin', 'ethereum', 'ripple'], // Example supported cryptos
    },
    targetPrice: {
        type: Number,
        required: true,
    },
    condition: {
        type: String, // 'greater_than' or 'less_than'
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    userId: String, // Simulate user identification
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);