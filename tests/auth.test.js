import request from 'supertest';
import nock from 'nock';
import app from '../app.js';
import User from '../models/User.js';
import users from './fixtures/users.js';
import { authenticateUser, mockGoogleOAuthError } from './helpers/auth.js';
import './setup.js';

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
