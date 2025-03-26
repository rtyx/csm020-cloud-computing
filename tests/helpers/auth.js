import request from 'supertest';
import logger from '../../utils/logger.js';

/**
 * Authenticate a user using JWT
 * @param {object} app - Express app instance
 * @param {object} userData - User data for authentication
 * @returns {Promise<string>} JWT token
 */
export async function authenticateUser(app, userData) {
    try {
        // First, try to register the user
        const registerResponse = await request(app)
            .post('/api/auth/register')
            .send({
                email: userData.email,
                password: userData.password,
                displayName: userData.displayName,
            });

        // If registration fails with "User already exists", try to login
        if (
            registerResponse.status === 400 &&
            registerResponse.body.msg === 'User already exists'
        ) {
            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                    email: userData.email,
                    password: userData.password,
                });

            return loginResponse.body.token;
        }

        // If registration was successful, return the token
        return registerResponse.body.token;
    } catch (err) {
        logger.error(`Error authenticating ${userData.displayName}:`, err);
        throw err;
    }
}

/**
 * Mock authentication error
 */
export function mockAuthError() {
    // No need to mock anything for JWT authentication
    // This function is kept for compatibility with existing tests
}

/**
 * Create an authenticated request object with token
 * @param {object} app - Express app instance
 * @param {string} token - JWT token
 * @returns {object} Supertest request object with auth header
 */
export function authRequest(app, token) {
    const agent = request(app);
    return {
        get: (url) => agent.get(url).set('Authorization', `Bearer ${token}`),
        post: (url) => agent.post(url).set('Authorization', `Bearer ${token}`),
        put: (url) => agent.put(url).set('Authorization', `Bearer ${token}`),
        delete: (url) =>
            agent.delete(url).set('Authorization', `Bearer ${token}`),
    };
}
