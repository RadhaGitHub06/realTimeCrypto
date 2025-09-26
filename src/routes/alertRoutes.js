// src/routes/alertRoutes.js
const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

// POST /api/alerts - Create a new alert
router.post('/', async (req, res) => {
    try {
        const newAlert = new Alert(req.body);
        await newAlert.save();
        res.status(201).json({ message: 'Alert created successfully!', alert: newAlert });
    } catch (error) {
        res.status(400).json({ message: 'Failed to create alert.', error: error.message });
    }
});

module.exports = router;