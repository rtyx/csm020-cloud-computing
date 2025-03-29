import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Post from '../src/models/Post.js';
import users from './fixtures/users.js';
import { authenticateUser } from './helpers/auth.js';
import './setup.js';

describe('Like System', () => {
    const tokens = {};
    const posts = {};

    beforeEach(async () => {
        // Clear collections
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
                description: 'Test post for likes',
            });
        posts.mary = postResponse.body;
    });

    describe('Like Operations', () => {
        it('should allow a user to like a post', async () => {
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            expect(response.status).toBe(200);
            expect(response.body.likesCount).toBe(1);
            expect(response.body.likes).toContainEqual(
                expect.objectContaining({
                    email: users.nick.email,
                })
            );
        });

        it('should not allow a user to like their own post', async () => {
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/like`)
                .set('Authorization', `Bearer ${tokens.mary}`);

            expect(response.status).toBe(400);
            expect(response.body.msg).toBe('You cannot like your own post');
        });

        it('should allow a user to unlike a post', async () => {
            // First, like the post
            await request(app)
                .post(`/api/posts/${posts.mary._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            // Then, unlike it
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            expect(response.status).toBe(200);
            expect(response.body.likesCount).toBe(0);
            expect(response.body.likes).toHaveLength(0);
        });

        it('should handle multiple users liking the same post', async () => {
            // Nick likes the post
            await request(app)
                .post(`/api/posts/${posts.mary._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            // Olga likes the post
            const response = await request(app)
                .post(`/api/posts/${posts.mary._id}/like`)
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(200);
            expect(response.body.likesCount).toBe(2);
            expect(response.body.likes).toHaveLength(2);
            expect(response.body.likes).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ email: users.nick.email }),
                    expect.objectContaining({ email: users.olga.email }),
                ])
            );
        });

        it('should handle liking a non-existent post', async () => {
            const fakeId = '507f1f77bcf86cd799439011';
            const response = await request(app)
                .post(`/api/posts/${fakeId}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            expect(response.status).toBe(404);
            expect(response.body.msg).toBe('Post not found');
        });

        it('should handle invalid post ID format', async () => {
            const invalidId = 'not-an-object-id';
            const response = await request(app)
                .post(`/api/posts/${invalidId}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            expect(response.status).toBe(400);
            expect(response.body.errors[0].msg).toBe('Invalid post ID format');
        });
    });

    describe('Like Count and Sorting', () => {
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
                    title: 'Post with one like',
                    description: 'Should appear second',
                });
            posts.oneLike = post2.body;

            const post3 = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`)
                .send({
                    title: 'Post with two likes',
                    description: 'Should appear first',
                });
            posts.twoLikes = post3.body;

            // Add likes to the posts
            await request(app)
                .post(`/api/posts/${posts.oneLike._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            await request(app)
                .post(`/api/posts/${posts.twoLikes._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            await request(app)
                .post(`/api/posts/${posts.twoLikes._id}/like`)
                .set('Authorization', `Bearer ${tokens.mary}`);
        });

        it('should sort posts by like count and creation date', async () => {
            const response = await request(app)
                .get('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(200);
            expect(response.body.length).toBe(4); // Including Mary's post
            expect(response.body[0]._id).toBe(posts.twoLikes._id);
            expect(response.body[0].likesCount).toBe(2);
            expect(response.body[1]._id).toBe(posts.oneLike._id);
            expect(response.body[1].likesCount).toBe(1);
            expect(response.body[2]._id).toBe(posts.noLikes._id);
            expect(response.body[2].likesCount).toBe(0);
        });

        it('should maintain correct like counts after unliking', async () => {
            // Nick unlikes the post with two likes
            await request(app)
                .post(`/api/posts/${posts.twoLikes._id}/like`)
                .set('Authorization', `Bearer ${tokens.nick}`);

            const response = await request(app)
                .get('/api/posts')
                .set('Authorization', `Bearer ${tokens.olga}`);

            expect(response.status).toBe(200);
            const updatedPost = response.body.find(
                (p) => p._id.toString() === posts.twoLikes._id.toString()
            );
            expect(updatedPost.likesCount).toBe(1);
            expect(updatedPost.likes).toHaveLength(1);
            expect(updatedPost.likes[0].email).toBe(users.mary.email);
        });
    });
});
