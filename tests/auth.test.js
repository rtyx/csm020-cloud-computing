const request = require('supertest');
const nock = require('nock');
const app = require('../app');
const User = require('../models/User');
const users = require('./fixtures/users');
const { authenticateUser, mockGoogleOAuthError } = require('./helpers/auth');

describe('Google OAuth Authentication', () => {
    beforeEach(() => {
        // Clear all HTTP mocks
        nock.cleanAll();
    });

    afterAll(() => {
        nock.restore();
    });

    it('should successfully authenticate with Google and create a new user', async () => {
        const token = await authenticateUser(app, users.testUser);
        expect(token).toBeTruthy();

        // Verify user was created
        const user = await User.findOne({ googleId: users.testUser.googleId });
        expect(user).toBeTruthy();
        expect(user.email).toBe(users.testUser.email);
        expect(user.displayName).toBe(users.testUser.displayName);
    });

    it('should handle Google OAuth errors', async () => {
        mockGoogleOAuthError();

        const response = await request(app)
            .get('/api/auth/google/callback')
            .query({ code: 'invalid_code' });

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('msg', 'Authentication failed');
    });

    it('should handle existing user login', async () => {
        // Create an existing user
        await User.create(users.existingUser);

        const token = await authenticateUser(app, users.existingUser);
        expect(token).toBeTruthy();

        // Verify user count hasn't increased
        const userCount = await User.countDocuments({
            googleId: users.existingUser.googleId,
        });
        expect(userCount).toBe(1);
    });
});
