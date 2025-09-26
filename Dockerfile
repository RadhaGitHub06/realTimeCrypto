# Dockerfile

# Stage 1: Build Stage - Install dependencies
# Use a lightweight Node.js base image
FROM node:20.11-slim AS builder 
# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json to install dependencies
# This step is cached, so it only re-runs if package.json changes
COPY package*.json ./

# Install production dependencies only
RUN npm install --omit=dev

# Stage 2: Production Stage - Create the final minimal image
# Use a smaller base image for the final runtime
FROM node:20.11-slim

# Set the working directory
WORKDIR /app

# Copy production dependencies from the builder stage
COPY --from=builder /app/node_modules ./node_modules

# Copy the rest of the application source code
# We copy src, public, etc., from your project structure
COPY src ./src
COPY public ./public
COPY package*.json ./

# Expose the port the app runs on (matching your .env and src/index.js)
EXPOSE 3000

# Command to run the application
# We use 'npm start', so ensure your package.json 'start' script is correct:
# "start": "node src/index.js"
CMD ["npm", "start"]