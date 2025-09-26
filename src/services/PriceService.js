// src/services/PriceService.js
const axios = require('axios');
const Alert = require('../models/Alert');

// Simple in-memory cache object
const priceCache = {};
const CACHE_TTL_SECONDS = 30; // Time-To-Live for cache (e.g., 30 seconds)

// Hypothetical CoinGecko API function
const fetchPricesFromAPI = async (ids) => {
    const idsString = ids.join(',');
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${idsString}&vs_currencies=usd`;
    // Add API key if needed for premium endpoints, otherwise, the free tier usually works without it.
    
    try {
        const response = await axios.get(url);
        return response.data; // e.g., { bitcoin: { usd: 60000 } }
    } catch (error) {
        console.error('API Fetch Error:', error.message);
        // Handle error gracefully, perhaps return last cached data or default values
        return {}; 
    }
};

// Caching and Fetching Logic
const getLatestPrices = async (cryptos) => {
    const now = Date.now();
    let pricesToFetch = [];
    let pricesFromCache = {};

    cryptos.forEach(id => {
        const cachedEntry = priceCache[id];
        // Check if cached data exists and is still fresh (within TTL)
        if (cachedEntry && (now - cachedEntry.timestamp < CACHE_TTL_SECONDS * 1000)) {
            pricesFromCache[id] = cachedEntry.price;
        } else {
            pricesToFetch.push(id);
        }
    });

    let pricesFromAPI = {};
    if (pricesToFetch.length > 0) {
        pricesFromAPI = await fetchPricesFromAPI(pricesToFetch);
        // Update cache with new data
        Object.keys(pricesFromAPI).forEach(id => {
            const price = pricesFromAPI[id].usd;
            priceCache[id] = { price: price, timestamp: now };
        });
    }

    return { ...pricesFromCache, ...pricesFromAPI };
};

// Alerting Logic
const checkAlerts = async (prices, io) => {
    const alerts = await Alert.find({ isActive: true });

    alerts.forEach(alert => {
        const currentPrice = prices[alert.cryptoId]?.usd; 
        
        if (!currentPrice) return; 

        let trigger = false;
        
        if (alert.condition === 'greater_than' && currentPrice > alert.targetPrice) {
            trigger = true;
        } else if (alert.condition === 'less_than' && currentPrice < alert.targetPrice) {
            trigger = true;
        }

        if (trigger) {
            // 1. Send real-time alert via Socket.IO
            const message = `🚨 ALERT: ${alert.cryptoId} reached $${currentPrice}! Target was ${alert.condition} $${alert.targetPrice}.`;
            // Sending to all connected clients for simplicity, in a real app, target the specific user/socket
            io.emit('alert', { message: message, crypto: alert.cryptoId, price: currentPrice }); 
            
            // 2. Deactivate the alert to prevent repeated triggers
            alert.isActive = false;
            alert.save();
        }
    });
};

module.exports = { getLatestPrices, checkAlerts, CACHE_TTL_SECONDS };