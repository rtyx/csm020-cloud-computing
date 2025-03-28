import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Post from '../src/models/Post.js';
import users from './fixtures/users.js';
import { authenticateUser } from './helpers/auth.js';
import './setup.js';

describe('Post Management', () => {
    const tokens = {};
    const posts = {};

    beforeEach(async () => {
        // Clear the posts collection
        await Post.deleteMany({});
        // Clear the users collection
        await User.deleteMany({});

        // Create test users and get their tokens
        tokens.olga = await authenticateUser(app, users.olga);
        tokens.nick = await authenticateUser(app, users.nick);
    });

    describe('Post Creation and Validation', () => {
        it('should reject post with too long title', async () => {
            const response = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: 'a'.repeat(101), // Title longer than 100 chars
                    description: 'Valid description',
                });

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe(
                'Title must be between 1 and 100 characters'
            );
        });

        it('should reject post with too long description', async () => {
            const response = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: 'Valid Title',
                    description: 'a'.repeat(1001), // Description longer than 1000 chars
                });

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe(
                'Description must be between 1 and 1000 characters'
            );
        });

        it('should reject post without title', async () => {
            const response = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    description: 'Valid description',
                });

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe('Title is required');
        });

        it('should reject post without description', async () => {
            const response = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: 'Valid Title',
                });

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe('Description is required');
        });
    });

    describe('Post Update and Delete', () => {
        beforeEach(async () => {
            // Create a test post by Olga
            const response = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: "Olga's Post",
                    description: 'Original content',
                });
            posts.olga = response.body;
        });

        it('should not allow non-owner to update post', async () => {
            const response = await request(app)
                .put(`/api/posts/${posts.olga._id}`)
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({
                    title: 'Attempted update',
                    description: 'This should fail',
                });

            expect(response.status).toBe(403);
            expect(response.body.msg).toBe(
                'Not authorized to update this post'
            );
        });

        it('should not allow non-owner to delete post', async () => {
            const response = await request(app)
                .delete(`/api/posts/${posts.olga._id}`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            expect(response.status).toBe(403);
            expect(response.body.msg).toBe(
                'Not authorized to delete this post'
            );
        });

        it('should handle requests for non-existent post', async () => {
            const fakeId = '507f1f77bcf86cd799439011'; // Valid ObjectId that doesn't exist
            const response = await request(app)
                .get(`/api/posts/${fakeId}`)
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(404);
            expect(response.body.msg).toBe('Post not found');
        });

        it('should handle invalid post ID format', async () => {
            const invalidId = 'not-an-object-id';
            const response = await request(app)
                .get(`/api/posts/${invalidId}`)
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe('Invalid post ID format');
        });
    });

    describe('Post Sorting and Listing', () => {
        beforeEach(async () => {
            // Create multiple posts with different like counts
            const post1 = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: 'Post with no likes',
                    description: 'Should appear last',
                });
            posts.noLikes = post1.body;

            const post2 = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: 'Post with likes',
                    description: 'Should appear first',
                });
            posts.withLikes = post2.body;

            // Nick likes the second post
            await request(app)
                .post(`/api/posts/${posts.withLikes._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);
        });

        it('should sort posts by likes count and creation date', async () => {
            const response = await request(app)
                .get('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(200);
            expect(response.body.length).toBe(2);
            expect(response.body[0]._id).toBe(posts.withLikes._id);
            expect(response.body[0].likesCount).toBe(1);
            expect(response.body[1]._id).toBe(posts.noLikes._id);
            expect(response.body[1].likesCount).toBe(0);
        });
    });
});
