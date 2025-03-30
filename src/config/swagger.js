import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

// Ensure API_URL is properly formatted
const getApiUrl = () => {
    const apiUrl = process.env.API_URL;
    if (!apiUrl) {
        console.warn(
            'API_URL environment variable is not set. Using default URL.'
        );
        return 'http://localhost:3000';
    }
    // Ensure the URL starts with http://
    if (!apiUrl.startsWith('http://')) {
        console.warn('API_URL must start with http://. Using default URL.');
        return 'http://localhost:3000';
    }
    // Remove any trailing slashes
    return apiUrl.replace(/\/$/, '');
};

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'MiniWall API Documentation',
            version: '1.0.0',
            description: 'API documentation for the MiniWall application',
        },
        servers: [
            {
                url: getApiUrl(),
                description:
                    process.env.NODE_ENV === 'production'
                        ? 'Production server'
                        : 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./dist/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
