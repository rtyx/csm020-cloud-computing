import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import users from './fixtures/users.js';
import { authenticateUser } from './helpers/auth.js';
import './setup.js';
import jwt from 'jsonwebtoken';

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

    // Password validation tests
    it('should reject registration with too short password', async () => {
        const response = await request(app).post('/api/auth/register').send({
            email: 'test@example.com',
            password: '123', // Too short
            displayName: 'Test User',
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors[0]).toHaveProperty(
            'msg',
            'Password must be at least 6 characters long'
        );
    });

    it('should reject registration with missing password', async () => {
        const response = await request(app).post('/api/auth/register').send({
            email: 'test@example.com',
            displayName: 'Test User',
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors[0]).toHaveProperty(
            'msg',
            'Password must be at least 6 characters long'
        );
    });

    it('should reject registration with missing email', async () => {
        const response = await request(app).post('/api/auth/register').send({
            password: 'password123',
            displayName: 'Test User',
        });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors[0]).toHaveProperty(
            'msg',
            'Please enter a valid email'
        );
    });

    // Token validation tests
    it('should reject access with malformed token', async () => {
        const response = await request(app)
            .get('/api/posts')
            .set('Authorization', 'Bearer malformed-token');

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('msg', 'Invalid token format');
    });

    it('should reject access with expired token', async () => {
        // Create an expired token
        const expiredToken = jwt.sign(
            {
                user: {
                    id: '123',
                    email: 'test@example.com',
                },
                exp: Math.floor(Date.now() / 1000) - 1, // Token that expired 1 second ago
            },
            process.env.JWT_SECRET || 'test-secret'
        );

        const response = await request(app)
            .get('/api/posts')
            .set('Authorization', `Bearer ${expiredToken}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('msg', 'Token has expired');
    });

    it('should reject access with invalid token signature', async () => {
        // Create a valid token and modify its signature
        const token = await authenticateUser(app, users.testUser);
        const [header, payload, signature] = token.split('.');
        const modifiedToken = `${header}.${payload}.invalid_signature`;

        const response = await request(app)
            .get('/api/posts')
            .set('Authorization', `Bearer ${modifiedToken}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('msg', 'Invalid token format');
    });
});
