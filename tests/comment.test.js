import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Post from '../src/models/Post.js';
import Comment from '../src/models/Comment.js';
import users from './fixtures/users.js';
import { authenticateUser } from './helpers/auth.js';
import './setup.js';

describe('Comment Management', () => {
    const tokens = {};
    const posts = {};
    const comments = {};

    beforeEach(async () => {
        // Clear all collections
        await Comment.deleteMany({});
        await Post.deleteMany({});
        await User.deleteMany({});

        // Create test users and get their tokens
        tokens.olga = await authenticateUser(app, users.olga);
        tokens.nick = await authenticateUser(app, users.nick);
        tokens.mary = await authenticateUser(app, users.mary);

        // Create a test post by Mary
        const postResponse = await request(app)
            .post('/api/posts')
            .set('Authorization', `Bearer ${tokens.mary}`)
            .send({
                title: "Mary's Post",
                description: 'Test post for comments',
            });
        posts.mary = postResponse.body;
    });

    describe('Comment Creation', () => {
        it('should create a valid comment', async () => {
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({
                    content: 'Great post!',
                });

            expect(response.status).toBe(201);
            expect(response.body.content).toBe('Great post!');
            expect(response.body.owner.email).toBe(users.nick.email);
        });

        it('should not allow empty comments', async () => {
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({
                    content: '',
                });

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe(
                'Comment content is required'
            );
        });

        it('should not allow commenting on non-existent post', async () => {
            const fakeId = '507f1f77bcf86cd799439011';
            const response = await request(app)
                .post(`/api/posts/${fakeId}/comments`)
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({
                    content: 'This should fail',
                });

            expect(response.status).toBe(404);
            expect(response.body.msg).toBe('Post not found');
        });

        it('should not allow post owner to comment on their own post', async () => {
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.mary}`)
                .send({
                    content: 'This is my post!',
                });

            expect(response.status).toBe(400);
            expect(response.body.msg).toBe(
                'You cannot comment on your own post'
            );
        });
    });

    describe('Comment Retrieval', () => {
        beforeEach(async () => {
            // Create some test comments
            const comment1 = await request(app)
                .post(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({ content: 'First comment' });
            comments.first = comment1.body;

            const comment2 = await request(app)
                .post(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({ content: 'Second comment' });
            comments.second = comment2.body;
        });

        it('should get all comments for a post', async () => {
            const response = await request(app)
                .get(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.mary}`);

            expect(response.status).toBe(200);
            expect(response.body.length).toBe(2);
            expect(response.body[0].content).toBe('Second comment'); // Newest first
            expect(response.body[1].content).toBe('First comment');
        });

        it('should get a specific comment', async () => {
            const response = await request(app)
                .get(
                    `/api/posts/${posts.mary._id}/comments/${comments.first._id}`
                )
                .set('Authorization', `Bearer ${tokens.mary}`);

            expect(response.status).toBe(200);
            expect(response.body.content).toBe('First comment');
            expect(response.body.owner.email).toBe(users.nick.email);
        });
    });

    describe('Comment Updates and Deletion', () => {
        beforeEach(async () => {
            // Create a test comment by Nick
            const comment = await request(app)
                .post(`/api/posts/${posts.mary._id}/comments`)
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({ content: 'Original comment' });
            comments.nick = comment.body;
        });

        it('should allow comment owner to update their comment', async () => {
            const response = await request(app)
                .put(
                    `/api/posts/${posts.mary._id}/comments/${comments.nick._id}`
                )
                .set('Authorization', `Bearer ${tokens.nick}`)
                .send({ content: 'Updated comment' });

            expect(response.status).toBe(200);
            expect(response.body.content).toBe('Updated comment');
        });

        it('should not allow non-owner to update comment', async () => {
            const response = await request(app)
                .put(
                    `/api/posts/${posts.mary._id}/comments/${comments.nick._id}`
                )
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({ content: 'This should fail' });

            expect(response.status).toBe(403);
            expect(response.body.msg).toBe(
                'Not authorized to update this comment'
            );
        });

        it('should allow comment owner to delete their comment', async () => {
            const response = await request(app)
                .delete(
                    `/api/posts/${posts.mary._id}/comments/${comments.nick._id}`
                )
                .set('Authorization', `Bearer ${tokens.nick}`);

            expect(response.status).toBe(200);
            expect(response.body.msg).toBe('Comment deleted');

            // Verify comment was deleted
            const getResponse = await request(app)
                .get(
                    `/api/posts/${posts.mary._id}/comments/${comments.nick._id}`
                )
                .set('Authorization', `Bearer ${tokens.nick}`);
            expect(getResponse.status).toBe(404);
        });

        it('should not allow non-owner to delete comment', async () => {
            const response = await request(app)
                .delete(
                    `/api/posts/${posts.mary._id}/comments/${comments.nick._id}`
                )
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(403);
            expect(response.body.msg).toBe(
                'Not authorized to delete this comment'
            );
        });
    });
});
