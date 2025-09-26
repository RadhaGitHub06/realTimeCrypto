Creating a comprehensive README is the final step to document your project effectively. Here is a professional and detailed README document for your Real-Time Cryptocurrency Price Monitoring and Alerting System.

📈 Real-Time Cryptocurrency Price Monitor & Alerting System
This is a full-stack application built using Node.js, Express, Socket.IO, and MongoDB, designed to fetch real-time cryptocurrency prices, implement efficient caching, and send instant alerts when user-defined price criteria are met.

✨ Features
Real-Time Price Monitoring: Continuously fetches and broadcasts crypto prices (BTC, ETH, XRP, etc.) using the CoinGecko API.

Efficient Caching: Implements a 30-second Time-To-Live (TTL) in-memory cache to reduce API calls and ensure the latest known price is always displayed.

Instant Alerting: Users can set price conditions (e.g., "BTC price > $70,000"). Alerts are checked in the background and triggered instantly via Socket.IO.

Persistent Alerts: Alert criteria are stored in MongoDB and marked inactive upon triggering to prevent spam.

Scalable Architecture: Uses Docker Compose for easy setup and deployment.

🛠️ Tech Stack
Component	Technology	Role
Backend	Node.js, Express	Server logic, REST API endpoints.
Real-Time	Socket.IO	Bi-directional communication for instant price updates and alerts.
Database	MongoDB (Atlas)	Persistent storage for user-defined alert criteria.
API Client	Axios	HTTP client for fetching data from CoinGecko.
Containerization	Docker & Docker Compose	Packaging and deployment.
🚀 Setup and Installation
Follow these steps to get the application running locally via Docker.

Prerequisites
Node.js (v18+ recommended) and npm.

Docker and Docker Compose installed and running on your system.

MongoDB Atlas URI: A connection string for your cloud database.

CoinGecko API Key: A free API key for authenticated access.

Step 1: Clone the Repository
Bash

git clone <YOUR_GITHUB_REPOSITORY_URL>
cd crypto-monitor
Step 2: Configure Environment Variables
Create a file named .env in the root directory and add your credentials. (DO NOT commit this file to Git).

Code snippet

# .env
# Replace the placeholders with your actual keys
MONGODB_URI="mongodb+srv://rg9319738:e7Dt9sQ1LkknqHfU@cluster0.evawamy.mongodb.net/banaoTech_Crypto"
COINGECKO_API_KEY="CG-oZTEA2VJGqc4ZgY1zwrDAi8h"
PORT=3000
Step 3: Run with Docker Compose
Since you are using MongoDB Atlas (a cloud service), the setup is simplified to only run the Node.js application container.

Run the following command in the root directory to build the Docker image and start the container:

Bash

docker compose up --build
Step 4: Access the Application
Once the container is running:

Open your web browser.

Navigate to http://localhost:3000

The prices will load instantly from the initial cache and update every 30 seconds.

💻 Manual Setup (Alternative)
If you prefer to run the application directly on your host machine:

Install Dependencies:

Bash

npm install
Run the Server:

Bash

npm run dev  # For development mode with nodemon
# OR
npm start    # For production start
📂 Project Structure
crypto-monitor/
├── .env                  # 🚫 Environment variables (IGNORED by Git)
├── .gitignore            # Defines files to ignore (node_modules, .env, etc.)
├── Dockerfile            # Instructions for building the Node.js image
├── docker-compose.yml    # Defines how to run the app container securely
├── package.json
├── public/               # Frontend Files
│   ├── index.html        # Main interface
│   ├── script.js         # Socket.IO client logic and form handling
│   └── style.css         # Styling
└── src/                  # Backend Source Code
    ├── models/
    │   └── Alert.js      # Mongoose Schema for Alerts
    ├── routes/
    │   └── alertRoutes.js # REST endpoint for creating alerts
    ├── services/
    │   └── PriceService.js # Core logic: API fetching, Caching, and Alert checks
    └── index.js          # Main Express server, DB connection, and Socket.IO setup
🌐 API Usage and Caching
The system utilizes a 30-second caching strategy defined in src/services/PriceService.js.

Cache: An in-memory object stores the last fetched price and its timestamp.

Logic: The scheduled monitoring function first checks the cache. If the data is fresher than 30 seconds, it is served from the cache. If it's expired, a new CoinGecko API request is made, and the cache is refreshed.

Real-Time Delivery: The latest available price (cached or fresh API data) is immediately broadcast to all clients via Socket.IO.

Initial Load Fix: The server explicitly sends the current cached price to a new client immediately upon connection, ensuring the frontend never shows a blank price area between scheduled updates.

🚨 Alerting Logic
The checkAlerts function runs during every monitoring cycle:

It queries MongoDB for all active alerts.

It compares the current real-time/cached price of each cryptocurrency against the user-defined targetPrice and condition.

If a condition is met, the server:

Emits an alert event via Socket.IO to the client.

Sets the alert's isActive status in MongoDB to false, ensuring the alert only fires once per criteria set.
