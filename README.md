# MiniWall - Cloud Computing Coursework (CSM020)

This is a coursework project for the Cloud Computing module (CSM020) at the University of London. MiniWall is a social media wall API where users can post their thoughts, views, or criticisms for everyone to see while other users can browse and interact by providing comments and likes.

## Features

- User Authentication using OAuth and JWT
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

- Node.js (v18 or higher)
- Docker and Docker Compose
- Google Cloud SDK
- Terraform
- Make
- MongoDB

## Getting Started

1. Clone the repository:

    ```bash
    git clone https://github.com/yourusername/csm020-cloud-computing-jan-2025-rtyx.git
    cd csm020-cloud-computing-jan-2025-rtyx
    ```

2. Install dependencies:

    ```bash
    npm install
    ```

3. Set up environment variables:
    ```bash
    cp .env.example .env
    ```
    Edit `.env` with your configuration values.

## Development

### Running Locally

1. Start the development server:

    ```bash
    npm run dev
    ```

    This will start the server with hot-reload enabled.

2. Build the project:

    ```bash
    npm run build
    ```

3. Run tests:
    ```bash
    npm test
    ```

### Docker Development

1. Build and start containers:

    ```bash
    docker-compose up --build
    ```

2. Run tests in Docker:
    ```bash
    docker-compose -f docker-compose.test.yml up --build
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

API documentation is available in the Postman collection located in `postman/collections/`. The collection includes examples for all required endpoints:

- User registration and authentication
- Post creation and management
- Comment functionality
- Like functionality
- Post retrieval with sorting

## Coursework Requirements

This project is part of the Cloud Computing module (CSM020) coursework. It implements all required phases:

- Phase A: Project setup and installation
- Phase B: Authentication and verification
- Phase C: RESTful API development
- Phase D: Testing cases
- Phase E: GCP deployment
- Phase F: Technical documentation
- Phase G: Code quality

## License

This project is licensed under the MIT License - see the LICENSE file for details.
