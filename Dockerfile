# Build stage
FROM node:20-slim AS builder

# Create app directory
WORKDIR /usr/src/app

# Set environment variables for build stage
ENV NODE_ENV=development
ENV HUSKY=0
ENV CI=true

# Add build argument for API_URL
ARG API_URL
ENV API_URL=${API_URL}

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev dependencies)
RUN npm ci

# Copy all source files and build configuration
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-slim AS production

# Create app directory
WORKDIR /usr/src/app

# Set production environment variables
ENV NODE_ENV=production
ENV HUSKY=0
ENV CI=true

# Add build argument for API_URL
ARG API_URL
ENV API_URL=${API_URL}

# Copy package files
COPY package*.json ./

# Install ONLY production dependencies
RUN npm ci --omit=dev --ignore-scripts

# Copy built application from builder stage
COPY --from=builder /usr/src/app/dist ./dist

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://0.0.0.0:3000/api/health || exit 1

# Start command
CMD ["npm", "start"] 