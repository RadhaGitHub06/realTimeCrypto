// public/script.js

const socket = io();
const pricesDiv = document.getElementById('prices');
const alertsLog = document.getElementById('alertsLog');
const alertForm = document.getElementById('alertForm');

// Helper function to format prices cleanly
const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(price);
};

// --- Socket.IO Listeners ---

// 1. Listen for real-time price updates (initial and subsequent)
socket.on('priceUpdate', (prices) => {
    console.log('Received price update:', prices);
    
    let htmlContent = '<h3>Latest Prices:</h3>';
    
    // Iterate over received prices and update the DOM
    Object.entries(prices).forEach(([cryptoId, priceData]) => {
        // Ensure priceData has the expected 'usd' key structure from the API
        const price = priceData.usd || priceData; 

        if (price) {
            const formattedPrice = formatPrice(price);
            htmlContent += `<p>💰 ${cryptoId.toUpperCase()}: ${formattedPrice}</p>`;
        }
    });
    
    pricesDiv.innerHTML = htmlContent;
});

// 2. Listen for triggered alerts
socket.on('alert', (alert) => {
    console.warn('ALERT TRIGGERED:', alert.message);
    
    const listItem = document.createElement('li');
    listItem.textContent = alert.message;
    
    // Add dynamic styling for visibility
    listItem.classList.add('triggered-alert');
    listItem.style.fontWeight = 'bold';
    
    alertsLog.prepend(listItem);
    
    // Use the native browser alert for immediate user notification
    alert(alert.message); 
});

// --- Alert Form Submission ---
alertForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const cryptoId = document.getElementById('cryptoId').value;
    const condition = document.getElementById('condition').value;
    const targetPrice = parseFloat(document.getElementById('targetPrice').value);
    
    if (isNaN(targetPrice) || targetPrice <= 0) {
        alert('Please enter a valid target price.');
        return;
    }
    
    // Collect the data for the POST request
    const alertData = {
        cryptoId,
        condition,
        targetPrice,
        userId: 'demo_user' // Placeholder user ID for simplicity
    };

    try {
        const response = await fetch('/api/alerts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(alertData),
        });

        const result = await response.json();
        
        if (response.ok) {
            alert(`✅ Alert set successfully for ${cryptoId}! Target: ${condition === 'greater_than' ? '>' : '<'} ${formatPrice(targetPrice)}`);
            alertForm.reset();
        } else {
            // Handle server-side validation errors (e.g., missing fields)
            alert(`❌ Error setting alert: ${result.message || 'Unknown server error.'}`);
            console.error('Server error on alert creation:', result);
        }
    } catch (error) {
        // Handle network or fetch errors
        console.error('Network or Fetch error:', error);
        alert('An network error occurred while setting the alert. Check the console.');
    }
});