const User = require('../models/User');
const logger = require('../utils/logger');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

module.exports = function (passport) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID || 'test-client-id',
                clientSecret:
                    process.env.GOOGLE_CLIENT_SECRET || 'test-client-secret',
                callbackURL: '/api/auth/google/callback',
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    let user = await User.findOne({ googleId: profile.id });

                    if (!user) {
                        user = await User.create({
                            googleId: profile.id,
                            displayName: profile.displayName,
                            email: profile.emails[0].value,
                        });
                    }

                    done(null, user);
                } catch (err) {
                    logger.error(err);
                    done(err, null);
                }
            }
        )
    );

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            logger.error(err);
            done(err, null);
        }
    });
};
