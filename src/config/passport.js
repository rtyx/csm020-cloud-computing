import User from '../models/User.js';
import logger from '../../utils/logger.js';
import { ExtractJwt, Strategy as JwtStrategy } from 'passport-jwt';

export function configurePassport(passport) {
    // JWT Strategy
    passport.use(
        new JwtStrategy(
            {
                jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
                secretOrKey: process.env.JWT_SECRET || 'test-secret',
            },
            async (payload, done) => {
                try {
                    const user = await User.findOne({
                        email: payload.user.email,
                    });
                    if (user) {
                        return done(null, user);
                    }
                    return done(null, false);
                } catch (err) {
                    logger.error('JWT Strategy error:', err);
                    return done(err, false);
                }
            }
        )
    );
}
