const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const User = require('../models/User');

// Serialize user
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/api/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Check if user exists with this Google ID
    let user = await User.findOne({ 
      oauthProvider: 'google', 
      oauthId: profile.id 
    });

    if (user) {
      return done(null, user);
    }

    // Check if user exists with this email
    user = await User.findOne({ email: profile.emails[0].value });
    if (user) {
      // Link Google account to existing user
      user.oauthProvider = 'google';
      user.oauthId = profile.id;
      await user.save();
      return done(null, user);
    }

    // Create new user
    user = new User({
      email: profile.emails[0].value,
      oauthProvider: 'google',
      oauthId: profile.id,
      profile: {
        firstName: profile.name.givenName,
        lastName: profile.name.familyName,
        avatar: profile.photos[0].value
      },
      emailVerified: true
    });

    await user.save();
    done(null, user);

  } catch (error) {
    done(error, null);
  }
}));

// GitHub OAuth Strategy
passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: "/api/auth/github/callback",
  scope: ['user:email']
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // GitHub may not provide email in profile
    const email = profile.emails?.[0]?.value || `${profile.username}@github.user`;

    let user = await User.findOne({ 
      oauthProvider: 'github', 
      oauthId: profile.id 
    });

    if (user) {
      return done(null, user);
    }

    user = await User.findOne({ email });
    if (user) {
      user.oauthProvider = 'github';
      user.oauthId = profile.id;
      await user.save();
      return done(null, user);
    }

    user = new User({
      email: email,
      oauthProvider: 'github',
      oauthId: profile.id,
      profile: {
        firstName: profile.displayName || profile.username,
        lastName: '',
        avatar: profile.photos[0].value
      },
      emailVerified: !!profile.emails?.[0]?.value
    });

    await user.save();
    done(null, user);

  } catch (error) {
    done(error, null);
  }
}));

// LinkedIn OAuth Strategy
passport.use(new LinkedInStrategy({
  clientID: process.env.LINKEDIN_CLIENT_ID,
  clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
  callbackURL: "/api/auth/linkedin/callback",
  scope: ['r_emailaddress', 'r_liteprofile'],
  state: true
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ 
      oauthProvider: 'linkedin', 
      oauthId: profile.id 
    });

    if (user) {
      return done(null, user);
    }

    user = await User.findOne({ email: profile.emails[0].value });
    if (user) {
      user.oauthProvider = 'linkedin';
      user.oauthId = profile.id;
      await user.save();
      return done(null, user);
    }

    user = new User({
      email: profile.emails[0].value,
      oauthProvider: 'linkedin',
      oauthId: profile.id,
      profile: {
        firstName: profile.name.givenName,
        lastName: profile.name.familyName,
        avatar: profile.photos[0].value
      },
      emailVerified: true
    });

    await user.save();
    done(null, user);

  } catch (error) {
    done(error, null);
  }
}));