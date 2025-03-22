const request = require('supertest');
const nock = require('nock');
const logger = require('../../utils/logger');

/**
 * Mock Google OAuth endpoints and authenticate a user
 * @param {object} app - Express app instance
 * @param {object} userData - User data for authentication
 * @returns {Promise<string>} JWT token
 */
async function authenticateUser(app, userData) {
    try {
        const accessToken = `mock_access_token_${userData.googleId}`;

        // Mock Google OAuth token endpoint
        nock('https://www.googleapis.com').post('/oauth2/v4/token').reply(200, {
            access_token: accessToken,
            token_type: 'Bearer',
            expires_in: 3600,
        });

        // Mock Google userinfo endpoint
        nock('https://www.googleapis.com')
            .get('/oauth2/v3/userinfo')
            .query({ access_token: accessToken })
            .reply(200, {
                sub: userData.googleId,
                email: userData.email,
                email_verified: true,
                name: userData.displayName,
            });

        // Simulate OAuth callback
        const response = await request(app)
            .get('/api/auth/google/callback')
            .query({ code: `mock_auth_code_${userData.googleId}` });

        return response.body.token;
    } catch (err) {
        logger.error(`Error authenticating ${userData.displayName}:`, err);
        throw err;
    }
}

/**
 * Mock Google OAuth error response
 */
function mockGoogleOAuthError() {
    nock('https://www.googleapis.com').post('/oauth2/v4/token').reply(400, {
        error: 'invalid_grant',
        error_description: 'Invalid authorization code',
    });
}

/**
 * Create an authenticated request object with token
 * @param {object} app - Express app instance
 * @param {string} token - JWT token
 * @returns {object} Supertest request object with auth header
 */
function authRequest(app, token) {
    const agent = request(app);
    return {
        get: (url) => agent.get(url).set('Authorization', `Bearer ${token}`),
        post: (url) => agent.post(url).set('Authorization', `Bearer ${token}`),
        put: (url) => agent.put(url).set('Authorization', `Bearer ${token}`),
        delete: (url) =>
            agent.delete(url).set('Authorization', `Bearer ${token}`),
    };
}

module.exports = {
    authenticateUser,
    mockGoogleOAuthError,
    authRequest,
};
