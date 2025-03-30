import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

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
                url: process.env.API_URL || 'http://localhost:3000',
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
