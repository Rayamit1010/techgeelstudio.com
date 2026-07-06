import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { UserModel } from '../models/User';

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) return done(new Error('No email from Google'));

        let user = await UserModel.findByGoogleId(profile.id);
        if (!user) {
          user = await UserModel.findByEmail(email);
          if (user) {
            await UserModel.update(user.id, { google_id: profile.id } as never);
          } else {
            user = await UserModel.create({
              name: profile.displayName,
              email,
              google_id: profile.id,
              avatar_url: profile.photos?.[0]?.value,
              is_verified: true,
            });
          }
        }
        return done(null, user);
      } catch (err) {
        return done(err as Error);
      }
    }
  )
);

export default passport;
