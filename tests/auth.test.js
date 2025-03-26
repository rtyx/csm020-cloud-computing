import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import users from './fixtures/users.js';
import { authenticateUser, mockAuthError } from './helpers/auth.js';
import './setup.js';

describe('JWT Authentication', () => {
    beforeEach(async () => {
        // Clear the users collection before each test
        await User.deleteMany({});
    });

    it('should successfully register a new user', async () => {
        const token = await authenticateUser(app, users.testUser);
        expect(token).toBeTruthy();

        // Verify user was created
        const user = await User.findOne({ email: users.testUser.email });
        expect(user).toBeTruthy();
        expect(user.email).toBe(users.testUser.email);
        expect(user.displayName).toBe(users.testUser.displayName);
    });

    it('should handle existing user login', async () => {
        // Create an existing user
        await User.create(users.existingUser);

        const token = await authenticateUser(app, users.existingUser);
        expect(token).toBeTruthy();

        // Verify user count hasn't increased
        const userCount = await User.countDocuments({
            email: users.existingUser.email,
        });
        expect(userCount).toBe(1);
    });

    it('should handle invalid credentials', async () => {
        const response = await request(app).post('/api/auth/login').send({
            email: users.testUser.email,
            password: 'wrongpassword',
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('msg', 'Invalid credentials');
    });

    it('should handle registration with existing email', async () => {
        // Create an existing user first
        await User.create(users.existingUser);

        const response = await request(app).post('/api/auth/register').send({
            email: users.existingUser.email,
            password: 'newpassword',
            displayName: 'New Name',
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('msg', 'User already exists');
    });
});
