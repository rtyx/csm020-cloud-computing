const request = require('supertest');
const nock = require('nock');
const app = require('../app');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const users = require('./fixtures/users');
const { authenticateUser, authRequest } = require('./helpers/auth');
require('./setup');

describe('MiniWall API Integration Tests', () => {
    const tokens = {};
    const posts = {};

    beforeAll(async () => {
        // Clear all HTTP mocks
        nock.cleanAll();

        // Authenticate users and get tokens
        for (const [key, userData] of Object.entries(users)) {
            if (['olga', 'nick', 'mary'].includes(key)) {
                tokens[key] = await authenticateUser(app, userData);
            }
        }
    });

    afterAll(() => {
        nock.restore();
    });

    // TC 3: Unauthorized access
    test('TC3: Olga calls API without token should fail', async () => {
        const response = await request(app).post('/api/posts').send({
            title: 'Unauthorized Post',
            description: 'This should fail',
        });
        expect(response.status).toBe(401);
    });

    // TC 4-6: Users post texts
    test('TC4-6: Users post texts', async () => {
        // Olga posts
        const olgaPost = await authRequest(app, tokens.olga)
            .post('/api/posts')
            .send({
                title: "Olga's Post",
                description: 'Hello from Olga!',
            });
        expect(olgaPost.status).toBe(201);
        posts.olga = olgaPost.body;

        // Nick posts
        const nickPost = await authRequest(app, tokens.nick)
            .post('/api/posts')
            .send({
                title: "Nick's Post",
                description: 'Hello from Nick!',
            });
        expect(nickPost.status).toBe(201);
        posts.nick = nickPost.body;

        // Mary posts
        const maryPost = await authRequest(app, tokens.mary)
            .post('/api/posts')
            .send({
                title: "Mary's Post",
                description: 'Hello from Mary!',
            });
        expect(maryPost.status).toBe(201);
        posts.mary = maryPost.body;

        // Verify all posts were created
        expect(posts.olga).toBeTruthy();
        expect(posts.nick).toBeTruthy();
        expect(posts.mary).toBeTruthy();
    });

    // TC 7: Browse posts in reverse chronological order
    test('TC7: Nick and Olga browse posts', async () => {
        const response = await authRequest(app, tokens.nick).get('/api/posts');

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(3);
        // Verify reverse chronological order (Mary posted last)
        expect(response.body[0].title).toBe("Mary's Post");
        expect(response.body[1].title).toBe("Nick's Post");
        expect(response.body[2].title).toBe("Olga's Post");
    });

    // TC 8: Nick and Olga comment on Mary's post
    test("TC8: Nick and Olga comment on Mary's post", async () => {
        // Nick comments
        const nickComment = await authRequest(app, tokens.nick)
            .post(`/api/posts/${posts.mary._id}/comments`)
            .send({ content: 'Great post, Mary!' });
        expect(nickComment.status).toBe(201);

        // Olga comments
        const olgaComment = await authRequest(app, tokens.olga)
            .post(`/api/posts/${posts.mary._id}/comments`)
            .send({ content: 'I agree with Nick!' });
        expect(olgaComment.status).toBe(201);
    });

    // TC 9: Mary tries to comment on her own post
    test('TC9: Mary cannot comment on her own post', async () => {
        const response = await authRequest(app, tokens.mary)
            .post(`/api/posts/${posts.mary._id}/comments`)
            .send({ content: 'This is my post!' });
        expect(response.status).toBe(400);
    });

    // TC 10: Mary sees posts in reverse chronological order
    test('TC10: Mary sees posts in reverse chronological order', async () => {
        const response = await authRequest(app, tokens.mary).get('/api/posts');
        expect(response.status).toBe(200);
        expect(response.body[0].title).toBe("Mary's Post");
    });

    // TC 11: Mary sees comments on her post
    test('TC11: Mary sees comments on her post', async () => {
        const response = await authRequest(app, tokens.mary).get(
            `/api/posts/${posts.mary._id}/comments`
        );
        expect(response.status).toBe(200);
        expect(response.body.length).toBe(2);
    });

    // TC 12: Nick and Olga like Mary's post
    test("TC12: Nick and Olga like Mary's post", async () => {
        // Nick likes
        const nickLike = await authRequest(app, tokens.nick).post(
            `/api/posts/${posts.mary._id}/like`
        );
        expect(nickLike.status).toBe(200);

        // Olga likes
        const olgaLike = await authRequest(app, tokens.olga).post(
            `/api/posts/${posts.mary._id}/like`
        );
        expect(olgaLike.status).toBe(200);
    });

    // TC 13: Mary tries to like her own post
    test('TC13: Mary cannot like her own post', async () => {
        const response = await authRequest(app, tokens.mary).post(
            `/api/posts/${posts.mary._id}/like`
        );
        expect(response.status).toBe(400);
    });

    // TC 14: Mary sees likes on her post
    test('TC14: Mary sees likes on her post', async () => {
        const response = await authRequest(app, tokens.mary).get(
            `/api/posts/${posts.mary._id}`
        );
        expect(response.status).toBe(200);
        expect(response.body.likesCount).toBe(2);
    });

    // TC 15: Nick sees posts with Mary's post at top due to likes
    test("TC15: Nick sees Mary's post at top due to likes", async () => {
        const response = await authRequest(app, tokens.nick).get('/api/posts');
        expect(response.status).toBe(200);
        expect(response.body[0]._id.toString()).toBe(posts.mary._id.toString());
        expect(response.body[0].likesCount).toBe(2);
    });
});
