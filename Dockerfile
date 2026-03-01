# Use official Node.js LTS image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files first (better layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm install --production

# Copy the rest of the source
COPY . .

# Cloud Run injects PORT env variable — default to 8000 locally
ENV PORT=8000

# Expose port
EXPOSE 8000

# Start the server
CMD ["node", "index.js"]