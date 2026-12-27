import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import db from '../db/connection.js';

export default function configurePassport(passport) {
  passport.use(
    new LocalStrategy(
      { usernameField: 'email' },
      async (email, password, done) => {
        try {
          const result = await db.query(
            'SELECT username, email, password FROM users WHERE email = $1',
            [email]
          );

          if (result.rows.length === 0) {
            return done(null, false);
          }

          const user = result.rows[0];
          const passwordMatches = await bcrypt.compare(password, user.password);

          if (!passwordMatches) {
            return done(null, false);
          }

          return done(null, { username: user.username, email: user.email });
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.email);
  });

  passport.deserializeUser(async (email, done) => {
    try {
      const result = await db.query(
        'SELECT username, email FROM users WHERE email = $1',
        [email]
      );
      done(null, result.rows[0] || false);
    } catch (err) {
      done(err);
    }
  });
}
