# MiniWall - Cloud Computing Coursework (CSM020)

![GitHub Actions](https://github.com/University-of-London/csm020-cloud-computing-jan-2025-rtyx/actions/workflows/main.yml/badge.svg)
![License](https://img.shields.io/github/license/University-of-London/csm020-cloud-computing-jan-2025-rtyx)
![Docker](https://img.shields.io/badge/docker-compose-blue)
![Terraform](https://img.shields.io/badge/terraform-1.6-purple)
![Node.js](https://img.shields.io/badge/node.js-v18-green)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green)

This is a coursework project for the Cloud Computing module (CSM020) at the University of London. MiniWall is a social media wall API where users can post their thoughts, views, or criticisms for everyone to see while other users can browse and interact by providing comments and likes.

**Live Application**: [View the deployed API documentation](http://35.204.164.242/api-docs)

## Features

- User Authentication using JWT
- CRUD operations for posts and comments
- Like functionality for posts
- Post ranking based on likes and chronological order
- Input validation and security measures
- MongoDB database integration
- Docker containerization
- GCP deployment

## Project Structure

```
.
├── src/                    # Source code
│   ├── controllers/        # Request handlers
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── config/             # Configuration files
│   ├── app.js              # Express application setup
│   └── server.js           # Application entry point
├── tests/                  # Test files
├── postman/                # Postman collections and environments
├── modules/                # Terraform modules
│   ├── vpc/                # VPC network configuration
│   └── compute-engine/     # Compute Engine instances
└── scripts/                # Utility scripts
```

## Prerequisites

### The bare minimum

- Docker and Docker Compose

### Ideal for development

- Node.js (v18 or higher)
- Google Cloud SDK
- Terraform
- MongoDB
- Make

## Getting Started

1. Clone the repository:

    ```bash
    git clone https://github.com/yourusername/csm020-cloud-computing-jan-2025-rtyx.git
    cd csm020-cloud-computing-jan-2025-rtyx
    ```

2. Run the application in Docker:

    ```bash
    docker compose up -d
    # OR
    make up
    ```

## Development

### Docker Development (recommended)

1. Build and start containers:

    ```bash
    npm install
    npm run build
    docker compose -f docker-compose.dev.yml up
    # OR
    make dev
    ```

2. Run unit tests in Docker:

    ```bash
    docker-compose -f docker-compose.test.yml up --build
    # OR
    make test
    ```

3. Run integration tests in Docker:
    ```bash
    docker-compose -f docker-compose.test.yml up --build
    npm run test:postman
    # OR
    make postman
    ```

### Running Locally

1. Install dependencies

    ```bash
    npm install
    ```

2. Set up environment variables:

    ```bash
    cp .env.example .env
    ```

    Edit `.env` with your configuration values.

3. Build the project:

    ```bash
    npm run build
    ```

4. Start the development server:

    ```bash
    npm run dev
    ```

    This will start the server with hot-reload enabled.

5. Run tests:
    ```bash
    npm test
    ```

### Make Commands

The project includes a Makefile with useful commands for development and deployment:

```bash
# Build the application
make build

# Start the application in detached mode
make up

# Stop the application
make down

# Start development environment (installs dependencies, builds app, starts Docker containers)
make dev

# Show container logs
make logs

# Show container status
make ps

# Clean up volumes and containers
make clean

# Setup test environment
make test-setup

# Run tests in Docker environment
make test

# Run Postman tests
make postman

# Show all available commands
make help
```

These commands simplify common development tasks and ensure consistent execution across different environments.

## Testing

The project includes comprehensive test cases covering:

- User registration and authentication
- Post creation and management
- Comment functionality
- Like functionality
- Post ranking and ordering
- Authorization rules

Run tests using:

- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report
- `npm run test:postman` - Run Postman test collection

## Code Quality

- Format code: `npm run format`
- Check formatting: `npm run format:check`
- Lint code: `npm run lint`
- Fix linting issues: `npm run lint:fix`

## Infrastructure

The project uses Terraform for infrastructure as code. The infrastructure is organized into modules:

- VPC: Network configuration for secure networking
- Compute Engine: VM instances for running the application

### Deploying Infrastructure

1. Initialize Terraform:

    ```bash
    terraform init
    ```

2. Plan changes:

    ```bash
    terraform plan
    ```

3. Apply changes:
    ```bash
    terraform apply
    ```

This will create:

- A VPC network with appropriate firewall rules
- A Compute Engine instance running the application in a Docker container

## CI/CD

The project uses GitHub Actions for continuous integration and deployment. The workflow includes:

- Running tests
- Linting and formatting checks
- Building Docker images
- Deploying to GCP

## API Documentation

The API is documented using OpenAPI (Swagger) specification. You can access the interactive API documentation by visiting:

```
http://localhost:3000/api-docs
```

The deployed application's API documentation can be found at:

```
http://35.204.164.242/api-docs
```

The documentation includes:

- Detailed request/response schemas
- Authentication requirements
- Path parameters
- Response codes and their meanings

The API endpoints are organized into the following sections:

- Authentication (`/api/auth/*`)
- Posts (`/api/posts/*`)
- Comments (`/api/posts/:postId/comments/*`)
- Health Check (`/api/health`)

Additionally, API documentation is available in the Postman collection located in `postman/collections/`. The collection includes examples for all required endpoints:

- User registration and authentication
- Post creation and management
- Comment functionality
- Like functionality
- Post retrieval with sorting

## License

This project is licensed under the MIT License - see the LICENSE file for details.
