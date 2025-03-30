.PHONY: test clean logs ps down up build test-setup postman dev

# Default target
all: build

# Build the application
build:
	docker compose build

# Start the application in detached mode
up:
	docker compose up -d

# Stop the application
down:
	docker compose down

# Show container logs
logs:
	docker compose logs

# Show container status
ps:
	docker compose ps

dev:
	@echo "Starting development environment..."
	@echo "Installing dependencies..."
	npm install
	@echo "Building application..."
	npm run build
	@echo "Starting Docker containers..."
	docker compose -f docker-compose.dev.yml down
	docker compose -f docker-compose.dev.yml build --no-cache
	docker compose -f docker-compose.dev.yml up -d
	@echo "Development environment is ready. Use 'make logs' to follow logs"

postman:
	make clean
	-make up || true
	@echo "Waiting for server to be ready..."
	@echo "Running Postman tests..."
	npm run test:postman
	@echo "Tests completed. Check logs for details."

# Clean up volumes and containers
clean:
	docker compose down
	docker volume rm $$(docker volume ls -q | grep mongodb_data) 2>/dev/null || true

# Setup test environment
test-setup:
	@echo "Setting up test environment..."
	cp .env.test .env
	@echo "Building and starting containers..."
	docker compose up --build -d
	@echo "Waiting for containers to be ready..."
	sleep 5
	@echo "Checking container status..."
	docker compose ps
	@echo "Showing container logs..."
	docker compose logs

# Run tests in Docker environment
test: clean test-setup
	@echo "Testing API endpoint..."
	curl -i http://localhost:3000/api/health
	@echo "Done! Use 'make logs' to follow logs"

# Help target
help:
	@echo "Available targets:"
	@echo "  make build       - Build the application"
	@echo "  make up          - Start the application"
	@echo "  make down        - Stop the application"
	@echo "  make dev         - Start the application in development mode"
	@echo "  make logs        - Show container logs"
	@echo "  make ps          - Show container status"
	@echo "  make clean       - Clean up volumes and containers"
	@echo "  make test-setup  - Setup test environment"
	@echo "  make test        - Run tests in Docker environment"
	@echo "  make deploy      - Deploy the application (requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET)"
	@echo "  make help        - Show this help message" 